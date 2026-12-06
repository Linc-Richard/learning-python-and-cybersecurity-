"""PythonNexus desktop launcher (Windows).

Starts the local Python execution service, serves the built web app from this
device, opens a windowed shell (Edge WebView2 app-mode, or pywebview when
installed) and shuts everything down cleanly when the window closes.

Usage:
    python desktop/launcher.py                 # normal windowed launch
    python desktop/launcher.py --smoke         # verify then exit (CI/tests)
    python desktop/launcher.py --headless      # serve without a window
    python desktop/launcher.py --shell edge    # force Edge shell

Run under pythonw for a console-less desktop shortcut (the installer does this).
"""
from __future__ import annotations

import argparse
import os
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http import HTTPStatus

import paths
import service_manager
import win_utils

APP_TITLE = "PythonNexus"


def start_web_server(directory: str, port: int) -> tuple:
    """Serve the built frontend from `directory` on 127.0.0.1. Returns
    (server, actual_port). Raises if the port is taken."""

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=directory, **kwargs)

        def log_message(self, *_args):
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            super().end_headers()

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    return server, server.server_address[1]


def open_edge(url: str) -> dict:
    edge = win_utils.edge_path()
    marker = os.path.join(paths.cache_dir(), "edge-app")
    os.makedirs(marker, exist_ok=True)
    cmd = [edge, f"--user-data-dir={marker}", f"--app={url}", "--window-size=1400,900"]
    proc = subprocess.Popen(  # noqa: S603
        cmd,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )
    return {"proc": proc, "url": url, "marker": marker, "shell": "edge"}


def open_pywebview(url: str) -> dict:
    import webview  # optional dependency  # noqa: PLC0415

    window = webview.create_window(APP_TITLE, url, width=1400, height=900, min_size=(960, 600))
    threading.Thread(target=webview.start, daemon=True).start()
    return {"window": window, "url": url, "shell": "pywebview"}


def wait_until_window_close(handle: dict) -> None:
    shell = handle.get("shell")
    if shell == "pywebview":
        window = handle["window"]
        try:
            while not window.closed:
                time.sleep(0.5)
        except Exception:
            time.sleep(0.5)
        return
    proc = handle.get("proc")
    while True:
        if proc and proc.poll() is not None:
            # The originally launched msedge process exited; confirm no other
            # Edge process still owns our app window before cleaning up.
            if not win_utils.edge_process_has(handle["url"], handle["marker"]):
                return
        time.sleep(1)


def cleanup(web_server, port: int) -> dict:
    stopped = {"service": None, "web": None}
    try:
        stopped["service"] = service_manager.stop_service(port)
    except Exception as exc:  # noqa: BLE001
        stopped["service"] = {"status": "error", "detail": str(exc)}
    try:
        web_server.shutdown()
        web_server.server_close()
        stopped["web"] = "stopped"
    except Exception as exc:  # noqa: BLE001
        stopped["web"] = str(exc)
    return stopped


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=APP_TITLE + " desktop launcher")
    parser.add_argument("--port", type=int, default=None, help="service port (default: config or 8765)")
    parser.add_argument("--web-port", type=int, default=None, help="web port (default: config or 8766)")
    parser.add_argument("--shell", choices=("auto", "edge"), default="auto")
    parser.add_argument("--smoke", action="store_true", help="start, verify, exit (for tests)")
    parser.add_argument("--headless", action="store_true", help="serve without opening a window")
    args = parser.parse_args(argv)

    paths.ensure_data_dirs()
    config = paths.read_config()
    port = args.port or config["port"]
    web_port = args.web_port or config["webPort"]

    web_dir = paths.web_dist_dir()
    print(f"PythonNexus v{paths.APP_VERSION}")
    print(f"  app data: {paths.base_data_dir()}")

    outcome = service_manager.start_service(port)
    print(f"  python service ({outcome['status']}): http://127.0.0.1:{port}")
    if outcome.get("error"):
        print(f"  ERROR: {outcome['error']}")
        return 2

    try:
        web_server, actual_web_port = start_web_server(web_dir, web_port)
    except OSError:
        print(f"  ERROR: web port {web_port} is already in use.")
        service_manager.stop_service(port)
        return 2
    threading.Thread(target=web_server.serve_forever, daemon=True).start()
    app_url = f"http://127.0.0.1:{actual_web_port}/"
    print(f"  web app: {app_url}")

    if args.smoke:
        import urllib.request  # noqa: PLC0415

        ok = service_manager.is_healthy(port) and "PythonNexus" in urllib.request.urlopen(app_url, timeout=5).read().decode("utf-8", "ignore")
        cleanup(web_server, port)
        print("SMOKE_OK" if ok else "SMOKE_FAIL")
        return 0 if ok else 1

    if args.headless:
        print("  headless mode: press Ctrl+C to stop.")
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
        cleanup(web_server, port)
        return 0

    # Windowed shell
    handle = None
    if args.shell == "edge" or (args.shell == "auto"):
        try:
            handle = open_pywebview(app_url)
            print(f"  shell: pywebview (window open at {app_url})")
        except Exception:
            handle = open_edge(app_url)
            print(f"  shell: Edge app-mode (window open at {app_url})")
    print("  closing this window exits the app and stops the service.")
    wait_until_window_close(handle)
    print("  window closed — shutting down.")
    cleanup(web_server, port)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())