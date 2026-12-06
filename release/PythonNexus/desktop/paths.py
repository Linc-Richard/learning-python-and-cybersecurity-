"""PythonNexus desktop shell — path utilities.

Everything the app persists (data, projects, backups, logs, cache, config)
lives OUTSIDE the app install folder, so updates never touch user data.

Locations (in order of precedence):
  1. If the environment variable PYTHONNEXUS_DATA_DIR is set, use it
     (used by tests and power users).
  2. If the app runs from a portable folder (a `portable.flag` file next to
     this package), store everything inside that folder.
  3. Otherwise use %APPDATA%\\PythonNexus (installed desktop app).

Callers should never import this file before it is safe to touch disk —
`ensure_data_dirs()` creates the folders lazily.
"""
from __future__ import annotations

import os
import sys

APP_NAME = "PythonNexus"
APP_VERSION = "1.0.0"

SUBDIRS = ("data", "projects", "backups", "logs", "cache", "config")


def app_dir() -> str:
    """Folder that contains this Python package (the desktop app root)."""
    return os.path.dirname(os.path.abspath(__file__))


def is_portable() -> bool:
    try:
        return os.path.exists(os.path.join(app_dir(), "portable.flag"))
    except Exception:
        return False


def base_data_dir() -> str:
    override = os.environ.get("PYTHONNEXUS_DATA_DIR")
    if override:
        return os.path.abspath(override)
    if is_portable():
        return os.path.join(app_dir(), "data_root")
    root = os.environ.get("APPDATA") or os.path.expanduser("~")
    return os.path.join(root, APP_NAME)


def data_dir() -> str:
    return os.path.join(base_data_dir(), "data")


def projects_dir() -> str:
    return os.path.join(base_data_dir(), "projects")


def backups_dir() -> str:
    return os.path.join(base_data_dir(), "backups")


def logs_dir() -> str:
    return os.path.join(base_data_dir(), "logs")


def cache_dir() -> str:
    return os.path.join(base_data_dir(), "cache")


def config_dir() -> str:
    return os.path.join(base_data_dir(), "config")


def config_file() -> str:
    return os.path.join(config_dir(), "pythonnexus.json")


def ensure_data_dirs() -> list:
    """Create the canonical directory tree; returns the created paths."""
    created = []
    for name in SUBDIRS:
        path = os.path.join(base_data_dir(), name)
        os.makedirs(path, exist_ok=True)
        created.append(path)
    return created


def web_dist_dir() -> str:
    """Built frontend (index.html + assets). In a release it lives next to
    the desktop app as `web/`; during development it is the repo's `dist/`."""
    repo_root = os.path.dirname(app_dir())
    for candidate in (
        os.path.join(repo_root, "web"),
        os.path.join(repo_root, "dist"),
    ):
        if os.path.isfile(os.path.join(candidate, "index.html")):
            return candidate
    return os.path.join(repo_root, "web")  # caller reports a clear error


def read_config() -> dict:
    import json

    default = {"port": 8765, "webPort": 8766}
    try:
        with open(config_file(), "r", encoding="utf-8") as fh:
            data = json.load(fh)
        if not isinstance(data, dict):
            return default
        for key in ("port", "webPort"):
            if not isinstance(data.get(key), int) or not (1024 <= data[key] <= 65535):
                data[key] = default[key]
        return data
    except Exception:
        return default


def write_config(config: dict) -> None:
    import json

    os.makedirs(config_dir(), exist_ok=True)
    try:
        with open(config_file(), "w", encoding="utf-8") as fh:
            json.dump(config, fh, indent=2)
    except Exception:
        pass