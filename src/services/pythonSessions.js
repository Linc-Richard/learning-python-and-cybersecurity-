// ============================================================
// Streaming Python run sessions (the workspace's Run/Stop engine).
//
// This is the interactive counterpart to pythonRunner's one-shot `run()`:
//
//   python.run(code)          -> one blocking request, all stdin up front
//   pythonSessions.start(...) -> a live process you can watch, feed and stop
//
// Why it exists: the coding workspace must support real `input()` prompts,
// a working Stop button during `while True:`, streaming output, and hard
// limits on runaway programs. All of that needs a process that stays alive
// between requests, which is what the sidecar's /session/* routes provide.
//
// Design guarantees:
//   * Nothing is faked. If the service is down the session reports
//     NOT_AVAILABLE with the exact steps to start it.
//   * Output is capped on BOTH sides (sidecar kills the process, the client
//     truncates what it keeps) so a runaway printer can never freeze the UI.
//   * Timeouts are enforced by the sidecar; the client has its own watchdog
//     so a wedged service still returns the UI to a usable state.
//   * Everything stays on 127.0.0.1. No remote execution, no cloud.
//
// Existing consumers (exerciseChecker, testRunner, projectRunner, the
// exercise workbench) keep using pythonRunner unchanged.
// ============================================================

import { python, serviceBaseUrl } from './pythonRunner'

/** Lifecycle states surfaced to the UI. Mirrors the sidecar's vocabulary. */
export const SESSION_STATE = {
  IDLE: 'idle',
  RUNNING: 'running',
  STOPPING: 'stopping',
  STOPPED: 'stopped',
  COMPLETED: 'completed',
  FAILED: 'failed',
  TIMEOUT: 'timeout',
  OUTPUT_LIMIT: 'output_limit',
  NOT_AVAILABLE: 'not_available',
  ERROR: 'error',
}

export const RUN_STATES = new Set([
  SESSION_STATE.RUNNING,
  SESSION_STATE.STOPPING,
])

/** True while the process is alive (a Stop is meaningful). */
export function isLive(state) {
  return state === SESSION_STATE.RUNNING || state === SESSION_STATE.STOPPING
}

/** True once the run has reached a final state. */
export function isFinished(state) {
  return !RUN_STATES.has(state) && state !== SESSION_STATE.IDLE
}

/** A short human label for the status pill / status bar. */
export function stateLabel(state) {
  switch (state) {
    case SESSION_STATE.RUNNING:
      return 'Running'
    case SESSION_STATE.STOPPING:
      return 'Stopping…'
    case SESSION_STATE.STOPPED:
      return 'Stopped'
    case SESSION_STATE.COMPLETED:
      return 'Completed'
    case SESSION_STATE.FAILED:
      return 'Failed'
    case SESSION_STATE.TIMEOUT:
      return 'Timed out'
    case SESSION_STATE.OUTPUT_LIMIT:
      return 'Output limit'
    case SESSION_STATE.NOT_AVAILABLE:
      return 'Not connected'
    case SESSION_STATE.ERROR:
      return 'Error'
    default:
      return 'Idle'
  }
}

/** Map a sidecar snapshot to a UI state. */
export function mapServerState(raw) {
  switch (raw) {
    case 'running':
      return SESSION_STATE.RUNNING
    case 'completed':
      return SESSION_STATE.COMPLETED
    case 'failed':
      return SESSION_STATE.FAILED
    case 'timeout':
      return SESSION_STATE.TIMEOUT
    case 'output_limit':
      return SESSION_STATE.OUTPUT_LIMIT
    case 'stopped':
      return SESSION_STATE.STOPPED
    default:
      return SESSION_STATE.RUNNING
  }
}

/**
 * Detect that the program is blocked on `input()`.
 *
 * With `python -u` an `input(prompt)` prompt is written to stdout IMMEDIATELY
 * and — unlike print() — without a trailing newline. So "the output ends in a
 * partial line and has stopped changing" is a reliable signal that Python is
 * waiting for the learner. Combined with a short settle window it avoids
 * offering the input box while the program is still computing.
 *
 * The panel always labels this as a prompt and keeps Stop one click away, so
 * the worst case is a slightly early input box — never a stuck program.
 */
export function detectInputPrompt({ state, stdout, stderr, stableMs = 280, elapsedMs = 0 }) {
  if (state !== SESSION_STATE.RUNNING) return null
  if (elapsedMs < stableMs) return null
  const combined = `${stdout || ''}${stderr || ''}`
  if (!combined) return null
  if (combined.endsWith('\n')) return null
  const lastNewline = combined.lastIndexOf('\n')
  return combined.slice(lastNewline + 1)
}

const TIMEOUT_MESSAGE =
  'Execution timed out.\n\n' +
  'Your program may contain an infinite loop or a process that took too long.\n' +
  'Press Stop if it is still running, then look for a loop that never finishes.'

