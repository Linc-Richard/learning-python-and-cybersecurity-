# ============================================================
# PythonNexus local Python execution service (sidecar)
#
# A tiny, dependency-free HTTP server (Python 3 standard library
# only) that lets the PythonNexus app run real Python locally.
#
#   Safety notes:
#     * Listens on 127.0.0.1 only (loopback) so no other host on
#       the network can reach it. Do NOT bind to 0.0.0.0.
#   * No server-side filesystem state for /run: code runs in a
#       fresh temp directory and gets a process-level timeout.
#   * Streaming sessions (/session/*) live in their own throwaway
#       temp directory, are bounded by a timeout AND an output cap,
#       accept only loopback callers and are reaped automatically.
#       They never expose a shell: the only writable channel is the
#       stdin pipe of the Python process you started.
#   * It executes arbitrary code you send it. That is the point,
#       but it also means: only run this on your own machine and
#       only run code you understand or trust. This is NOT a
#       security sandbox.
#     * The /backups endpoints only write to an explicitly scoped
#       "backups" folder inside the app data directory, with strict
#       filename validation and a body-size cap.
#
# Usage:
#     python server.py            # port 8765
#     python server.py --port 9000
#     python server.py --data-dir C:\path\to\data
#
# Endpoints:
#     GET  /health   -> {"status":"ready","python":"3.x.y","pid":...}
#     GET  /env      -> {"python":..., "executable":..., "dataDir":...,
#                        "servicePort":..., "pid":..., "uptimeS":...}
#     POST /run      -> run Python (see README in this folder)
#     POST /session/start  -> start a streaming run (interactive input())
#     POST /session/input  -> send one line to a live run
#     POST /session/poll   -> read progress of a live run
#     POST /session/stop   -> terminate a live run
#     POST /session/close  -> terminate and forget a run
#     GET  /sessions        -> list live/recent session ids
#     POST /shutdown -> graceful stop (loopback only)
#     GET  /backups            -> list backups stored in the app data dir
#     POST /backups            -> body {"name": "...", "payload": "..."}
#     GET  /backups/<name>     -> read one backup  ({"payload": "..."})
#     DELETE /backups/<name>   -> delete one backup
#     GET  /                   -> short info page
# ============================================================

import argparse
import json
import os
import queue
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

DEFAULT_PORT = 8765
DEFAULT_TIMEOUT_MS = 5000
MAX_CODE_BYTES = 200_000
MAX_BODY_BYTES = 300_000
MAX_OUTPUT_BYTES = 200_000
MAX_BACKUP_BYTES = 12_000_000
MAX_LOG_BYTES = 2_000_000

# --- Streaming session limits -------------------------------------------
# A session is one live Python process the UI can talk to: read output as it
# appears, answer input() prompts, or stop it. These caps keep a runaway
# program from ever freezing the app.
MAX_SESSION_OUTPUT_BYTES = 120_000
MAX_SESSION_STDIN_BYTES = 16_000
MAX_SESSION_TIMEOUT_MS = 120_000
MAX_SESSIONS = 8
SESSION_TTL_S = 900          # hard lifetime of a session
SESSION_REAP_S = 120         # how long a finished session stays readable
RUNTIME_FILE_BYTES = 256_000  # per-file cap for files a run creates
RUNTIME_FILES_TOTAL_BYTES = 800_000
RUNTIME_TEXT_EXTENSIONS = {
    ".py", ".txt", ".md", ".json", ".csv", ".tsv", ".html", ".htm", ".css",
    ".js", ".mjs", ".sql", ".cfg", ".ini", ".toml", ".yaml", ".yml", ".xml",
    ".log", ".rst",
}

START_TIME = time.monotonic()

# ---------------------------------------------------------------------------
# Data directory resolution (must stay dependency-free and match desktop/paths)
# ---------------------------------------------------------------------------


def resolve_data_dir(cli_data_dir):
    if cli_data_dir:
        return os.path.abspath(cli_data_dir)
    env_dir = os.environ.get("PYTHONNEXUS_DATA_DIR")
    if env_dir:
        return os.path.abspath(env_dir)
    root = os.environ.get("APPDATA") or os.path.expanduser("~")
    return os.path.join(root, "PythonNexus")


