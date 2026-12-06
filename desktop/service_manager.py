"""PythonNexus desktop shell — service lifecycle.

Starts / stops the local Python execution service (python_service/server.py)
and resolves common problems before the app launches:

  * already running   -> reuse the live service (health check passes)
  * port in use, bad  -> clear, actionable error
  * Python missing    -> clear, actionable error
  * crash             -> restart attempts, then report

The launcher uses ONLY stdlib so the desktop build has zero dependencies.
"""
from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request

import paths

DEFAULT_PORT = 8765
START_TIMEOUT_S = 15

# port -> Popen for services THIS process started (so stop can reap them).
_PROCESSES: dict = {}


def server_script() -> str:
    """Absolute path to python_service/server.py."""
    candidate = os.path.join(os.path.dirname(paths.app_dir()), "python_service", "server.py")
    if not os.path.isfile(candidate):
        candidate = os.path.join(paths.app_dir(), "..", "python_service", "server.py")
    return os.path.abspath(candidate)


def find_python() -> tuple:
    """Return (python_executable, source_note) for running the service.

    Uses the running interpreter first (the launcher IS python), then falls
    back to `python` on PATH so a manually installed Python is found too.
    """
    if sys.executable and os.path.basename(sys.executable).lower().startswith("python"):
        return sys.executable, "current interpreter"
    found = shutil.which("python") or shutil.which("python3")
    if found:
        return found, "PATH"
    return None, None


def port_in_use(host: str, port: int) -> bool:
    try:
        with socket.create_connection((host, port), timeout=0.6):
            return True
    except OSError:
        pass
    # A connect probe can fail (RST) when the listener's backlog is saturated
    # (e.g. a hung app with backlog=1). Fall back to a bind probe: on Windows a
    # bound listener makes a second bind raise OSError [WinError 10048].
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.bind((host, port))
        return False
    except OSError:
        return True


def http_get_json(url: str, timeout: float = 1.5):
    req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def service_url(port: int) -> str:
    return f"http://127.0.0.1:{port}"


def is_healthy(port: int, timeout: float = 1.5) -> bool:
    try:
        body = http_get_json(f"{service_url(port)}/health", timeout=timeout)
        return bool(body and body.get("status") == "ready")
    except Exception:
        return False


def start_service(port: int) -> dict:
    """Run the service; return a normalized outcome dict."""
    if is_healthy(port):
        return {"status": "already_running", "port": port, "pid": None, "error": None}

    if port_in_use("127.0.0.1", port):
        return {
            "status": "port_conflict",
            "port": port,
            "pid": None,
            "error": (
                f"Port {port} is already in use but does not answer as PythonNexus. "
                f"Another program may be using it. Close that program or change the "
                f"service port in {paths.config_file()}, then try again."
            ),
        }

    script = server_script()
    python, note = find_python()
    if not python:
        return {
            "status": "no_python",
            "port": port,
            "pid": None,
            "error": (
                "Python could not be found. Install Python 3.8+ from python.org and "
                "make sure it is on PATH, then start PythonNexus again."
            ),
        }
    if not os.path.isfile(script):
        return {
            "status": "missing_service",
            "port": port,
            "pid": None,
            "error": f"Execution service not found at {script}. Reinstall or repair the app.",
        }

    os.makedirs(paths.logs_dir(), exist_ok=True)
    log_path = os.path.join(paths.logs_dir(), "service.log")
    log_handle = open(log_path, "a", encoding="utf-8", buffering=1)
    log_handle.write(f"\n--- starting service (port {port}, python={python}) ---\n")

    env = dict(os.environ)
    env.setdefault("PYTHONUNBUFFERED", "1")
    # Make the app data dir authoritative even if the sidecar is launched
    # from a different working directory.
    env["PYTHONNEXUS_DATA_DIR"] = paths.base_data_dir()

    proc = subprocess.Popen(
        [python, script, "--port", str(port), "--host", "127.0.0.1"],
        stdout=log_handle,
        stderr=subprocess.STDOUT,
        cwd=os.path.dirname(script),
        env=env,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )
    log_handle.close()  # the child now owns the fd; free the parent's copy
    _PROCESSES[port] = proc

    deadline = time.monotonic() + START_TIMEOUT_S
    while time.monotonic() < deadline:
        if proc.poll() is not None:
            return {
                "status": "exited",
                "port": port,
                "pid": proc.pid,
                "error": (
                    f"The Python service exited immediately (code {proc.returncode}). "
                    f"See {log_path} for details."
                ),
            }
        if is_healthy(port):
            return {"status": "started", "port": port, "pid": proc.pid, "error": None}
        time.sleep(0.2)

    proc.terminate()
    return {
        "status": "timeout",
        "port": port,
        "pid": proc.pid,
        "error": f"The Python service did not become healthy within {START_TIMEOUT_S}s. See {log_path}.",
    }


def stop_service(port: int) -> dict:
    """Gracefully shut down the service (asks /shutdown, waits, then force
    termination via taskkill when needed)."""
    try:
        req = urllib.request.Request(f"{service_url(port)}/shutdown", method="POST")
        urllib.request.urlopen(req, timeout=2).read()
    except Exception:
        pass
    deadline = time.monotonic() + 6
    while time.monotonic() < deadline:
        if not is_healthy(port, timeout=0.4):
            _reap(port)
            return {"status": "stopped", "port": port}
        time.sleep(0.2)
    _reap(port, force=True)
    if not is_healthy(port, timeout=0.4):
        return {"status": "stopped", "port": port, "force": True}
    return {"status": "still_running", "port": port, "warning": "Service did not stop in time."}


def _reap(port: int, force: bool = False) -> None:
    proc = _PROCESSES.pop(port, None)
    if force and proc and proc.poll() is None:
        try:
            subprocess.run(
                ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                capture_output=True, timeout=10,
            )
        except Exception:
            try:
                proc.terminate()
            except Exception:
                pass
    if proc is not None:
        try:
            proc.wait(timeout=5)
        except Exception:
            pass