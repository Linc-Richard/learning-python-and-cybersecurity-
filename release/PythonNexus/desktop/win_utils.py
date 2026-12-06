"""PythonNexus desktop shell — Windows helpers.

Shortcut (.lnk) creation uses the WScript.Shell COM object through
PowerShell, which ships with Windows. WebView2 window handling uses Edge
app-mode (zero extra dependencies on stock Windows 11).
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile

import paths


def edge_path() -> str:
    candidates = [
        os.path.join(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"), "Microsoft", "Edge", "Application", "msedge.exe"),
        os.path.join(os.environ.get("ProgramFiles", r"C:\Program Files"), "Microsoft", "Edge", "Application", "msedge.exe"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c
    return candidates[0]


def edge_available() -> bool:
    try:
        return os.path.isfile(edge_path())
    except Exception:
        return False


def create_shortcuts(start_menu_dir: str, desktop: bool) -> dict:
    """Create Start Menu and (optionally) Desktop shortcuts pointing at the
    launcher (run through pythonw so no console pops). Returns
    {created: [names], errors: [...]}."""
    target = pythonw()
    args = f'"{os.path.abspath(os.path.join(paths.app_dir(), "launcher.py"))}"'
    icon = os.path.join(paths.app_dir(), "pythonnexus.ico")

    locations = [start_menu_dir]
    if desktop:
        locations.append(os.path.join(os.environ.get("USERPROFILE", ""), "Desktop"))

    created, errors = [], []
    ps = (
        "param($Target, $Args, $Icon, $Name)\n"
        "$ws = New-Object -ComObject WScript.Shell\n"
        "$sc = $ws.CreateShortcut($Name)\n"
        "$sc.TargetPath = $Target\n"
        "$sc.Arguments = $Args\n"
        "$sc.WorkingDirectory = $env:USERPROFILE\n"
        "if (Test-Path $Icon) { $sc.IconLocation = $Icon }\n"
        "$sc.Save()\n"
    )
    pid = os.getpid()
    script_path = os.path.join(tempfile.gettempdir(), f"pnx-shortcut-{pid}.ps1")
    with open(script_path, "w", encoding="utf-8") as fh:
        fh.write(ps)
    try:
        for folder in locations:
            try:
                os.makedirs(folder, exist_ok=True)
                name = os.path.join(folder, "PythonNexus.lnk")
                cmd = [
                    "powershell", "-NoProfile", "-STA", "-ExecutionPolicy", "Bypass",
                    "-File", script_path,
                    "-Target", target, "-Args", args, "-Icon", icon, "-Name", name,
                ]
                subprocess.run(cmd, check=True, capture_output=True, timeout=30)
                if os.path.exists(name):
                    created.append(name)
            except Exception as exc:  # noqa: BLE001
                errors.append(str(exc))
    finally:
        try:
            os.remove(script_path)
        except OSError:
            pass
    return {"created": created, "errors": errors}


def edge_process_has(app_url: str, marker: str) -> bool:
    """True when an Edge process still runs our app window (marker = a unique
    substring of the user-data-dir, so we ignore the user's normal Edge)."""
    if not shutil.which("wmic"):
        return True  # cannot verify -> assume running
    try:
        out = subprocess.run(
            ["wmic", "process", "where", "name='msedge.exe'", "get", "CommandLine"],
            capture_output=True, text=True, timeout=20,
        )
    except Exception:
        return True
    for line in (out.stdout or "").splitlines():
        if marker in line and app_url in line:
            return True
    return False

def pythonw() -> str:
    """A console-less Python so installed shortcuts don't pop a terminal."""
    base = sys.executable
    if os.path.basename(base).lower() == "python.exe":
        alt = os.path.join(os.path.dirname(base), "pythonw.exe")
        if os.path.isfile(alt):
            return alt
    return shutil.which("pythonw") or base