def subdirs(root):
    return {
        "data": os.path.join(root, "data"),
        "projects": os.path.join(root, "projects"),
        "backups": os.path.join(root, "backups"),
        "logs": os.path.join(root, "logs"),
        "cache": os.path.join(root, "cache"),
        "config": os.path.join(root, "config"),
    }


# ---------------------------------------------------------------------------
# Logging (file, appended, size-capped, secrets scrubbed)
# ---------------------------------------------------------------------------

_SECRET_RE = re.compile(r"(pass(word)?|token|secret|api[_ -]?key|authorization|bearer)[=:]\s*\S+", re.I)


def scrub(text):
    return _SECRET_RE.sub(lambda m: m.group(1) + "=[REDACTED]", str(text or ""))


def open_log_stream(logs_dir):
    os.makedirs(logs_dir, exist_ok=True)
    path = os.path.join(logs_dir, "service.log")
    try:
        if os.path.exists(path) and os.path.getsize(path) > MAX_LOG_BYTES:
            shutil.copyfile(path, path + ".old")
            os.remove(path)
        return open(path, "a", encoding="utf-8", buffering=1)
    except Exception:
        return None


def limit_output(text):
    """Cap returned stdout/stderr so one runaway program cannot flood the UI.

    Returns (capped_text, truncated_bool) so the app can tell a normal result
    from one that was cut short and show a friendly "too much output" message.
    """
    encoded = text.encode("utf-8", errors="replace")
    if len(encoded) <= MAX_OUTPUT_BYTES:
        return text, False
    truncated = encoded[:MAX_OUTPUT_BYTES].decode("utf-8", errors="ignore")
    return truncated + "\n... (output truncated)", True


def write_project_files(workdir, files):
    """Write project files into the sandboxed temp dir.

    Only safe relative paths are written (".." escapes are skipped), so the
    service never touches anything outside its own throwaway folder.
    """
    if not files:
        return
    for item in files:
        path = str(item.get("path") or "").replace("\\", "/")
        if (
            not path
            or path.startswith("/")
            or path.startswith("..")
            or "/../" in path
        ):
            continue
        content = str(item.get("content") or "")
        full = os.path.join(workdir, *path.split("/"))
        parent = os.path.dirname(full)
        if parent:
            os.makedirs(parent, exist_ok=True)
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(content)


def exec_step_inner(proc, stdin, timeout_s, start):
    """communicate() with an already-launched process and return the
    normalized result, including timeout and output-limit handling."""
    if proc is None:
        return {
            "ok": False,
            "stdout": "",
            "stderr": "No steps were provided.",
            "exitCode": None,
            "executionMs": 0,
            "outputTruncated": False,
        }
    try:
        out, err = proc.communicate(input=stdin, timeout=timeout_s)
        exit_code = proc.returncode
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.communicate()
        elapsed_ms = int((time.monotonic() - start) * 1000)
        return {
            "ok": False,
            "stdout": "",
            "stderr": f"Execution timed out after {timeout_s:g}s.",
            "exitCode": None,
            "executionMs": elapsed_ms,
            "outputTruncated": False,
        }
    elapsed_ms = int((time.monotonic() - start) * 1000)
    out, out_truncated = limit_output(out)
    err, err_truncated = limit_output(err)
    return {
        "ok": exit_code == 0,
        "stdout": out,
        "stderr": err,
        "exitCode": exit_code,
        "executionMs": elapsed_ms,
        "outputTruncated": out_truncated or err_truncated,
    }


