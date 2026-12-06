# PythonNexus developer guide

Setup, build, tests, release, and contribution notes for PythonNexus 1.0.0.

## Repository layout

```
├─ src/                     React frontend (the product's features)
│  ├─ components/           Sidebar, Topbar, FirstRun, ErrorBoundary, ...
│  ├─ context/              AppContext, progressReducer (state + schema)
│  ├─ data/                 curriculum, projects, debugging, academies
│  ├─ pages/                one page per area (includes Portfolio, Settings)
│  ├─ services/             checker, pythonRunner, logger, backupBridge, ...
│  ├─ styles/global.css     global styles (incl. low-resource + first-run)
├─ desktop/                 Python stdlib desktop shell
│  ├─ launcher.py           smoke entry point + window host
│  ├─ service_manager.py    start/stop the execution service
│  ├─ paths.py              data dir / config resolution
│  ├─ win_utils.py          edge app-mode shell, shortcuts, pythonw
│  └─ check_environment.py  environment readiness checker
├─ python_service/server.py execution service (health/run/env/shutdown/backups)
├─ scripts/smoke.mjs        274 frontend checks (Vite SSR)
├─ scripts/release.mjs      release pipeline (test → build → assemble)
├─ tests/release_test.py    9 desktop/service integration checks (unittest)
└─ docs/                    ARCHITECTURE, USER-GUIDE, DEVELOPER-GUIDE,
                            TROUBLESHOOTING, SECURITY
```

## Prerequisites

* Node.js 18+ (this project uses Node 24) and npm.
* Python 3.9+ on `PATH` for the execution service and desktop shell.
* No other npm or Python packages are required to build or run.

## Common commands

```powershell
npm.cmd install          # install the one-time lockfile deps
npm.cmd run build        # production build into dist/
npm.cmd test             # node scripts/smoke.mjs (274 checks)
npm.cmd run test:release # python tests/release_test.py (9 checks)
```

Smoke tests boot a Vite server in middleware mode, import modules directly, and
render pages with React SSR — no browser, no network, fast.

## Desktop shell

Run the full desktop experience from source:

```powershell
python desktop/launcher.py --shell edge
python desktop/launcher.py --smoke          # headless health + serve check
python desktop/check_environment.py         # readiness matrix, exit code 0/1
```

The launcher serves `dist/` when an installed `web/` folder is absent, so you
can iterate without assembling a release. The execution service can be started
manually for debugging:

```powershell
python python_service/server.py --port 8765
```

State and log locations follow `desktop/paths.py` (env override, portable,
then `%APPDATA%\PythonNexus`). When developing, set `PYTHONNEXUS_DATA_DIR` to a
scratch folder so tests and manual runs never touch your real data.

## Tests & release gate

```powershell
npm.cmd test                    # frontend logic + SSR
npm.cmd run test:release        # real service lifecycle + backups + launcher smoke
npm.cmd run build               # produces dist/
python desktop/launcher.py --smoke   # end-to-end headless gate
```

The release pipeline (`scripts/release.mjs`) runs all of the above, then
assembles `release/PythonNexus/` (portable layout) and writes
`release/manifest.json` with hashes and sizes of every artifact.

## Contributor notes

* **String safety:** in the frontend sources, avoid a literal ASCII apostrophe
  inside single-quoted strings (it breaks generated code tests). Use escaped
  or template literals.
* **No feature removal:** existing features are considered shipped. Changes
  should add polish, fixes, or packaging — not delete functionality.
* **Offline-first:** runtime application code must not require network access.
* **Schema changes:** add a transform to `MIGRATIONS` in `progressReducer.js`
  and bump `SCHEMA_VERSION` in `src/services/appInfo.js`.
* Keep the hardware floor in mind (8 GB RAM, low-resource mode): prefer lazy
  loading and avoid heavy client bundles.
* Never commit secrets; the logger scrubs tokens but that is not a substitute
  for not logging them.