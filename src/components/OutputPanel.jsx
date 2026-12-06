import { useState } from 'react'
import { executionEndpointUrl, EXECUTION_STATUS } from '../services/pythonRunner'
import { explainPythonError, isTimeout } from '../services/errorExplanations'

/**
 * Console for one execution result.
 *
 * Phases: idle → running → done (success | error | timeout | not-connected).
 * Connection problems get a friendly explanation with exact start steps, the
 * localhost address, a retry button, and technical details in a <details>.
 */
export default function OutputPanel({ result, running, onClear, onRetry, onOpenSettings }) {
  const [copied, setCopied] = useState(false)

  const notConnected =
    result && (result.status === EXECUTION_STATUS.NOT_AVAILABLE || /could not reach|not connected/i.test(result.stderr || ''))
  const timedOut = result && isTimeout(result.stderr)
  const succeeded = result && result.ok && !notConnected

  const phase = running ? 'running' : result ? (notConnected ? 'not-connected' : timedOut ? 'timeout' : succeeded ? 'success' : 'error') : 'idle'

  const handleCopy = () => {
    if (!result) return
    navigator.clipboard
      .writeText(`${result.stdout || ''}${result.stderr ? '\n' + result.stderr : ''}`)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {})
  }

  return (
    <div className={`console console--${phase}`}>
      <div className="console-head">
        <span className="console-title">Output</span>
        <div className="console-status">
          <span className="console-status-label">
            {phase === 'running' && 'Running…'}
            {phase === 'idle' && 'Idle'}
            {phase === 'success' && 'Execution completed'}
            {phase === 'error' && 'Execution failed'}
            {phase === 'timeout' && 'Timed out'}
            {phase === 'not-connected' && 'Not connected'}
          </span>
          {result && !running && phase !== 'idle' && (
            <span className="console-meta mono">
              {result.executionMs}ms
              {result.exitCode !== null && result.exitCode !== undefined && ` · exit ${result.exitCode}`}
            </span>
          )}
        </div>
        <div className="console-actions">
          {phase === 'success' && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleCopy}>
              {copied ? 'Copied' : 'Copy output'}
            </button>
          )}
          {result && !running && phase !== 'not-connected' && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="console-body">
        {phase === 'idle' && <p className="console-placeholder">Run your code to see output here.</p>}

        {phase === 'running' && (
          <p className="console-placeholder">
            Running Python…
            <span className="console-loader" aria-hidden="true" />
          </p>
        )}

        {phase === 'not-connected' && (
          <ConnectionHelp onRetry={onRetry} onOpenSettings={onOpenSettings} stderr={result.stderr} />
        )}

        {phase === 'timeout' && (
          <div className="console-error">
            <div className="console-error-title">The program took too long.</div>
            <p className="muted">
              Execution is stopped after 5 seconds by default. A common cause is an input() call with no input
              provided, or a loop that never ends. Add input for every input() call, or fix the loop.
            </p>
            {result.stderr && <pre className="console-pre">{result.stderr}</pre>}
          </div>
        )}

        {phase === 'error' && (
          <div className="console-error">
            <div className="console-error-title">The program raised an error</div>
            {explainPythonError(result.stderr) && (
              <p className="console-explain">
                <strong>{explainPythonError(result.stderr).title}:</strong> {explainPythonError(result.stderr).text}
              </p>
            )}
            <pre className="console-pre">{result.stderr}</pre>
            <p className="muted">This is the original Python error — it is shown so you learn to read them.</p>
          </div>
        )}

        {phase === 'success' && (
          <div className="console-out">
            <pre className="console-pre">{result.stdout || '— no output —'}</pre>
            {result.stderr && (
              <details className="console-warn">
                <summary>Program ended but wrote to stderr ({result.exitCode})</summary>
                <pre className="console-pre">{result.stderr}</pre>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ConnectionHelp({ onRetry, onOpenSettings, stderr }) {
  return (
    <div className="console-connect">
      <div className="console-error-title">Python execution service is not running.</div>
      <p className="muted">
        PythonNexus does not fake Python in the browser. To run code, the local service must be started:
      </p>
      <ol className="console-steps">
        <li>
          Start the service: <span className="mono">python_service\start_python_service.bat</span>
        </li>
        <li>
          Or manually: <span className="mono">cd python_service && python server.py</span>
          <span className="muted"> — keep the window open.</span>
        </li>
        <li>
          Expect: <span className="mono">PythonNexus execution service ready on {executionEndpointUrl()}</span>
        </li>
        <li>
          Click <strong>Retry</strong> below — no restart of the app needed.
        </li>
      </ol>
      <div className="console-connect-actions">
        <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>
          Retry
        </button>
        {onOpenSettings && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenSettings}>
            Open Settings
          </button>
        )}
      </div>
      <details className="console-details">
        <summary>Technical details</summary>
        <p className="muted">
          The app tries to reach <span className="mono">{executionEndpointUrl()}</span>. If you have started the
          service and this persists, check that the port matches the one in
          <span className="mono"> src/services/pythonRunner.js</span>.
        </p>
        <pre className="console-pre">{stderr || '—'}</pre>
      </details>
    </div>
  )
}

export { ConnectionHelp }