const OUTPUT_LIMIT_MESSAGE =
  'Output limit reached.\n\n' +
  'Your program printed more than PythonNexus allows in one run.\n' +
  'Check for a loop that prints without stopping, or write to a file instead.'

const NOT_AVAILABLE_MESSAGE =
  'Python execution is not connected.\n' +
  'Start the service: python_service\\start_python_service.bat\n' +
  'or manually with:  cd python_service && python server.py\n' +
  'Then use Settings > Python execution > Check connection.'

const MAX_BUFFER_CHARS = 200_000

function clamp(text) {
  const value = String(text == null ? '' : text)
  if (value.length <= MAX_BUFFER_CHARS) return { text: value, truncated: false }
  return {
    text: value.slice(0, MAX_BUFFER_CHARS) + '\n... (output truncated in the app)',
    truncated: true,
  }
}

async function postJson(path, body, timeoutMs = 10_000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${serviceBaseUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
      signal: controller.signal,
    })
    const payload = await res.json().catch(() => ({}))
    if (!res.ok) {
      const message = payload.error || `service returned ${res.status}`
      const failure = new Error(message)
      failure.status = res.status
      failure.payload = payload
      throw failure
    }
    return payload
  } finally {
    clearTimeout(timer)
  }
}

/**
 * A single live Python run.
 *
 * @param {object} [options]
 * @param {number} [options.timeoutMs]      sidecar deadline for the run
 * @param {number} [options.pollIntervalMs] how often to ask for new output
 * @param {(snapshot: object) => void} [options.onUpdate] called when anything
 *        observable changed (output grew, state changed). Never called with
 *        identical data, so React re-renders stay cheap.
 */
