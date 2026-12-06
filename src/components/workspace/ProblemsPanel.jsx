// ============================================================
// Problems panel.
//
// Lists everything the workspace knows about the current code:
//
//   * static hints from services/diagnostics (computed while typing)
//   * the real runtime error from the last run, if any
//
// Clicking a problem jumps the editor to that file and line. The explanations
// are deliberately short and actionable; the full beginner-friendly lesson is
// one click away in the Error panel, which reuses the existing debugging
// library rather than duplicating it.
// ============================================================

import { useMemo, useState } from 'react'
import { SEVERITY } from '../../services/diagnostics'

const SEVERITY_GLYPH = {
  [SEVERITY.ERROR]: '●',
  [SEVERITY.WARNING]: '▲',
  [SEVERITY.INFO]: 'i',
}

/** Stable identity for a diagnostic, so a hint toggle survives a re-lint. */
function hintKey(item) {
  return `${item.file || ''}:${item.line || 0}:${item.rule || item.message}`
}

/**
 * @param {object} props
 * @param {Array<object>} props.problems
 * @param {(file: string, line: number) => void} props.onJump
 * @param {() => void} [props.onClearRuntime]
 */
export default function ProblemsPanel({ problems, onJump, onClearRuntime, onExplain, onDebug, onLesson }) {
  const [filter, setFilter] = useState('all')
  const [hints, setHints] = useState(() => new Set())
  const showHint = (key) => setHints((prev) => new Set(prev).add(key))
  const hideHint = (key) => {
    setHints((prev) => {
      const next = new Set(prev)
      next.delete(key)
      return next
    })
  }
  const [severities, setSeverities] = useState({
    [SEVERITY.ERROR]: true,
    [SEVERITY.WARNING]: true,
    [SEVERITY.INFO]: false,
  })

  const visible = useMemo(() => {
    if (filter === 'file') return problems
    if (filter === 'open') return problems.filter((p) => p.severity !== SEVERITY.INFO)
    return problems
  }, [problems, filter])

  const shown = visible.filter((p) => severities[p.severity])
  const counts = useMemo(() => {
    const out = { error: 0, warning: 0, info: 0 }
    for (const item of problems) if (out[item.severity] !== undefined) out[item.severity] += 1
    return out
  }, [problems])

  const hasRuntime = problems.some((p) => p.source === 'runtime')

  return (
    <section className="ws-problems" aria-label="Problems">
      <header className="ws-problems-head">
        <span className="ws-problems-title">Problems</span>

        <div className="ws-sev-filters" role="group" aria-label="Filter by severity">
          {[
            [SEVERITY.ERROR, 'Errors', counts.error],
            [SEVERITY.WARNING, 'Warnings', counts.warning],
            [SEVERITY.INFO, 'Info', counts.info],
          ].map(([severity, label, count]) => (
            <button
              key={severity}
              type="button"
              className={`ws-sev-btn ws-sev-btn--${severity}${severities[severity] ? ' ws-sev-btn--on' : ''}`}
              onClick={() => setSeverities((prev) => ({ ...prev, [severity]: !prev[severity] }))}
              aria-pressed={severities[severity]}
              title={`${label}: ${count}`}
            >
              <span aria-hidden="true">{SEVERITY_GLYPH[severity]}</span>
              {label === 'Warnings' ? 'Warn' : label}
              <span className="ws-sev-count">{count}</span>
            </button>
          ))}
        </div>

        <span className="ws-term-spacer" />

        <div className="ws-sev-filters" role="group" aria-label="Scope">
          {[
            ['open', 'Open'],
            ['all', 'All'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`ws-chip${filter === key ? ' ws-chip--on' : ''}`}
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
            >
              {label}
            </button>
          ))}
        </div>

        {hasRuntime && onClearRuntime && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClearRuntime}>
            Clear runtime error
          </button>
        )}
      </header>

      <div className="ws-problems-body">
        {shown.length === 0 ? (
          <p className="ws-problems-empty muted">
            {problems.length === 0
              ? 'No problems found. Nice work.'
              : 'Nothing matches the current filters.'}
          </p>
        ) : (
          <ul className="ws-problem-list">
            {shown.map((item) => (
<li key={item.id}>
                  <button
                    type="button"
                    className="ws-problem"
                    onClick={() => item.line && onJump(item.file, item.line)}
                    disabled={!item.line}
                  >
                    <span className={`ws-sev ws-sev--${item.severity}`} aria-hidden="true">
                      {SEVERITY_GLYPH[item.severity]}
                    </span>
                    <span className="ws-problem-body">
                      <span className="ws-problem-msg">{item.message}</span>
                      {item.hint && hints.has(hintKey(item)) && (
                      <span className="ws-problem-hint">{item.hint}</span>
                    )}
                    </span>
                    <span className="ws-problem-loc mono">
                      {item.file ? `${item.file}:${item.line}` : 'run'}
                    </span>
                  </button>

                  {/* §16: hand the learner off to the existing debugging system
                      rather than explaining anything a second time here. */}
                  <div className="ws-problem-actions">
                    {/* A full list of hints is noise, so each one stays behind a
                        toggle rather than always being on screen. */}
                    {item.hint && !hints.has(hintKey(item)) && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => showHint(hintKey(item))}>
                        Show hint
                      </button>
                    )}
                    {item.hint && hints.has(hintKey(item)) && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => hideHint(hintKey(item))}>
                        Hide hint
                      </button>
                    )}
                    {onExplain && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onExplain(item)}>
                        Explain error
                      </button>
                    )}
                    {onDebug && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onDebug(item)}>
                        Debug this
                      </button>
                    )}
                    {onLesson && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onLesson(item)}>
                        Open debugging lesson
                      </button>
                    )}
                  </div>
                </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}