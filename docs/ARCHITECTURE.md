# PythonNexus architecture

Version 1.0.0 — desktop shell, services, and storage model.

## Overview

PythonNexus is an offline-first Python learning application. The learning
experience itself (curriculum, exercises, projects, academies) is a React
single-page app built with Vite. The desktop "release" wraps that web app in a
thin Python standard-library shell so it runs like a native Windows app with no
Node.js runtime installed for end users.

```
┌──────────────────────────────────────────────────────────────┐
│  WebView2 window (Edge --app)     ← optional: pywebview       │
└──────────────────────────────▲───────────────────────────────┘
                               │  http://127.0.0.1:8766
┌──────────────────────────────┴───────────────────────────────┐
│  launcher.py  (desktop/launcher.py)                          │
│    • reads config.json (ports, shell choice)                 │
│    • starts python_service via service_manager.py             │
│    • serves built web app (web/ or dist/) via stdlib HTTP     │
│    • waits for the window, then stops the service cleanly     │
└──────────────────────────────▲───────────────────────────────┘
                               │ http://127.0.0.1:8765
┌──────────────────────────────┴───────────────────────────────┐
│  python_service/server.py  (execution service)                │
│    /health /run /env /shutdown /backups                       │
│    • runs Python learner code with limits + secret scrubbing  │
│    • owns the app data directory (backups, logs)              │
└──────────────────────────────▲───────────────────────────────┘
                               │
        data dir: %APPDATA%\PythonNexus  (configurable, portable)
```

Two local-only HTTP listeners on `127.0.0.1`:

| Port | Owned by          | Purpose                                     |
| ---- | ----------------- | ------------------------------------------- |
| 8765 | execution service | code execution, health, env, backups        |
| 8766 | launcher          | serves the built web app to the shell window |

## Why this shape

Alternatives reviewed and rejected:

* **Tauri** — would produce a small native binary, but the build machine has no
  Rust toolchain and Tauri bundles a Rust-compiled webview runtime. Adding a
  new toolchain at release time conflicts with the "no rebuild" constraint.
* **Electron** — bundles a full Chromium + Node runtime; heavy on disk and RAM
  for an 8 GB / low-resource machine.
* **pywebview** — the least-effort option, but it is an extra Python package and
  is not installed on the target. It is still used opportunistically when
  present via `--shell auto`.

The chosen shell is **stdlib-only Python + the Edge WebView2 app-mode window**.
Edge is present on Windows 10/11 by default, provides a real webview with good
offline behavior, and lets the app feel native (own window title, isolated
profile directory per launch via `--user-data-dir`) without shipping a browser.

## Process lifecycle

1. `launcher.py` resolves app dir, data dir, config, and the web build.
2. `service_manager.start_service` launches `python_service/server.py` in a
   hidden window (`CREATE_NO_WINDOW`), logging to `logs/service.log`.
3. Start result is one of: `already_running`, `port_conflict`,
   `missing_service`, `no_python`, `started`, `exited` (crash on boot),
   `timeout`.
4. The launcher serves the web app and opens the shell.
5. On window close (or shutdown), `service_manager.stop_service` POSTs
   `/shutdown`, waits for the port to free, then force-ends via `taskkill` if
   needed, and finally reaps the child process.

## Data locations

Resolution order for the app data directory (see `desktop/paths.py`):

1. `PYTHONNEXUS_DATA_DIR` environment variable.
2. Portable layout: a `portable.flag` file next to the app → `<app>/data_root`.
3. `%APPDATA%\PythonNexus`.

Subdirectories: `data`, `projects`, `backups`, `logs`, `cache`, `config`.
`config.json` stores the service + web ports and the shell choice.

The frontend stores its own progress/settings in `localStorage` under
`pythonnexus:state:v1` (persisted by the webview profile), and logs under
`pythonnexus:logs:v1`. Backups written via Settings → "Back up to this
computer" land in the `backups/` directory through the service's `/backups`
endpoints (never directly by the web app).

## Schema and migrations

`src/context/progressReducer.js`:

* `initialState.schemaVersion = 1` (also `SCHEMA_VERSION` in `appInfo.js`).
* A restore merges saved state over defaults, re-stamps
  `schemaVersion`, and re-normalizes `profile`, `settings`, `projectProgress`,
  `projectReflections`, `projectTags`, `debug*`, `dailyDebug`,
  `completedQuizzes`.
* A `MIGRATIONS` map (version → transform) is applied in order on load, so
  future schema changes can upgrade saved states in place.

## Security model

* The service binds to `127.0.0.1` only.
* Execution is sandboxed by limits only (duration, output size, file size,
  memory) — it runs the learner's own code on their machine, like a REPL.
  Output is scrubbed for token/key-like patterns before being logged or shown.
* Backup filenames must match a safe regex (`^[A-Za-z0-9][A-Za-z0-9._\- ]*$`);
  reads/deletes resolve `realpath` and refuse anything outside `backups/`.
* CORS is restricted to the local origins the app and shell use.
* Nothing in the runtime leaves the machine: no telemetry, no remote
  dependencies, no external network calls in application code.

## Frontend delivery & performance

* All real features (curriculum, exercise checker, projects, academies,
  achievements, notes, portfolio) are client-side and offline.
* Pages are code-split with `React.lazy` + `Suspense`. The main `index` chunk is
  ~1.0 MB minified (~312 kB gzip); individual page chunks load on demand
  (Settings ~15 kB, Portfolio ~7 kB, etc.).
* A low-resource mode (`settings.lowResource`) sets `data-low-resource` on
  `<html>`; CSS kills extra animations/transitions. `prefers-reduced-motion`
  is honored.
* There is an in-app error boundary with retry and diagnostic export, plus a
  bounded, scrubbed log ring kept in `localStorage`.

## Test pyramid

| Layer                        | Tool                                   | Where                       |
| ---------------------------- | -------------------------------------- | --------------------------- |
| Frontend logic + SSR render  | `scripts/smoke.mjs` (Vite SSR, Node)   | 274 checks                  |
| Desktop shell + services     | `tests/release_test.py` (unittest)     | 9 checks, real subprocesses |
| Manual runtime verification  | `npm.cmd run build`, launcher `--smoke`| build + smoke output        |

The launcher exposes `--smoke` (headless: start service, verify health and
served index, stop cleanly, print `SMOKE_OK`) which the release script runs as
the final gate.