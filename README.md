# PythonNexus

An **offline-first** Python learning app. Follow a structured **16-stage
course** (38 modules, 113 lessons, 311 graded exercises, 38 module quizzes)
reinforced by the classic 9-level track, mini-projects, a debugging lab and —
when you want — run **real Python code locally** with your own interpreter.
No account, no cloud database, no required internet connection after install.

**1.0.0 ships a desktop edition** (Python stdlib shell + Edge WebView2 window)
with first-run onboarding, a Portfolio page, roadmap mastery, one-click
backup-to-this-computer, settings for profile/appearance/Python/diagnostics,
keyboard shortcuts, error-boundary recovery, and a headless smoke gate. See
`docs/` — especially `USER-GUIDE.md`, `ARCHITECTURE.md`, `TROUBLESHOOTING.md`,
`SECURITY.md` and `CHANGELOG.md`.

## What PythonNexus does

- **Structured course**: 16 stages · 38 modules · 113 lessons · 311 graded
  exercises · 38 quizzes — sequenced with prerequisites, per-module mastery,
  and career-path electives (Web & Data, AI & Security, Automation) that
  unlock at 60% of the core path.
- **Legacy tracks**: the 9-level curriculum (30 lessons, `print()` through
  decorators and the standard library), plus academy tracks — Cybersecurity,
  Web Development and Data Analysis — and a debugging lab with an offline
  error library.
- **Practice**: 400+ exercises across every format (multiple-choice,
  predict-the-output, fill-in, fix-the-bug, write-code), graded instantly.
- **Projects**: 40+ real programs with milestones, tests, XP and the full
  workspace (editor, runner, ZIP download).
- **Progress**: XP, levels, streaks, 49 achievements, activity log, notes
  (searchable), bookmarks, and JSON backup/restore — all stored locally in
  your browser.
- **Real Python execution**: code runs on *your* Python interpreter through a
  tiny local service. Exercises with a declared expected output are graded by
  what your program *prints*, not by text matching. If the service is off,
  exercises still work via a built-in static fallback.
- **Offline**: once installed, the app needs no internet for lessons,
  exercises, projects, progress, or local execution.

## Requirements

- **Node.js 18+** and **npm** (to build/serve the React app).
- **Python 3.8+** (optional — only needed for real code execution).

> PythonNexus execution is a **perfectly honest** design: the browser cannot
> run native Python and never pretends to. All execution goes through a real
> Python process on your computer. If Python is missing you still get a
> complete learning experience; you just cannot *run* code.

## Installing Python (recommended)

1. Download from <https://www.python.org/downloads/>.
2. Run the installer and **tick "Add python.exe to PATH"**.
3. Verify in a terminal: `python --version` → `Python 3.x.y`.

## Install and run the app

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>).

## Start the Python execution service

Windows (recommended) — double-click:

```
python_service\start_python_service.bat
```

Or from a terminal:

```bash
cd python_service
python server.py
```

You should see:

```
PythonNexus execution service ready on http://127.0.0.1:8765
Python: 3.x.y   (Ctrl+C to stop)
```

Keep that window open. Everything still works without it — only real code
execution / output-based grading pauses. Check the connection any time in the
app: **Settings → Python execution → Check connection**.

## Try your first Python program

1. Open the app.
2. Go to **Course → Stage 1** (structured path) or **Learn → Level 1 → Your First Programs**.
3. Type `print("Hello, Python!")` in the editor.
4. Press **▶ Run Python** (or **Ctrl+Enter**) and watch the console below.
5. Press **Submit answer** when you are happy.

Pro tip: exercises that use `input()` accept input in the small **"Program
input (input())"** panel under the editor.

## How Python code is executed

```
React frontend (your browser)
   │  HTTP POST /run  (JSON)   127.0.0.1:8765
   ▼
python_service/server.py   (Python standard library only)
   │  subprocess + timeout
   ▼
Python interpreter on your computer
   │  stdout / stderr / exit code / time
   ▼
Console in the React UI
```

- The service binds to **127.0.0.1 only** — never exposed to the network.
- Code runs in a fresh temp directory with a **5 s timeout** (configurable)
  and **output capped** at ~200 KB.
- **This is not a sandbox.** The service runs code with your user's
  permissions. Only run code you understand or trust, and only start the
  service on a machine you control.

