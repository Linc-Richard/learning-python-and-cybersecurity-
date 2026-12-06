# PythonNexus user guide

Welcome to PythonNexus 1.0.0 — an offline Python course, project workspace, and
career portfolio in one app. Everything runs locally on your computer.

## Starting the app

Double-click the desktop shortcut (installed version) or run `launcher.py`
(portable version). A window opens showing the Dashboard. The small
`python_service` runs hidden in the background and stops automatically when you
close the window.

> If you see a "Needs attention" environment check, see TROUBLESHOOTING.md.

## First run

The first-run setup asks for your name and starting point (beginner,
intermediate, or advanced) and lets you test Python execution. You can replay
or edit this any time from **Settings → Profile**.

## Learning

* **Course** — 16 stages from Python Foundations to the Final Capstone,
  including Web, Data, AI/Security and Automation electives, and Software
  Engineering, Testing, Git (planned), Projects, and Portfolio milestones.
  Each lesson has exercises: multiple choice, fill-in, and write-code (checked
  locally by Python).
* **Practice** — random exercises to farm XP and keep skills sharp.
* **Debugging** — one daily bug-fix challenge plus a growing library of common
  bugs and logic challenges.
* **Projects** — 36 projects across four tiers. Each unlocks by completion and
  XP; you edit starter files in the built-in project workspace, run them, run
  the milestone tests, and publish a README.
* **Academies** — Cybersecurity, Web, Data, and Environments tracks.
* **Notes** — your own Markdown notes saved in the app.

## Portfolios and XP

**Portfolio** (left sidebar) aggregates your level, XP, streak, roadmap
mastery, completed projects, and achievements into a page you can export as
Markdown or JSON. It never claims certifications — it reflects what the app
actually tracks.

## Running Python

Code can run against a real local Python interpreter through the execution
service. From **Settings → Python execution** you can run a sample and read the
interpreter/environment diagnostics. If Python is not found (for example in a
browser-only context), exercises fall back to static pattern matching.

## Backups

Two independent safety nets:

* **Download backup** — exports your full state as a JSON file you keep
  anywhere.
* **Back up to this computer** — the webview asks the local service to store
  backups **on this machine** in the app data `backups/` folder. There you can
  list, restore from, or delete files.
* **Restore** from a downloaded JSON file re-imports it into the app.

You can also copy the whole app data directory (see below) for a physical
backup.

## Where your data lives

* **Progress & settings:** the app's own storage (`localStorage` of the window
  profile; key `pythonnexus:state:v1`).
* **Backups, logs, config, user data:** the app data directory
  `%APPDATA%\PythonNexus` (subfolders `backups`, `logs`, `config`, `data`,
  `projects`, `cache`). In the portable version the data folder travels with
  the app.

## Settings reference

* **Appearance** — light/dark/system theme and low-resource mode (reduces
  animations).
* **Profile** — display name, starting point, replay welcome.
* **Keyboard** — `Ctrl+K` search, `Ctrl+B` sidebar, `?` help.
* **Python execution** — status, sample run, security notes.
* **Local data** — download/restore backup, backup to this computer.
* **Diagnostics** — app version, schema version, Python env, data dir, logs,
  and "Export diagnostics".
* **About** — version and credits.

## Troubleshooting quickly

* App won't open a window → run environment check (`check_environment.py`).
* Python exercises error-stub → Settings → Python execution → check status.
* Ports 8765/8766 busy → change ports in `config.json` in the app data dir.
* More in TROUBLESHOOTING.md.