def run_python(code, stdin, timeout_ms, files=None, entry=None, steps=None):
    """Run `code` (or a project's `entry` file) in a fresh interpreter,
    isolated in a fresh temp dir.

    - files: list of {"path": "...", "content": "..."} written into the temp
      dir so multi-file projects work.
    - entry: filename to run instead of `-c <code>`.
    - steps: optional list of input lists; the entry runs once per step in the
      SAME temp dir, so a program can save state in one step and load it in the
      next (used to test file persistence without a persistent server).
    """
    start = time.monotonic()
    timeout_s = max(0.1, min(timeout_ms, 60_000) / 1000.0)

    workdir = tempfile.mkdtemp(prefix="pythonnexus-run-")
    try:
        write_project_files(workdir, files)
        if entry:
            command = [sys.executable, "-u", entry]
        else:
            command = [sys.executable, "-u", "-c", code]

        def launch(child_stdin):
            return subprocess.Popen(
                command,
                cwd=workdir,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )

        if steps is not None:
            step_results = []
            for step in steps:
                step_stdin = "\n".join(step) if isinstance(step, list) else str(step or "")
                proc = launch(step_stdin)
                result = exec_step_inner(proc, step_stdin, timeout_s, start)
                step_results.append(result)
            ok = all(r["ok"] for r in step_results)
            last = step_results[-1] if step_results else exec_step_inner(None, "", timeout_s, start)
            return {
                "ok": ok,
                "stdout": last["stdout"],
                "stderr": last["stderr"],
                "exitCode": last["exitCode"],
                "executionMs": last["executionMs"],
                "outputTruncated": last["outputTruncated"],
                "steps": step_results,
                "error": None,
            }

        proc = launch(stdin)
        return exec_step_inner(proc, stdin, timeout_s, start)
    finally:
        shutil.rmtree(workdir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Streaming sessions (interactive input(), Stop, live output)
# ---------------------------------------------------------------------------
#
# Why this exists: /run is one blocking request/response pair with all stdin
# supplied up front. The workspace needs more than that — output while the
# program runs, the ability to answer input() prompts as they appear, and a
# Stop button that works during `while True:`.
#
# A session is:
#   * one Python process in its own throwaway temp dir (project files written
#     in, runtime files reported back out),
#   * reader threads pumping stdout/stderr into bounded in-memory buffers,
#   * a stdin queue so a POST handler never blocks on a full pipe,
#   * a watchdog enforcing the timeout, plus an output cap that kills a
#     runaway printer instead of buffering it forever.
#
# It is NOT a shell. Nothing but the started program's own stdin is writable.


def kill_process_tree(proc):
    """Best-effort termination of a process and any children it spawned.

    On Windows `taskkill /T` walks the child tree; on POSIX the child is put
    in its own session so the whole group can be signalled at once.
    """
    if proc is None:
        return
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=8,
                check=False,
            )
        else:
            try:
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            except (ProcessLookupError, PermissionError, AttributeError, OSError):
                proc.kill()
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass


def collect_runtime_files(workdir, exclude=None):
    """Text files the program created inside its own sandbox, as {path: text}.

    Reported read-only back to the UI so a run that does
    ``Path("data/example.txt").write_text("Hello")`` shows up in the file
    explorer. ``exclude`` holds the paths the caller supplied, so only files
    the program itself generated are reported. Bounded by extension, per-file
    size and total size, and every path is verified to resolve inside the
    sandbox (no symlink escapes).
    """
    found = {}
    skip = {str(p).replace("\\", "/") for p in (exclude or [])}
    if not workdir or not os.path.isdir(workdir):
        return found
    try:
        base = os.path.realpath(workdir)
    except OSError:
        return found
    total = 0
    for root, dirs, names in os.walk(workdir):
        dirs[:] = [d for d in dirs if d != "__pycache__"]
        for name in sorted(names):
            full = os.path.join(root, name)
            ext = os.path.splitext(name)[1].lower()
            if ext not in RUNTIME_TEXT_EXTENSIONS:
                continue
            rel = os.path.relpath(full, workdir).replace(os.sep, "/")
            if rel.startswith("..") or os.path.isabs(rel) or rel in skip:
                continue
            try:
                if os.path.islink(full):
                    continue
                real = os.path.realpath(full)
                if not (real == base or real.startswith(base + os.sep)):
                    continue
                if not os.path.isfile(real):
                    continue
                if os.path.getsize(real) > RUNTIME_FILE_BYTES:
                    continue
                with open(real, "r", encoding="utf-8", errors="replace") as fh:
                    text = fh.read()
                found[rel] = text
                total += len(text)
                if total >= RUNTIME_FILES_TOTAL_BYTES:
                    return found
            except OSError:
                continue
    return found


