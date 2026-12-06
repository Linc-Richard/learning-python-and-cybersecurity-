// ============================================================
// Python execution abstraction (interface).
//
// IMPORTANT: The browser cannot safely execute native Python, and this app
// does NOT pretend otherwise. Python runs on the user's machine in a small
// local sidecar (python_server.py). The browser talks to it over a loopback
// HTTP endpoint.
//
// This module is the ONLY place the UI talks about running Python. Every
// feature that needs execution goes through the `run` function below.
//
// Behaviour when the sidecar is not running:
//   - status() reports NOT_AVAILABLE
//   - run() returns a normalized result explaining execution is off
//   - exercise checking falls back to static checks (see checking.js)
//
// To enable real execution:
//   1. Install Python 3 on your machine.
//   2. Start the sidecar:  python python_server.py
//   3. In the app go to Settings > Python execution > "Check connection".
// ============================================================

export const EXECUTION_STATUS = {
  NOT_AVAILABLE: 'not_available',
  CONNECTING: 'connecting',
  READY: 'ready',
}

// Where the local sidecar is expected to listen. Loopback only.
export const EXECUTION_CONFIG = {
  host: '127.0.0.1',
  port: 8765,
  endpoint: '/run',
  protocol: 'http',
}

export function executionEndpointUrl() {
  const { protocol, host, port, endpoint } = EXECUTION_CONFIG
  return `${protocol}://${host}:${port}${endpoint}`
}

export function healthEndpointUrl() {
  const { protocol, host, port } = EXECUTION_CONFIG
  return `${protocol}://${host}:${port}/health`
}

export function serviceBaseUrl() {
  const { protocol, host, port } = EXECUTION_CONFIG
  return `${protocol}://${host}:${port}`
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 1500) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const python = {
  _status: EXECUTION_STATUS.NOT_AVAILABLE,
  _pythonVersion: null,

  get status() {
    return this._status
  },

  get pythonVersion() {
    return this._pythonVersion
  },

  async available() {
    return this._status === EXECUTION_STATUS.READY
  },

  /** Fetch detailed environment info from the service, if reachable. */
  async env() {
    try {
      const res = await fetchWithTimeout(`${serviceBaseUrl()}/env`, { method: 'GET' }, 2000)
      if (!res.ok) return null
      const body = await res.json()
      return body && body.ok === false ? null : body
    } catch {
      return null
    }
  },

  /**
   * Ask the sidecar if it is alive. Updates internal status and returns
   * the new status. Safe to call repeatedly.
   */
  async probe() {
    this._status = EXECUTION_STATUS.CONNECTING
    try {
      const res = await fetchWithTimeout(healthEndpointUrl(), { method: 'GET' }, 1500)
      if (!res.ok) throw new Error(`health returned ${res.status}`)
      const body = await res.json()
      this._status =
        body && body.status === 'ready' ? EXECUTION_STATUS.READY : EXECUTION_STATUS.NOT_AVAILABLE
      this._pythonVersion = body && body.python ? body.python : null
    } catch {
      this._status = EXECUTION_STATUS.NOT_AVAILABLE
      this._pythonVersion = null
    }
    return this._status
  },

  /**
   * Execute Python code on the local sidecar and return a normalized
   * result: { ok, status, stdout, stderr, exitCode, executionMs }.
   */
  async run(code, { stdin = '', timeoutMs = 5000 } = {}) {
    return this._execute({ code, stdin, timeoutMs }, timeoutMs + 1500)
  },

  /**
   * Run a multi-file project: files are written into a fresh sandboxed temp
   * dir on the sidecar and `entry` is executed there.
   * @param {Array<{path:string, content:string}>} files
   * @param {{ entry?: string, stdin?: string, timeoutMs?: number }} [options]
   */
  async runFiles(files, { entry = 'main.py', stdin = '', timeoutMs = 5000 } = {}) {
    return this._execute({ files, entry, stdin, timeoutMs }, timeoutMs + 1500)
  },

  /**
   * Run a multi-file project in several sequential steps inside the SAME temp
   * dir, so a program can save state in step 1 and load it in step 2 (used to
   * auto-test file persistence). Returns the normalized single result plus a
   * `steps` array with one result per step.
   * @param {Array<{path:string, content:string}>} files
   * @param {string} entry
   * @param {Array<Array<string>>} steps list of stdin input lists
   */
  async runFilesSteps(files, entry, steps, { timeoutMs = 5000 } = {}) {
    return this._execute({ files, entry, steps, timeoutMs }, timeoutMs + 1500)
  },

  async _execute(payload, overallTimeoutMs) {
    if (this._status !== EXECUTION_STATUS.READY) {
      return {
        ok: false,
        status: this._status,
        stdout: '',
        stderr:
          `Python execution is not connected.\n` +
          `Start the service: python_service\\start_python_service.bat\n` +
          `or manually with:  cd python_service && python server.py\n` +
          `Then use Settings > Python execution > Check connection.`,
        exitCode: null,
        executionMs: 0,
        outputTruncated: false,
        steps: null,
      }
    }

    try {
      const res = await fetchWithTimeout(
        executionEndpointUrl(),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        overallTimeoutMs,
      )
      const body = await res.json()
      return {
        ok: body.ok === true,
        status: this._status,
        stdout: String(body.stdout || ''),
        stderr: String(body.stderr || ''),
        exitCode: body.exitCode === undefined || body.exitCode === null ? null : Number(body.exitCode),
        executionMs: Number(body.executionMs || 0),
        outputTruncated: body.outputTruncated === true,
        steps: Array.isArray(body.steps)
          ? body.steps.map((s) => ({
              ok: s.ok === true,
              stdout: String(s.stdout || ''),
              stderr: String(s.stderr || ''),
              exitCode: s.exitCode === undefined || s.exitCode === null ? null : Number(s.exitCode),
              executionMs: Number(s.executionMs || 0),
              outputTruncated: s.outputTruncated === true,
            }))
          : null,
      }
    } catch {
      // The sidecar went away mid-request. Re-probe so the UI drops back
      // to the honest "not connected" state.
      this._status = EXECUTION_STATUS.NOT_AVAILABLE
      return {
        ok: false,
        status: this._status,
        stdout: '',
        stderr:
          `Could not reach the Python execution service.\n` +
          `It may have stopped. Restart python_service\\start_python_service.bat\n` +
          `and re-check the connection in Settings.`,
        exitCode: null,
        executionMs: 0,
        outputTruncated: false,
        steps: null,
      }
    }
  },
}