export function createRunSession(options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 15000
  const pollIntervalMs = Number.isFinite(options.pollIntervalMs) ? options.pollIntervalMs : 120
  const onUpdate = typeof options.onUpdate === 'function' ? options.onUpdate : () => {}

  let sessionId = null
  let state = SESSION_STATE.IDLE
  let stdout = ''
  let stderr = ''
  let runtimeFiles = null
  let exitCode = null
  let executionMs = 0
  let outputTruncated = false
  let startedAt = 0
  let lastUpdateKey = ''
  let pollTimer = null
  let polling = false
  let disposed = false
  let stopRequested = false
  let watchdog = null

  function snapshot() {
    return {
      sessionId,
      state,
      stdout,
      stderr,
      runtimeFiles,
      exitCode,
      executionMs,
      outputTruncated,
      startedAt,
      live: isLive(state),
      finished: isFinished(state),
      elapsedMs: startedAt ? Date.now() - startedAt : 0,
    }
  }

  // How stale an update may get before we stop suppressing duplicates.
  //
  // The dedup key below cannot see time, but consumers need a moving clock: the
  // terminal waits ~280ms of silence before offering the input box for
  // input(), and `snapshot().elapsedMs` is what measures that. While a program
  // sits waiting for input the sidecar's payload is byte-identical on every
  // poll, so without this the elapsed time would freeze and the input box would
  // never appear. Five refreshes a second is invisible in the UI and cheap.
  const LIVE_REFRESH_MS = 200
  let lastEmitAt = 0

  function emit(force = false) {
    const current = snapshot()
    const key = `${current.state}|${current.stdout.length}|${current.stderr.length}|${current.exitCode}|${current.outputTruncated}`
    const stale = Date.now() - lastEmitAt > LIVE_REFRESH_MS
    if (!force && !stale && key === lastUpdateKey) return current
    lastUpdateKey = key
    lastEmitAt = Date.now()
    onUpdate(current)
    return current
  }

  function absorb(payload) {
    if (!payload) return
    state = mapServerState(payload.state)
    stdout = clamp(payload.stdout).text
    stderr = clamp(payload.stderr).text
    outputTruncated = Boolean(payload.outputTruncated)
    exitCode = payload.exitCode === undefined ? null : payload.exitCode
    executionMs = Number(payload.executionMs || 0)
    if (payload.runtimeFiles && typeof payload.runtimeFiles === 'object') {
      runtimeFiles = payload.runtimeFiles
    }
    // The service kills a runaway process without giving Python a chance to say
    // anything, so stderr arrives empty. The learner still needs to be told
    // what happened and what to do next (§12/§13).
    if (!stderr) {
      if (state === SESSION_STATE.TIMEOUT) stderr = TIMEOUT_MESSAGE
      else if (state === SESSION_STATE.OUTPUT_LIMIT) stderr = OUTPUT_LIMIT_MESSAGE
    }
  }

  function clearTimers() {
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
    if (watchdog) {
      clearTimeout(watchdog)
      watchdog = null
    }
    polling = false
  }

  function finish(finalState) {
    clearTimers()
    if (finalState) state = finalState
    return emit(true)
  }

  function connectivityFailure() {
    clearTimers()
    state = SESSION_STATE.NOT_AVAILABLE
    stdout = ''
    stderr = NOT_AVAILABLE_MESSAGE
    return emit(true)
  }

  async function pollOnce() {
    if (!sessionId || disposed || polling) return
    polling = true
    try {
      const payload = await postJson('/session/poll', { sessionId }, 8000)
      absorb(payload)
      emit()
      if (!isLive(state)) finish()
    } catch (err) {
      // A 404 means the sidecar already reaped the session; a network error
      // means it went away. Either way stop pretending it is running.
      if (err && err.status === 404) {
        state = SESSION_STATE.STOPPED
        clearTimers()
        emit(true)
        return
      }
      python._status = 'not_available'
      connectivityFailure()
    } finally {
      polling = false
    }
  }

  /**
   * Start a run.
   * @param {{ code?: string, files?: Array<{path:string,content:string}>, entry?: string }} request
   */
  async function start(request = {}) {
    if (disposed) throw new Error('This run session has been disposed.')
    if (isLive(state)) await stop()

    stdout = ''
    stderr = ''
    runtimeFiles = null
    exitCode = null
    executionMs = 0
    outputTruncated = false
    stopRequested = false
    lastUpdateKey = ''
    lastEmitAt = 0

    if (!(await python.available())) {
      const probed = await python.probe()
      if (probed !== 'ready') return connectivityFailure()
    }

    state = SESSION_STATE.RUNNING
    startedAt = Date.now()
    emit(true)

    try {
      const payload = await postJson(
        '/session/start',
        {
          code: request.code || '',
          files: Array.isArray(request.files) ? request.files : undefined,
          entry: request.entry || undefined,
          timeoutMs,
        },
        10_000,
      )
      sessionId = payload.sessionId
      absorb(payload)
      emit(true)
    } catch (err) {
      state = SESSION_STATE.ERROR
      stderr = `Could not start the program.\n${(err && err.message) || err}`
      return finish()
    }

    if (!isLive(state)) return finish()

    pollTimer = setInterval(pollOnce, pollIntervalMs)
    // Client-side watchdog: if the sidecar stops answering, do not leave the
    // UI stuck on "Running" forever.
    watchdog = setTimeout(() => {
      if (isLive(state)) {
        state = SESSION_STATE.TIMEOUT
        stderr = stderr || TIMEOUT_MESSAGE
        finish()
      }
    }, timeoutMs + 8000)

    pollOnce()
    return emit()
  }

  /** Answer an `input()` prompt with one line (or several). */
  async function sendInput(text) {
    if (!sessionId || !isLive(state)) return false
    try {
      const payload = await postJson('/session/input', { sessionId, text }, 8000)
      absorb(payload)
      emit()
      if (!isLive(state)) finish()
      return true
    } catch (err) {
      if (err && err.payload) {
        absorb(err.payload)
        emit(true)
      }
      return false
    }
  }

  /** Immediately terminate the running process. */
  async function stop() {
    if (!sessionId || !isLive(state)) return snapshot()
    stopRequested = true
    state = SESSION_STATE.STOPPING
    emit(true)
    try {
      const payload = await postJson('/session/stop', { sessionId }, 8000)
      absorb(payload)
      emit(true)
      return finish()
    } catch {
      clearTimers()
      state = SESSION_STATE.STOPPED
      return finish()
    }
  }

  /** Stop and release the sandbox, then re-check the service. */
  async function restart() {
    await stop()
    if (sessionId) {
      try {
        await postJson('/session/close', { sessionId }, 5000)
      } catch {
        /* already gone — fine */
      }
    }
    sessionId = null
    state = SESSION_STATE.IDLE
    stdout = ''
    stderr = ''
    runtimeFiles = null
    exitCode = null
    executionMs = 0
    outputTruncated = false
    startedAt = 0
    lastUpdateKey = ''
    clearTimers()
    emit(true)
    await python.probe()
    return snapshot()
  }

  /** Release everything. Safe to call twice. */
  async function dispose() {
    disposed = true
    clearTimers()
    if (sessionId) {
      try {
        await postJson('/session/close', { sessionId }, 4000)
      } catch {
        /* nothing left to clean up */
      }
      sessionId = null
    }
  }

  return {
    start,
    sendInput,
    stop,
    restart,
    dispose,
    snapshot,
    get state() {
      return state
    },
    get sessionId() {
      return sessionId
    },
    get stopRequested() {
      return stopRequested
    },
    get runtimeFiles() {
      return runtimeFiles
    },
  }
}

export default { createRunSession, SESSION_STATE, stateLabel, isLive, isFinished, detectInputPrompt }