class RunSession:
    """One live Python process with streaming output and lazy stdin."""

    TERMINAL_STATES = ("completed", "failed", "timeout", "stopped", "output_limit")

    def __init__(self, session_id, proc, workdir, timeout_s, input_paths=None):
        self.id = session_id
        self.proc = proc
        self.workdir = workdir
        self.timeout_s = timeout_s
        self.input_paths = list(input_paths or [])
        self.started = time.monotonic()
        self.deadline = self.started + timeout_s
        self.state = "running"
        self.exit_code = None
        self.stdout = ""
        self.stderr = ""
        self.bytes_seen = 0
        self.output_limit = False
        self.stdin_bytes = 0
        self.stdin_closed = False
        self.runtime_files = None
        self.finished_at = None
        self.lock = threading.Lock()
        self._stdin_queue = queue.Queue()
        self._pumps = []
        self._threads = []

    # -- lifecycle ---------------------------------------------------------
    def start(self):
        self._pumps = [
            threading.Thread(target=self._pump, args=(self.proc.stdout, "out"), daemon=True),
            threading.Thread(target=self._pump, args=(self.proc.stderr, "err"), daemon=True),
        ]
        self._threads = self._pumps + [
            threading.Thread(target=self._pump_stdin, daemon=True),
            threading.Thread(target=self._watch, daemon=True),
        ]
        for thread in self._threads:
            thread.start()

    # -- output ------------------------------------------------------------
    def append(self, channel, text):
        """Add streamed output, killing the run if the output cap is passed."""
        stop = False
        with self.lock:
            if channel == "out":
                self.stdout += text
            else:
                self.stderr += text
            self.bytes_seen += len(text.encode("utf-8", errors="replace"))
            if self.bytes_seen > MAX_SESSION_OUTPUT_BYTES and not self.output_limit:
                self.output_limit = True
                stop = True
        if stop:
            self.terminate("output_limit")

    def _pump(self, stream, channel):
        """Read a pipe with os.read so small prompts arrive immediately.

        A buffered `stream.read(n)` would sit until n bytes or EOF, which would
        hide an `input()` prompt. os.read returns as soon as any byte is
        available AND still reads in bulk when there is a lot to read.
        """
        if stream is None:
            return
        try:
            fd = stream.fileno()
        except (OSError, ValueError):
            return
        try:
            while True:
                try:
                    data = os.read(fd, 65536)
                except (OSError, ValueError):
                    break
                if not data:
                    break
                self.append(channel, data.decode("utf-8", errors="replace"))
        finally:
            try:
                stream.close()
            except Exception:
                pass

    def _pump_stdin(self):
        """Drain queued stdin writes on a worker so HTTP handlers never block."""
        try:
            fd = self.proc.stdin.fileno()
        except (OSError, ValueError, AttributeError):
            self.stdin_closed = True
            return
        while True:
            item = self._stdin_queue.get()
            if item is None:
                break
            try:
                os.write(fd, item)
            except (OSError, ValueError):
                break
        self.stdin_closed = True

    # -- control -----------------------------------------------------------
    def send_input(self, text):
        """Queue one line (or several) for the running program."""
        with self.lock:
            if self.state != "running":
                return False, "This program has already finished."
            if self.stdin_closed:
                return False, "The program closed its input."
        data = str("" if text is None else text).replace("\r\n", "\n").replace("\r", "\n")
        if not data.endswith("\n"):
            data += "\n"
        encoded = data.encode("utf-8")
        with self.lock:
            if self.stdin_bytes + len(encoded) > MAX_SESSION_STDIN_BYTES:
                return False, "Too much input was sent to this run."
            self.stdin_bytes += len(encoded)
        self._stdin_queue.put(encoded)
        return True, None

    def terminate(self, state="stopped"):
        with self.lock:
            if self.state in self.TERMINAL_STATES:
                return False
            self.state = state
        kill_process_tree(self.proc)
        return True

    def _watch(self):
        remaining = max(0.05, self.deadline - time.monotonic())
        try:
            self.proc.wait(timeout=remaining)
        except subprocess.TimeoutExpired:
            self.terminate("timeout")
            try:
                self.proc.wait(timeout=5)
            except Exception:
                pass
        # Let the readers drain whatever is left in the pipes so the final
        # lines of output are never lost on an error or a kill.
        for pump in self._pumps:
            pump.join(timeout=1.0)
        with self.lock:
            if self.state == "running":
                code = self.proc.returncode
                self.exit_code = code
                if self.output_limit:
                    self.state = "output_limit"
                else:
                    self.state = "completed" if code == 0 else "failed"
        files = collect_runtime_files(self.workdir, self.input_paths)
        with self.lock:
            self.runtime_files = files
            self.finished_at = time.monotonic()
        self._stdin_queue.put(None)

    def close(self):
        """Terminate, forget and delete the sandbox."""
        self.terminate("stopped")
        shutil.rmtree(self.workdir, ignore_errors=True)

    # -- reporting ---------------------------------------------------------
    def snapshot(self, include_runtime=False):
        with self.lock:
            state = self.state
            snap = {
                "ok": state == "completed",
                "sessionId": self.id,
                "state": state,
                "stdout": self.stdout,
                "stderr": self.stderr,
                "exitCode": self.exit_code,
                "executionMs": int((time.monotonic() - self.started) * 1000),
                "outputTruncated": self.output_limit,
                "stdinClosed": self.stdin_closed,
                "python": sys.version.split()[0],
                "pid": self.proc.pid if self.proc else None,
            }
            files = self.runtime_files
        if include_runtime and files is not None:
            snap["runtimeFiles"] = files
        return snap