See `python_service/README.md` for full service documentation (endpoints,
troubleshooting, configuration).

## Project layout

```
src/                    React app (UI only)
  pages/                Dashboard, Course, Learn, Practice, Projects,
                        Debugging, Cybersecurity, WebAcademy, DataAcademy,
                        Environments, Progress, Achievements, Notes, Settings
  components/           Layout, Sidebar, Topbar, CodeEditor, OutputPanel,
                        ExerciseCard (the workbench), academy/ (tracks) …
  context/              AppContext + progressReducer (XP, streaks, storage)
  services/
    pythonRunner.js     talks to the local Python service (probe/run)
    exerciseChecker.js  grades answers (execution-first, static fallback)
    errorExplanations.js beginner-friendly common-error messages
    achievements.js     achievement definitions (49)
    storage.js          localStorage persistence + backup/restore
  data/levels/          legacy 9-level curriculum (one file per level)
  data/course/          the 16-stage structured course (stages, modules, quizzes)
  data/web/ data/dataacad/ data/cyber/   academy tracks
  data/projects/        project catalogue (per tier/track)
python_service/         local Python execution service
  server.py             the HTTP server (stdlib only)
  start_python_service.bat  Windows launcher
  README.md             service documentation
desktop/                desktop shell (stdlib only)
  launcher.py           window host + --smoke gate
  service_manager.py    start/stop the execution service
  paths.py              data-dir + config resolution
  win_utils.py          Edge app-mode window, shortcuts
  check_environment.py  readiness checker
scripts/release.mjs     release pipeline (test → build → assemble)
tests/release_test.py   desktop/service integration tests
docs/                   architecture, guides, security, troubleshooting
```

## Architecture rules

Responsibilities stay separated:

| Concern          | Where                          |
| ---------------- | ------------------------------ |
| UI & learning UX | `src/components`, `src/pages`  |
| Python execution | `src/services/pythonRunner.js` + `python_service/server.py` |
| Exercise grading | `src/services/exerciseChecker.js` |
| Progress/XP      | `src/context/progressReducer.js` |
| Legacy curriculum | `src/data/levels/*`            |
| Structured course | `src/data/course/*`            |

Nothing in the frontend executes Python directly, and no learner code is ever
sent outside the machine.

## Scripts

| Command                  | What it does                            |
| ------------------------ | --------------------------------------- |
| `npm run dev`            | Start the Vite dev server               |
| `npm run build`          | Production build to `dist/`             |
| `npm run preview`        | Preview the production build            |
| `npm test`               | Frontend smoke suite (274 checks)       |
| `npm run test:release`   | Desktop/service integration tests (9)   |
| `python desktop/launcher.py --smoke` | Headless desktop gate (SMOKE_OK) |

## Troubleshooting

- **App says "Python execution service is not running."** — Start it as
  described above, then press **Retry** in the console, or use **Settings →
  Check connection**.
- **Backup/restore** — Settings → Local data → *Download backup* saves your
  whole progress as JSON; *Restore backup* loads it back (on any machine/browser).
- **Port already in use** — another service instance is running. Stop it, or
  run `python server.py --port 9000` and change `EXECUTION_CONFIG.port` in
  `src/services/pythonRunner.js`.
- **`input()` program hangs / times out** — every `input()` call needs a line
  in the *Program input* panel before you run.
- **Python was not found** — install Python and tick *"Add python.exe to
  PATH"*, or use the `py -3` launcher fallback that the batch file tries.
- **Progress disappeared** — progress lives in your browser's local storage
  (`localStorage`, key `pythonnexus:state:v1`). Clearing browser data wipes
  it; a fresh browser profile has a fresh start.

## Offline behavior

- Lessons, exercises, projects, achievements, progress and notes: **fully
  offline**.
- Real code execution: **fully offline** (your own interpreter).
- No cloud execution. No analytics. No learner code leaves your machine.
- If the Python service is stopped, code exercises fall back to static
  checking so learning never halts.

## Security warning

The execution service **is not a security sandbox**. It runs whatever code it
receives with the permissions of your user account. Bind it to loopback (the
default) and never expose it to the network. PythonNexus ships with the
service configured for `127.0.0.1` only and always shows the warning *"Python
code runs locally on your computer. Only run code you understand or trust."*