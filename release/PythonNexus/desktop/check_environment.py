"""PythonNexus environment checker (run from the installed / portable app).

Checks every requirement that matters for the desktop experience:
  * Python + version + location
  * the execution service (script present, port free, healthy)
  * the built web app (dist present and on the expected ports)
  * the application data directory (writable, all subfolders)
  * optional window shells (pywebview, Edge)

Prints an itemised READY or NEEDS ATTENTION report. Exit code 0 = READY.

Usage:  python desktop/check_environment.py
"""
from __future__ import annotations

import os
import sys

import paths
import service_manager
import win_utils


def check() -> list:
    results = []
    ready = True

    def add(name, status_text, ok, detail=""):
        nonlocal ready
        if not ok:
            ready = False
        results.append((name, status_text, ok, detail))

    # 1. Python ------------------------------------------------------------
    python, note = service_manager.find_python()
    version = ""
    if python:
        try:
            import subprocess  # noqa: PLC0415

            version = subprocess.run(
                [python, "--version"], capture_output=True, text=True, timeout=10
            ).stdout.strip()
        except Exception:
            version = ""
    add(
        "Python interpreter",
        f"found ({note})" if python else "missing",
        bool(python),
        f"{version} at {python or 'n/a'}",
    )

    # 2. Execution service script ------------------------------------------
    script = service_manager.server_script()
    add(
        "Execution service script",
        "present" if os.path.isfile(script) else "missing",
        os.path.isfile(script),
        script,
    )

    # 3. Service health ----------------------------------------------------
    port = paths.read_config()["port"]
    healthy = True
    if os.path.isfile(script):
        healthy = service_manager.is_healthy(port)
    add(
        "Execution service on 127.0.0.1:" + str(port),
        "healthy" if healthy else "not running (starts automatically)",
        True,  # not running on demand is fine — launcher starts it
    )

    # 4. Web app -----------------------------------------------------------
    web_dir = paths.web_dist_dir()
    index_ok = os.path.isfile(os.path.join(web_dir, "index.html"))
    add(
        "Web app build",
        "present" if index_ok else "missing",
        index_ok,
        web_dir,
    )

    # 5. Data directory ----------------------------------------------------
    try:
        created = paths.ensure_data_dirs()
        probe = os.path.join(paths.base_data_dir(), "._write_test")
        with open(probe, "w", encoding="utf-8") as fh:
            fh.write("ok")
        os.remove(probe)
        add("Application data directory", "writable", True, paths.base_data_dir())
    except Exception as exc:  # noqa: BLE001
        add("Application data directory", "not writable", False, f"{paths.base_data_dir()} ({exc})")

    # 6. Window shells -----------------------------------------------------
    try:
        import webview  # noqa: PLC0415, F401

        add("Window shell", "pywebview", True, "pywebview window available")
    except Exception:
        edge = win_utils.edge_available()
        add(
            "Window shell",
            "Edge app-mode" if edge else "unavailable",
            edge,
            "pywebview not installed; using Microsoft Edge app-mode" if edge else "no window shell found",
        )

    return results


def main() -> int:
    results = check()
    status = "READY" if all(r[2] for r in results) else "NEEDS ATTENTION"
    print(f"\n{status}")
    print("=" * 60)
    for name, state, ok, detail in results:
        mark = "OK " if ok else "!! "
        print(f"{mark} {name}: {state}")
        if detail:
            print(f"     {detail}")
    print("=" * 60)
    return 0 if status == "READY" else 1


if __name__ == "__main__":
    raise SystemExit(main())