SESSIONS = {}
SESSIONS_LOCK = threading.Lock()


def register_session(session):
    with SESSIONS_LOCK:
        if len(SESSIONS) >= MAX_SESSIONS:
            for sid, existing in list(SESSIONS.items()):
                if existing.finished_at is not None:
                    SESSIONS.pop(sid, None)
        if len(SESSIONS) >= MAX_SESSIONS:
            return False
        SESSIONS[session.id] = session
    return True


def get_session(session_id):
    with SESSIONS_LOCK:
        return SESSIONS.get(str(session_id or ""))


def reap_sessions():
    """Drop expired / long-finished sessions and delete their sandboxes."""
    now = time.monotonic()
    with SESSIONS_LOCK:
        stale = []
        for sid, session in SESSIONS.items():
            age = now - session.started
            done_for = now - session.finished_at if session.finished_at else 0
            if age > SESSION_TTL_S or (session.finished_at and done_for > SESSION_REAP_S):
                stale.append(SESSIONS.pop(sid, None))
    for session in stale:
        if session is None:
            continue
        try:
            session.close()
        except Exception:
            pass


def reap_loop():
    while True:
        time.sleep(20)
        try:
            reap_sessions()
        except Exception:
            pass


def start_session(payload):
    """Launch one streaming Python process from a validated payload."""
    code = str(payload.get("code") or "")
    if len(code.encode("utf-8")) > MAX_CODE_BYTES:
        return None, "code too large"

    files = payload.get("files")
    if files is not None and not isinstance(files, list):
        return None, "invalid 'files'"
    if files:
        total = sum(len(str(f.get("content") or "").encode("utf-8")) for f in files)
        if total > MAX_BODY_BYTES:
            return None, "project files too large"

    entry = payload.get("entry")
    if entry is not None and not isinstance(entry, str):
        return None, "invalid 'entry'"
    if entry and (entry.startswith("/") or ".." in entry.replace("\\", "/").split("/")):
        return None, "invalid 'entry'"

    try:
        timeout_ms = int(payload.get("timeoutMs", DEFAULT_TIMEOUT_MS))
    except (TypeError, ValueError):
        timeout_ms = DEFAULT_TIMEOUT_MS
    timeout_ms = max(1000, min(timeout_ms, MAX_SESSION_TIMEOUT_MS))

    session_id = payload.get("sessionId")
    if not isinstance(session_id, str) or not session_id or len(session_id) > 64:
        session_id = "s" + os.urandom(8).hex()

    workdir = tempfile.mkdtemp(prefix="pythonnexus-ws-")
    try:
        write_project_files(workdir, files or [])
        command = [sys.executable, "-u", entry] if entry else [sys.executable, "-u", "-c", code]
        extra = {}
        creationflags = 0
        if os.name == "nt":
            creationflags = getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        else:
            extra["start_new_session"] = True
        proc = subprocess.Popen(
            command,
            cwd=workdir,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            creationflags=creationflags,
            **extra,
        )
    except Exception as exc:
        shutil.rmtree(workdir, ignore_errors=True)
        return None, "could not start Python: %s" % exc

    session = RunSession(
        session_id, proc, workdir, timeout_ms / 1000.0,
        input_paths=[str(f.get("path") or "").replace("\\", "/") for f in (files or [])],
    )
    session.start()
    if not register_session(session):
        session.close()
        return None, "too many active sessions"
    return session, None


