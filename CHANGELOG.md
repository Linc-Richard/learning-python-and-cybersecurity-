# Changelog

## 1.0.0 — 2026-09-28 — Desktop release

**New features**
- First-run onboarding (welcome, how learning works, name + starting point,
  theme + Python test, data locations).
- Portfolio page: aggregates level, XP, streak, roadmap mastery, completed
  projects and achievements; export as Markdown or JSON. Does not claim
  certifications.
- Learning-path roadmap in Course with per-stage progress and "You are here".
- Daily-goal card on the Dashboard (based on `activityLog`).
- Settings: Appearance (theme + low-resource mode), Profile, Keyboard,
  Python execution, Local data (download/restore/backup-to-this-computer),
  Diagnostics (version, schema, Python env, data dir, logs, export), About.
- Keyboard shortcuts: `Ctrl+K` search, `Ctrl+B` sidebar, `?` shortcut help.

**Architecture**
- Python stdlib desktop shell: `launcher.py`, `service_manager.py`,
  `paths.py`, `win_utils.py`, `check_environment.py`.
- Execution service (`python_service/server.py`): `/health`, `/run`, `/env`,
  `/shutdown`, `/backups` (create/list/read/delete with name-validation and
  traversal protection), capped + scrubbed `service.log`.
- Shell: Edge WebView2 app-mode window by default; optional pywebview; headless
  `--smoke` gate. Tauri/Electron explicitly rejected (see ARCHITECTURE.md).

**Quality**
- State schema version 1 + migration runner; restore normalization for
  profile, settings, project and debug structures.
- App-level error boundary with retry and diagnostics export; bounded,
  secret-scrubbed local log ring.
- Code-split pages via `React.lazy` (index chunk ~1.0 MB → per-page chunks).
- Low-resource mode + `prefers-reduced-motion` + `:focus-visible` and
  responsive tweaks.
- Smoke suite grown to 274 checks; new `tests/release_test.py` (9 checks)
  exercises the real service lifecycle and backup guards.

**Known limitations**
- Dedicated Git course content is planned, not shipped; Git appears in the
  roadmap as "Planned".
- The Final Capstone milestone exists in the roadmap; no new course section was
  added for it (out of scope per release constraints).
- On machines without Python installed, code exercises fall back to static
  pattern matching.