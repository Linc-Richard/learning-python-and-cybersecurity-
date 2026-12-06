# PythonNexus troubleshooting

Common issues for the desktop app and how to diagnose them.

## First: get a diagnosis

Run the environment check from the app folder:

```powershell
python desktop\check_environment.py
```

It checks: Python interpreter, the execution service script, service health
(off is OK on first launch), the web app build, the data directory, and the
window shell. Output ends with **READY** (exit 0) or **NEEDS ATTENTION**
(exit 1) and explains what is failing.

## App won't start

1. Run the environment check (above).
2. If the web build is missing, install a release or run `npm.cmd run build`
   in a dev checkout so `web/` or `dist/` exists with `index.html`.
3. Launch the hidden service manually to see its errors:
   ```powershell
   python python_service\server.py --port 8765
   ```
   Watch the console or `logs\service.log` in the app data directory.

## Window opens but shows an error page / nothing

* The launcher serves the app on `127.0.0.1:8766`. If that port is taken by
  another program, the launcher picks an alternate port — check the launcher
  output. You can also fix ports in `config.json` in the app data directory.
* If the edge shell fails, try the fallback:
  ```powershell
  python desktop\launcher.py --shell auto
  ```

## Python exercises show the static checker or fail

* **Settings → Python execution** shows the service status and lets you run a
  sample. If the service is not reachable, everything is offline.
* If Python is not installed or not on `PATH`, the app falls back to static
  pattern matching — the app still works, but only exact-match exercises pass.
* A sandbox timeout or oversized output is reported as such in the error panel.

## Ports 8765 / 8766 are busy

Check what holds them:

```powershell
netstat -ano | findstr "8765 8766"
```

Either stop that program, or set different ports in `config.json` (service port
`port`, web port `webPort`) in the app data directory, then relaunch.

## The service stays running after the app closes

Normally the launcher asks `/shutdown` and force-stops after a timeout. If you
still see `python_service\server.py` processes, end them:

```powershell
taskkill /F /IM python.exe   # careful: kills ALL Python
```

or only the service process you see in Task Manager. Report it if this happens
reproducibly.

## Backups

* **"Back up to this computer" is unavailable** — the execution service is not
  running/healthy. Start the desktop app (not just the static page) and check
  Settings → Python execution.
* Restored state looks wrong after import — the app normalizes saved state and
  upgrades old schema versions, so some fields may be re-created. Export a
  fresh backup after restoring to lock in the normalized shape.

## Data does not appear where you expect

App data location resolution: `PYTHONNEXUS_DATA_DIR` env variable, then
portable (`portable.flag` + `data_root` folder), then `%APPDATA%\PythonNexus`.
A portable install and an installed install keep separate data (the isolated
window profile also holds its own `localStorage`).

## Missing or wrong assets in the window

The desktop window uses an isolated profile
(`user-data-dir` under the app data `cache\edge-app`). If the UI looks stale
after an update, clear that cache folder with the app closed.

## Still stuck?

1. Settings → Diagnostics → "Export diagnostics" (version, schema, Python env,
   data dir, logs — secrets scrubbed).
2. Attach that file and `logs\service.log` when reporting the issue.