# ---------------------------------------------------------------------------
# Backup storage (app data dir only, strict names)
# ---------------------------------------------------------------------------

_SAFE_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._\- ]*$")


def safe_backup_name(name):
    name = os.path.basename(str(name or "").strip())
    if not name or not _SAFE_NAME.match(name) or len(name) > 120:
        return None
    if name.lower().endswith(".json"):
        return name
    return name + ".json"


def backup_path(backups_dir, name):
    full = os.path.join(backups_dir, name)
    real = os.path.realpath(full)
    real_base = os.path.realpath(backups_dir)
    if not (real == real_base or real.startswith(real_base + os.sep)):
        return None
    return full


class Handler(BaseHTTPRequestHandler):
    server_version = "PythonNexus/1.0"

    DATA = {}

    # ---- CORS (the app runs on a different origin during development) ----
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _text(self, status, text):
        body = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):  # quieter default logging
        self._write_log_line(None)

    def _write_log_line(self, message):
        if message:
            logger = self.DATA.get("logger")
            if logger:
                logger.write(scrub(message) + "\n")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def _read_json_body(self, max_bytes):
        try:
            length = int(self.headers.get("Content-Length", 0))
            if length <= 0 or length > max_bytes:
                return None, "bad body size"
            raw = self.rfile.read(length)
            return json.loads(raw.decode("utf-8")), None
        except Exception as exc:
            return None, str(exc)

    def do_GET(self):
        root = self.DATA.get("root")
        dirs = subdirs(root) if root else {}
        path = urlparse(self.path).path
        parts = [unquote(p) for p in path.split("/") if p]

        if path == "/health":
            self._json(200, {
                "status": "ready",
                "python": sys.version.split()[0],
                "pid": os.getpid(),
                "uptimeS": int(time.monotonic() - START_TIME),
            })
            return
        if path == "/env":
            self._json(200, {
                "python": sys.version.split()[0],
                "executable": sys.executable,
                "dataDir": root,
                "dirs": dirs,
                "servicePort": self.server.server_address[1],
                "pid": os.getpid(),
                "uptimeS": int(time.monotonic() - START_TIME),
            })
            return
        if path == "/sessions":
            reap_sessions()
            with SESSIONS_LOCK:
                listing = [
                    {"sessionId": s.id, "state": s.state, "started": int(s.started)}
                    for s in SESSIONS.values()
                ]
            self._json(200, {"ok": True, "sessions": listing, "max": MAX_SESSIONS})
            return
        if parts and parts[0] == "backups":
            name = parts[1] if len(parts) > 1 else None
            if name:
                safe = safe_backup_name(name)
                full = backup_path(dirs.get("backups", ""), safe) if safe else None
                if full and os.path.isfile(full):
                    with open(full, "r", encoding="utf-8") as fh:
                        self._json(200, {"ok": True, "name": safe, "payload": fh.read()})
                else:
                    self._json(404, {"ok": False, "error": "backup not found"})
                return
            entries = []
            backup_root = dirs.get("backups", "")
            os.makedirs(backup_root, exist_ok=True)
            for fname in sorted(os.listdir(backup_root)):
                full = os.path.join(backup_root, fname)
                if os.path.isfile(full):
                    entries.append({"name": fname, "size": os.path.getsize(full), "modified": os.path.getmtime(full)})
            self._json(200, {"ok": True, "backups": entries})
            return
        if path == "/" or path == "/info":
            self._text(
                200,
                "PythonNexus execution service.\n"
                "GET /health /env /sessions /backups and POST /run /session/* /shutdown are available.\n",
            )
            return
        self._json(404, {"error": "not found", "ok": False})

    def do_POST(self):
        root = self.DATA.get("root")
        dirs = subdirs(root) if root else {}
        path = urlparse(self.path).path

        if path == "/shutdown":
            self._json(200, {"ok": True, "status": "stopping"})
            threading.Thread(target=self.server.shutdown, daemon=True).start()
            return

        # ------------------------------------------------ streaming sessions
        if path.startswith("/session/"):
            self._handle_session(path)
            return

        if path == "/run":
            payload, err = self._read_json_body(MAX_BODY_BYTES)
            if err:
                self._json(400, {"error": "invalid JSON body", "ok": False, "detail": err})
                return

            code = payload.get("code") or ""
            if len(code.encode("utf-8")) > MAX_CODE_BYTES:
                self._json(413, {"error": "code too large", "ok": False})
                return

            stdin = payload.get("stdin") or ""
            if not isinstance(stdin, str):
                stdin = ""

            files = payload.get("files")
            if files is not None and not isinstance(files, list):
                self._json(400, {"error": "invalid 'files'", "ok": False})
                return
            if files:
                total_bytes = sum(
                    len(str(f.get("content") or "").encode("utf-8")) for f in files
                )
                if total_bytes > MAX_BODY_BYTES:
                    self._json(413, {"error": "project files too large", "ok": False})
                    return
            entry = payload.get("entry")
            if entry is not None and not isinstance(entry, str):
                self._json(400, {"error": "invalid 'entry'", "ok": False})
                return
            steps = payload.get("steps")
            if steps is not None and not isinstance(steps, list):
                self._json(400, {"error": "invalid 'steps'", "ok": False})
                return

            try:
                timeout_ms = int(payload.get("timeoutMs", DEFAULT_TIMEOUT_MS))
            except (TypeError, ValueError):
                timeout_ms = DEFAULT_TIMEOUT_MS

            result = run_python(code, stdin, timeout_ms, files, entry, steps)
            result["error"] = None
            self._json(200, result)
            return

        if path == "/backups":
            payload, err = self._read_json_body(MAX_BACKUP_BYTES)
            if err:
                self._json(400, {"error": "invalid JSON body", "ok": False, "detail": err})
                return
            if not isinstance(payload.get("payload"), str) or len(payload["payload"].encode("utf-8")) > MAX_BACKUP_BYTES:
                self._json(413, {"error": "backup too large", "ok": False})
                return
            safe = safe_backup_name(payload.get("name") or "")
            if payload.get("name") and not safe:
                self._json(400, {"error": "invalid backup name", "ok": False})
                return
            if not safe:
                safe = "pythonnexus-backup-" + time.strftime("%Y-%m-%d_%H-%M-%S") + ".json"
            backup_root = dirs.get("backups", "")
            os.makedirs(backup_root, exist_ok=True)
            full = backup_path(backup_root, safe)
            # do not silently overwrite an existing manual backup
            if os.path.exists(full):
                safe = "pythonnexus-backup-" + time.strftime("%Y-%m-%d_%H-%M-%S") + ".json"
                full = backup_path(backup_root, safe)
            with open(full, "w", encoding="utf-8") as fh:
                fh.write(payload["payload"])
            self._json(200, {"ok": True, "file": safe})
            return

        self._json(404, {"error": "not found", "ok": False})

    def do_DELETE(self):
        root = self.DATA.get("root")
        dirs = subdirs(root) if root else {}
        path = urlparse(self.path).path
        parts = [unquote(p) for p in path.split("/") if p]
        if len(parts) == 2 and parts[0] == "backups":
            safe = safe_backup_name(parts[1])
            full = backup_path(dirs.get("backups", ""), safe) if safe else None
            if full and os.path.isfile(full):
                try:
                    os.remove(full)
                    self._json(200, {"ok": True, "deleted": safe})
                except OSError as exc:
                    self._json(500, {"ok": False, "error": f"delete failed: {exc}"})
                return
            self._json(404, {"ok": False, "error": "backup not found"})
            return
        self._json(404, {"error": "not found", "ok": False})

    # ------------------------------------------------------------------
    # Streaming session routes
    #
    #   POST /session/start  {code|files+entry, timeoutMs, sessionId}
    #   POST /session/input  {sessionId, text}
    #   POST /session/poll   {sessionId}
    #   POST /session/stop   {sessionId}
    #   POST /session/close  {sessionId}
    #
    # Every route is loopback-only (the server binds 127.0.0.1) and only ever
    # talks to the Python process it started itself.
    # ------------------------------------------------------------------
    def _handle_session(self, path):
        action = path[len("/session/"):].strip("/")

        if action == "start":
            payload, err = self._read_json_body(MAX_BODY_BYTES)
            if err:
                self._json(400, {"ok": False, "error": "invalid JSON body", "detail": err})
                return
            session, err = start_session(payload if isinstance(payload, dict) else {})
            if session is None:
                self._json(400, {"ok": False, "error": err or "could not start session"})
                return
            self._json(200, session.snapshot(include_runtime=True))
            return

        if action not in ("input", "poll", "stop", "close"):
            self._json(404, {"ok": False, "error": "not found"})
            return

        payload, err = self._read_json_body(64_000)
        if err:
            self._json(400, {"ok": False, "error": "invalid JSON body", "detail": err})
            return
        if not isinstance(payload, dict):
            self._json(400, {"ok": False, "error": "invalid JSON body"})
            return

        session = get_session(payload.get("sessionId"))
        if session is None:
            self._json(404, {"ok": False, "error": "session not found or already closed"})
            return

        if action == "input":
            ok, reason = session.send_input(payload.get("text", ""))
            if not ok:
                self._json(409, {"ok": False, "error": reason, **session.snapshot()})
                return
            self._json(200, session.snapshot())
            return

        if action == "stop":
            session.terminate("stopped")
            self._json(200, session.snapshot(include_runtime=True))
            return

        if action == "close":
            session.close()
            with SESSIONS_LOCK:
                SESSIONS.pop(session.id, None)
            snap = session.snapshot(include_runtime=True)
            self._json(200, {**snap, "ok": True, "closed": True})
            return

        # poll
        self._json(200, session.snapshot(include_runtime=True))


