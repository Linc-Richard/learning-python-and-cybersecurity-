"""PythonNexus 1.0.0 installer.

Installs the release bundle (release/PythonNexus) to a per-user folder and
creates Start Menu + Desktop shortcuts. No admin rights needed. User data is
never stored in the install folder (the installed app uses %APPDATA%).

Usage:
    python install.py [--target DIR] [--source DIR] [--no-shortcuts]
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DESKTOP = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "desktop"))
BUNDLE_DESKTOP = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "PythonNexus", "desktop"))
for _candidate in (REPO_DESKTOP, BUNDLE_DESKTOP):
    if os.path.isdir(_candidate) and not sys.path.__contains__(_candidate):
        sys.path.insert(0, _candidate)

import win_utils  # noqa: E402  (after sys.path setup)

APP_VERSION = "1.0.0"


def default_target() -> str:
    return os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "PythonNexus")


def default_start_menu() -> str:
    appdata = os.environ.get("APPDATA", os.path.expanduser("~"))
    return os.path.join(appdata, "Microsoft", "Windows", "Start Menu", "Programs", "PythonNexus")


def validate_source(source: str) -> None:
    missing = [p for p in [
        os.path.join(source, "desktop", "launcher.py"),
        os.path.join(source, "desktop", "service_manager.py"),
        os.path.join(source, "desktop", "paths.py"),
        os.path.join(source, "python_service", "server.py"),
        os.path.join(source, "web", "index.html"),
    ] if not os.path.exists(p)]
    if missing:
        raise SystemExit(f"Release bundle is incomplete; missing:\n  " + "\n  ".join(missing))


def copy_bundle(source: str, target: str) -> None:
    if os.path.isdir(target):
        shutil.rmtree(target)
    shutil.copytree(source, target)
    # Installed builds must NOT be portable: data goes to %APPDATA% next run.
    flag = os.path.join(target, "desktop", "portable.flag")
    if os.path.exists(flag):
        os.remove(flag)
    marker = {
        "app": "PythonNexus",
        "version": APP_VERSION,
        "installedAt": None,  # user-facing note only
        "source": os.path.abspath(source),
    }
    with open(os.path.join(target, "desktop", "installed.json"), "w", encoding="utf-8") as fh:
        json.dump(marker, fh, indent=2)


def main():
    ap = argparse.ArgumentParser(description="Install PythonNexus per-user (no admin required).")
    ap.add_argument("--target", default=default_target(), help="install folder")
    ap.add_argument("--source", default=os.path.abspath(os.path.join(SCRIPT_DIR, "..", "PythonNexus")),
                    help="release bundle folder")
    ap.add_argument("--no-shortcuts", action="store_true", help="skip Start Menu + Desktop shortcuts")
    ap.add_argument("--start-menu-dir", default=default_start_menu())
    args = ap.parse_args()

    validate_source(args.source)

    print(f"Installing PythonNexus {APP_VERSION} to:\n  {args.target}")
    copy_bundle(args.source, args.target)
    print("Copied app files.")

    if not args.no_shortcuts:
        result = win_utils.create_shortcuts(args.start_menu_dir, desktop=True)
        for name in result["created"]:
            print(f"Shortcut: {name}")
        for err in result["errors"]:
            print(f"WARNING shortcut error: {err}")
    else:
        print("Shortcuts skipped (--no-shortcuts).")

    print("\nInstalled. Launch PythonNexus from the Start Menu or Desktop shortcut.")
    print("To uninstall, run:   python uninstall.py")


if __name__ == "__main__":
    main()