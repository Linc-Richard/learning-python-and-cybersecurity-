# ============================================================
# PythonNexus local Python execution service (sidecar)
#
# A tiny, dependency-free HTTP server (Python 3 standard library
# only) that lets the PythonNexus app run real Python locally.
#
#   Safety notes:
#     * Listens on 127.0.0.1 only (loopback) so no other host on
#       the network can reach it. Do NOT bind to 0.0.0.0.
#     * No server-side filesystem state for /run: code runs in a
#       fresh temp directory and gets a process-level timeout.
#     * It executes arbitrary code you send it. That is the point,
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
import re
import shutil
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
        if path in ("/", "/info"):
            self._text(
                200,
                "PythonNexus execution service.\n"
                "GET /health /env /backups and POST /run /shutdown are available.\n",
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

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"PythonNexus execution service ready on http://{args.host}:{args.port}")
    print(f"Python: {sys.version.split()[0]}   (Ctrl+C to stop)")
    print(f"Data: {root}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping service.")
        server.shutdown()


if __name__ == "__main__":
    main()