"""PythonNexus 1.0.0 uninstaller.

Removes the installed app folder and its Start Menu / Desktop shortcuts.
User data is kept by default (it lives in %APPDATA%\\PythonNexus); pass
--data to remove it too.

Usage:
    python uninstall.py [--target DIR] [--data] [--yes]
"""
from __future__ import annotations

import argparse
import os
import shutil
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

APP_DATA = os.path.join(os.environ.get("APPDATA", os.path.expanduser("~")), "PythonNexus")


def default_target() -> str:
    return os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "PythonNexus")


def default_start_menu() -> str:
    appdata = os.environ.get("APPDATA", os.path.expanduser("~"))
    return os.path.join(appdata, "Microsoft", "Windows", "Start Menu", "Programs", "PythonNexus")


def remove_if_exists(path: str, what: str, dry: bool) -> None:
    if path and os.path.exists(path):
        print(f"{'Would remove' if dry else 'Removed'} {what}: {path}")
        if not dry:
            shutil.rmtree(path, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(description="Uninstall PythonNexus.")
    ap.add_argument("--target", default=default_target(), help="install folder")
    ap.add_argument("--start-menu-dir", default=default_start_menu())
    ap.add_argument("--data", action="store_true",
                    help="also delete the user data folder (backups, logs, config)")
    ap.add_argument("--yes", "-y", action="store_true", help="skip confirmation")
    args = ap.parse_args()

    if not args.yes:
        answer = input(f"Really uninstall PythonNexus from {args.target} ? [y/N] ").strip().lower()
        if answer not in ("y", "yes"):
            print("Aborted.")
            return

    shortcuts = [
        os.path.join(args.start_menu_dir, "PythonNexus.lnk"),
        os.path.join(os.environ.get("USERPROFILE", ""), "Desktop", "PythonNexus.lnk"),
    ]
    for lnk in shortcuts:
        if os.path.exists(lnk):
            os.remove(lnk)
            print(f"Removed shortcut: {lnk}")

    remove_if_exists(args.target, "Application folder", False)
    if args.data:
        remove_if_exists(APP_DATA, "User data folder (backups, logs, config, ...)", False)
    else:
        print(f"Keeping your data at: {APP_DATA}")

    print("Uninstall complete.")


if __name__ == "__main__":
    main()