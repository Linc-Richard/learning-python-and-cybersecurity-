import { useMemo, useState } from 'react'
import { buildErrorReport, CATEGORY_LABELS } from '../services/errorClassifier'
import { libraryEntryForKind } from '../data/debugging/index'
import { getLesson } from '../data'
import TracebackViewer from './TracebackViewer'

/**
 * Expandable error detail panel.
 *
 * Two views:
 *   Simple   — What happened? / Where? / How to investigate / Related lesson
 *   Technical — the complete original traceback
 *
 * Every section is fed by the deterministic local error library; the panel
 * NEVER hides the original Python error.
 */
export default function ErrorPanel({
  stderr,
  code,
  files,
  onJumpToLine,
  onReviewLesson,
  compact,
}) {
  const [view, setView] = useState('simple')

  const report = useMemo(
    () => (stderr ? buildErrorReport(stderr, { code, files }) : null),
    [stderr, code, files],
  )

  if (!report) return null

  const entry = report.kind ? libraryEntryForKind(report.kind) : null

  const lessonLinks = useMemo(() => {
    const source = entry && entry.lessons ? entry.lessons : report.lessons
    if (!source || !source.length) return []
    return source
      .map((id) => {
        const found = getLesson(id)
        return found ? { lessonId: id, title: found.lesson.title, levelNumber: found.level.number } : null
      })
      .filter(Boolean)
  }, [entry, report.lessons])

  return (
    <section className="err" aria-label="Error details">
      <div className="err-head">
        <div className="err-title">
          {report.kind ? <strong className="mono">{report.kind}</strong> : <strong>Python error</strong>}
          {report.category && <span className="err-category">{CATEGORY_LABELS[report.category]}</span>}
        </div>
        <div className="err-view-toggle" role="group" aria-label="Error detail view">
          <button
            type="button"
            className={`err-view-btn${view === 'simple' ? ' err-view-btn--active' : ''}`}
            onClick={() => setView('simple')}
          >
            Simple
          </button>
          <button
            type="button"
            className={`err-view-btn${view === 'technical' ? ' err-view-btn--active' : ''}`}
            onClick={() => setView('technical')}
          >
            Technical
          </button>
        </div>
      </div>

      {view === 'simple' ? (
        <div className={`err-body${compact ? ' err-body--compact' : ''}`}>
          <div className="err-block">
            <div className="err-label">What happened?</div>
            <p className="err-text">{entry ? entry.meaning : report.text}</p>
            {report.message && <p className="err-message mono">{report.message}</p>}
          </div>

          {report.location && (
            <div className="err-block">
              <div className="err-label">Where did it happen?</div>
              <p className="err-text">
                {report.location.file}, <button
                  className="err-jump"
                  type="button"
                  onClick={() => onJumpToLine && onJumpToLine(report.location.file, report.location.line)}
                >
                  line {report.location.line}
                </button>
              </p>
              <TracebackViewer report={report} onJumpToLine={onJumpToLine} />
            </div>
          )}

          {entry && entry.causes && entry.causes.length > 0 && (
            <div className="err-block">
              <div className="err-label">Possible causes</div>
              <ul className="err-list">
                {entry.causes.map((cause, i) => (
                  <li key={i}>{cause}</li>
                ))}
              </ul>
            </div>
          )}

          {entry && entry.strategy && entry.strategy.length > 0 && (
            <div className="err-block">
              <div className="err-label">How can I investigate?</div>
              <ol className="err-list">
                {entry.strategy.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {lessonLinks.length > 0 && (
            <div className="err-block">
              <div className="err-label">What should I review?</div>
              <div className="err-lessons">
                {lessonLinks.map((link) => (
                  <button
                    key={link.lessonId}
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => onReviewLesson && onReviewLesson(link.lessonId, link.levelNumber)}
                  >
                    📖 {link.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="err-body">
          <div className="err-label">Original traceback</div>
          <pre className="console-pre err-raw mono">{report.original || '—'}</pre>
          {report.kind && (
            <p className="muted">
              Do not panic — reading tracebacks is a skill. Scroll down: the LAST line names the error, the last
              blue block above it shows where your code actually was.
            </p>
          )}
        </div>
      )}
    </section>
  )
}