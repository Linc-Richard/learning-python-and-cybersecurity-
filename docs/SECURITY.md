# PythonNexus security notes

Scope: the 1.0.0 desktop release. Threat model: an untrusted local user or a
malicious web page acquiring the ability to talk to localhost in this app's
context. Motivation: PythonNexus runs the learner's Python code and keeps
personal progress data on the machine, so the blast radius of local bugs is
contained by the following design decisions.

## Boundary: everything listens on 127.0.0.1 only

The execution service (port 8765) and the web server (port 8766) bind to
`127.0.0.1`. There is no remote, LAN, or IPv6 exposure, and no inbound ports
are opened to other interfaces.

## Code execution

* Learner code runs with **resource limits** (time, output size, file size,
  memory) — it is the learner's own machine/account, like a local REPL, so the
  limits are about keeping the app responsive, not about full isolation.
* Output and logs are **scrubbed** for token/key/password-like patterns
  (`key=value`, `token=...`, `api_key=...`, etc.) before storage or display.
* Diagnostics export the same scrubbed data.

## API safety

* **CORS** is allow-listed to the local origins used by the app and shell, not
  `*`.
* **Backup files**: names must match `^[A-Za-z0-9][A-Za-z0-9._\- ]*$`.
  Path traversal is blocked: read/delete resolve `realpath` and reject any
  resolved path outside the `backups/` directory. Sizes are capped
  (12 MB per backup) to avoid disk exhaustion.
* **Shutdown** is a no-side-effect POST that triggers graceful `serve_forever`
  teardown; runtime logs every request.

## Frontend hardening

* No secrets are embedded in the bundle. Any credential-like value typed by a
  user is only kept in the user's own local state.
* The app runtime makes **no external network calls**; there is no telemetry,
  analytics, or CDN dependency at runtime.
* An app-level error boundary contains crashes; error/policy failures export
  only scrubbed diagnostics.

## Data on disk

* Progress/settings live in the webview's isolated profile under the app cache
  directory keyed `pythonnexus:state:v1`. Backups and logs live in the app data
  directory. Both folders are per-user and not world-writable in a normal
  installation.
* The Portable build stores everything under its own folder; treat it as
  private data and keep it on trusted media.
* Deleting the app data folder removes persistent data — that is the supported
  "factory reset".

## Reporting

Found a security-relevant issue? Report it through the project's issue tracker
with the details from Settings → Diagnostics. Do not include secrets; the
diagnostics export already scrubs them.