// ============================================================
// Workspace status bar.
//
// The persistent footer of the coding workspace: caret position, indentation,
// file encoding, the Python connection state, and the run limit. It is the one
// place that answers "can I actually run Python right now?" without opening
// Settings.
// ============================================================

import { EXECUTION_STATUS } from '../../services/pythonRunner'
import { SESSION_STATE, stateLabel } from '../../services/pythonSessions'

function caretInfo(value, cursor) {
  const text = String(value || '')
  const upto = text.slice(0, Number.isFinite(cursor) ? cursor : 0)
  const lines = upto.split('\n')
  return { line: lines.length, column: lines[lines.length - 1].length + 1 }
}

/**
 * @param {object} props
 * @param {string} props.path
 * @param {number} props.cursor
 * @param {'spaces'|'tabs'} props.indentation
 * @param {string} props.executionStatus
 * @param {string} [props.pythonVersion]
 * @param {object} props.session
 * @param {number} props.timeoutMs
 * @param {number} [props.problemCount]
 */
export default function WorkspaceStatusBar({
  path,
  cursor,
  indentation,
  executionStatus,
  pythonVersion,
  session,
  timeoutMs,
  problemCount = 0,
}) {
  const { line, column } = caretInfo(cursor)
  const ready = executionStatus === EXECUTION_STATUS.READY
  const running = session?.state === SESSION_STATE.RUNNING || session?.state === SESSION_STATE.STOPPING

  return (
    <footer className="ws-status" aria-label="Workspace status">
      <span className="ws-status-item">
        <span className="ws-status-file">{path || 'no file'}</span>
      </span>
      <span className="ws-status-item mono">
        Ln {line}, Col {column}
      </span>
      <span className="ws-status-item">{indentation === 'tabs' ? 'Tabs' : 'Spaces: 4'}</span>
      <span className="ws-status-item">UTF-8</span>
      {problemCount > 0 && <span className="ws-status-item ws-status-item--warn">{problemCount} problems</span>}

      <span className="ws-status-spacer" />

      <span className="ws-status-item">
        limit {Math.round((timeoutMs || 0) / 1000)}s
      </span>
      <span className={`ws-status-item ws-status-py--${ready ? 'ready' : 'off'}`}>
        <span className="ws-status-dot" aria-hidden="true" />
        {ready ? `Python${pythonVersion ? ` ${pythonVersion}` : ''}` : 'Python not connected'}
      </span>
      <span className="ws-status-item" title={stateLabel(session?.state)}>
        {stateLabel(session?.state)}
        {running ? '…' : ''}
      </span>
    </footer>
  )
}