def main():
    parser = argparse.ArgumentParser(description="PythonNexus local execution service")
    parser.add_argument(
        "--port",
        type=int,
        default=DEFAULT_PORT,
        help=f"port to listen on (default {DEFAULT_PORT})",
    )
    parser.add_argument(
        "--host",
        default="127.0.0.1",
        help="interface to bind (default 127.0.0.1 — loopback only)",
    )
    parser.add_argument(
        "--data-dir",
        default=None,
        help="application data directory (backups, logs); defaults to the per-user app data folder",
    )
    args = parser.parse_args()

    root = resolve_data_dir(args.data_dir)
    dirs = subdirs(root)
    logger = open_log_stream(dirs["logs"])
    os.makedirs(dirs["backups"], exist_ok=True)

    Handler.DATA = {"root": root, "logger": logger}

    threading.Thread(target=reap_loop, daemon=True).start()

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"PythonNexus execution service ready on http://{args.host}:{args.port}")
    print(f"Python: {sys.version.split()[0]}   (Ctrl+C to stop)")
    print(f"Data: {root}")
    print(f"Streaming sessions: enabled (max {MAX_SESSIONS} live, {MAX_SESSION_OUTPUT_BYTES // 1000} kB output cap)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping service.")
        server.shutdown()


if __name__ == "__main__":
    main()