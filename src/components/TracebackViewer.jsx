import { CATEGORY_LABELS, CATEGORY_ICONS } from '../services/errorClassifier'

/**
 * Readable traceback interface for beginners.
 *
 * Takes an error report (from buildErrorReport) and renders the kind, message
 * and every traceback frame as a clickable row that jumps to the editor.
 */
export default function TracebackViewer({ report, onJumpToLine }) {
  if (!report) return null

  const { kind, category, message, frames } = report

  return (
    <section className="tb" aria-label="Readable error traceback">
      <div className="tb-head">
        <span className={`tb-category tb-category--${category || 'runtime'}`}>
          {category ? `${CATEGORY_ICONS[category] || ''} ${CATEGORY_LABELS[category] || category}` : 'Error'}
        </span>
        {kind && <span className="tb-kind mono">{kind}</span>}
      </div>

      {message && <p className="tb-message mono">{message}</p>}

      {(frames || []).length > 0 ? (
        <div className="tb-frames">
          {(frames || []).map((frame, i) => {
            const last = i === frames.length - 1
            return (
              <button
                key={`${frame.file}-${frame.line}-${i}`}
                type="button"
                className={`tb-frame${last ? ' tb-frame--root' : ''}`}
                onClick={() => onJumpToLine && onJumpToLine(frame.file, frame.line)}
                title="Click to jump to this line in your code"
              >
                <div className="tb-frame-meta">
                  <span className="tb-frame-file mono">{frame.file}</span>
                  <span className="tb-frame-line">line {frame.line}</span>
                  {frame.function && <span className="tb-frame-fn mono">in {frame.function}</span>}
                </div>
                {frame.code != null && (
                  <pre className="tb-frame-code mono">
                    <span className="tb-frame-num">{frame.line}</span>
                    {frame.code}
                  </pre>
                )}
                {frame.caret && <pre className="tb-frame-caret mono">{frame.caret}</pre>}
              </button>
            )
          })}
          <p className="tb-hint">Scroll to the BOTTOM of the traceback — the last frame is where the error really happened.</p>
        </div>
      ) : (
        <p className="muted">No Python location details were attached to this error.</p>
      )}
    </section>
  )
}