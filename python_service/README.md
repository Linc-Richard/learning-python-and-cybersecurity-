# PythonNexus — Local Python Execution Service

This folder contains the small **local Python execution service** that powers
"Run Python" inside PythonNexus.

PythonNexus (a React app in the browser) cannot execute native Python by
itself. Instead it talks to this service over the loopback network. The
service receives learner code, runs it with the **real Python interpreter
installed on this computer**, and returns stdout, stderr, the exit code and
how long execution took.

```
React frontend
     │   HTTP (JSON), 127.0.0.1:8765
     ▼
python_service/server.py
     │   subprocess
     ▼
Python interpreter on your computer
     │   stdout / stderr / exit code
     ▼
React code console
```

## Requirements

- Python 3.8+ installed locally.
- No third-party packages. Everything in `server.py` uses Python's standard
  library (see `requirements.txt`).

## Start the service

**Windows (recommended):** double-click

```
start_python_service.bat
```

or from a terminal:

```
cd python_service
python server.py
```

The start script checks that Python exists first and shows a friendly error
if it does not (it also falls back to the `py` launcher).

After starting you should see:

```
PythonNexus execution service ready on http://127.0.0.1:8765
Python: 3.x.y   (Ctrl+C to stop)
```

Keep that window open while using PythonNexus. Stop the service with
`Ctrl+C`.

## How to check it works

The service has two endpoints:

| Method | Path      | Purpose |
| ------ | --------- | ------- |
| GET    | `/health` | Returns `{"status":"ready","python":"3.x.y"}` |
| POST   | `/run`    | Runs code and returns the result |

Quick test with a browser — open <http://127.0.0.1:8765/health>.

Or from PowerShell, send a program:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8765/run `
  -ContentType 'application/json' `
  -Body '{"code":"print(1 + 1)"}'
```

Expected:

```
ok         : True
stdout     : 2
stderr     :
exitCode   : 0
executionMs: ...
```

In the app itself: go to **Settings → Python execution → Check connection**,
then use the sample run.

## Request format

```json
POST /run
{
  "code": "name = input('Name: ')\nprint('Hi', name)",
  "stdin": "Ada",
  "timeoutMs": 5000
}
```

- `code` (string, required) — the Python source to execute.
- `stdin` (string, optional) — text to feed to `input()` calls. Each line is
  one `input()` answer.
- `timeoutMs` (number, optional) — maximum runtime. Default `5000`.

## Response

```json
{
  "ok": true,
  "stdout": "Hi Ada\n",
  "stderr": "",
  "exitCode": 0,
  "executionMs": 12,
  "error": null
}
```

- `ok` — `true` when the process exited with code 0.
- `stdout` / `stderr` — capped to ~200 KB each to protect the UI.
- `exitCode` — the interpreter's exit code (`null` if it timed out).
- `executionMs` — elapsed time in milliseconds.
- Timeouts return `"ok": false` with `"Execution timed out after Ns."` in
  `stderr`.

## Troubleshooting

- **"Python was not found" in the app** — the service is not running. Start
  it as described above.
- **Port already in use** — another instance is running (maybe from an old
  window). Stop the other one, or run `python server.py --port 9000` and
  change the port in `src/services/pythonRunner.js`
  (`EXECUTION_CONFIG.port`).
- **"Python was not found" from the service itself** — Python is not
  installed or not on PATH. Install Python 3 and tick *"Add python.exe to
  PATH"* during setup.

## Configuration

All settings (host, port, protocol, endpoint path) live in
`src/services/pythonRunner.js` → `EXECUTION_CONFIG`.

## Security warning

- The service **listens on 127.0.0.1 only**. It is never exposed to the
  network and is safe to run on your own machine.
- It is **not a sandbox**. It runs whatever code it receives with the same
  permissions as your own user account. Only start it on a computer you
  control, and only run code you understand or trust.
- PythonNexus never sends your code anywhere else — execution is 100%
  local.