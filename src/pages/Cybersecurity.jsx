import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import {
  ROADMAP_STAGES,
  SEC_CAREERS,
  SEC_CHALLENGES,
  SEC_LABS,
  SEC_LESSONS,
  SEC_TOOLS,
  RW_UNITS,
  RW_LESSONS,
  TOOL_CATEGORIES,
  commandById,
  cyberLessonById,
  lessonsForStage,
  lessonsForUnit,
} from '../data/cyber/index'
import { ACADEMY_PROJECTS, projectById } from '../data/projects/index'
import { LEVELS } from '../data'
import { createSession, runLine, SESSION_USER, SESSION_HOST } from '../services/terminal'
import { gradeChoice, correctOptionId } from '../services/secChecker'
import ContentBlocks from '../components/ContentBlocks'
import CodeBlock from '../components/CodeBlock'
import ExerciseCard from '../components/ExerciseCard'
import ProgressBar from '../components/ProgressBar'

const TABS = [
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'tools', label: 'Tool Directory' },
  { id: 'labs', label: 'Security Labs' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'projects', label: 'Projects' },
  { id: 'careers', label: 'Careers' },
]

const LESSON_XP = 40

// ---------------------------------------------------------------------------
// Progress helpers
// ---------------------------------------------------------------------------

function secCollections(state) {
  return (
    state.secProgress || { lessons: {}, commands: {}, tools: {}, labs: {}, challenges: {}, xp: 0 }
  )
}

function countDone(collection) {
  return collection && typeof collection === 'object' ? Object.keys(collection).length : 0
}

function stageProgress(state, stage) {
  const main = state.completedLessons || {}
  const cy = secCollections(state)
  const done = cy.lessons || {}
  switch (stage.source.type) {
    case 'curriculum': {
      const lessons = stage.source.levels.flatMap((number) => {
        const level = LEVELS.find((l) => l.number === number)
        return level ? level.lessons : []
      })
      const current = lessons.filter((l) => main[l.id]).length
      return { label: 'main curriculum', current, total: lessons.length }
    }
    case 'cyber': {
      const lessons = lessonsForStage(stage.source.stage)
      const current = lessons.filter((l) => done[l.id]).length
      return { label: 'cybersecurity lessons', current, total: lessons.length }
    }
    case 'units': {
      const current = Object.keys(done).filter((id) => id.startsWith('rw-')).length
      return { label: 'real-world lessons', current, total: RW_LESSONS.length }
    }
    case 'labs': {
      const current = countDone(cy.labs)
      return { label: 'security labs', current, total: SEC_LABS.length }
    }
    default:
      return { label: '', current: 0, total: 0 }
  }
}

// ---------------------------------------------------------------------------
// Lesson view (shared by sec-* and rw-* lessons)
// ---------------------------------------------------------------------------

function CyberLessonView({ lesson, backLabel, onBack }) {
  const { state, actions } = useApp()
  const sec = secCollections(state)
  const completed = !!sec.lessons[lesson.id]
  const context = lesson.stage
    ? `Stage ${lesson.stage}`
    : lesson.unitTitle
      ? `${lesson.unitTitle}`
      : 'Cybersecurity Academy'

  return (
    <div className="page">
      <div className="lesson-top">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          {backLabel || 'Back'}
        </button>
      </div>
      <header className="lesson-header">
        <div className="lesson-header-meta">
          <span>{context} · Lesson {lesson.number}</span>
          <span>· {lesson.minutes} min</span>
          {completed && <span className="badge badge--ok">Completed</span>}
        </div>
        <h2 className="lesson-title">{lesson.title}</h2>
      </header>

      {lesson.objectives && lesson.objectives.length > 0 && (
        <section className="card lesson-section">
          <h3 className="section-title">Learning objectives</h3>
          <ul className="objective-list">
            {lesson.objectives.map((objective, i) => (
              <li key={i}>{objective}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="lesson-section">
        <ContentBlocks blocks={lesson.content} />
      </section>

      {lesson.syntax && lesson.syntax.length > 0 && (
        <section className="card lesson-section">
          <h3 className="section-title">Syntax at a glance</h3>
          <div className="syntax-table">
            {lesson.syntax.map((entry, i) => (
              <div key={i} className="syntax-row">
                <div className="syntax-name">{entry.name}</div>
                <CodeBlock code={entry.code} />
                <p className="syntax-desc">{entry.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {lesson.examples && lesson.examples.length > 0 && (
        <section className="card lesson-section">
          <h3 className="section-title">Examples</h3>
          {lesson.examples.map((example, i) => (
            <CodeBlock key={i} code={example.code} output={example.output} title={`Example ${i + 1}`} />
          ))}
        </section>
      )}

      {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
        <section className="card lesson-section">
          <h3 className="section-title">Common mistakes</h3>
          {lesson.commonMistakes.map((m, i) => (
            <div key={i} className="mistake-row">
              <div className="mistake-bad">{m.mistake}</div>
              <div className="mistake-fix">Fix: {m.fix}</div>
            </div>
          ))}
        </section>
      )}

      <section className="lesson-section">
        <h3 className="section-title">Practice</h3>
        <div className="exercise-stack">
          {lesson.exercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} topicLabel={lesson.title} />
          ))}
        </div>
      </section>

      <section className="lesson-foot">
        {!completed ? (
          <button className="btn btn--primary" onClick={() => actions.completeSecLesson(lesson)}>
            Complete lesson (+{LESSON_XP} security XP)
          </button>
        ) : (
          <span className="badge badge--ok">Lesson completed</span>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Terminal shell
// ---------------------------------------------------------------------------

function promptLabel(cwd) {
  if (cwd === '/home/analyst') return '~'
  return cwd.replace(/^\/home\/analyst/, '~')
}

function leadingInt(line) {
  const n = Number.parseInt(String(line || '').trim(), 10)
  return Number.isFinite(n) ? n : null
}

const TERMINAL_DRILLS = [
  {
    id: 'drill-login-count',
    goal: 'How many "Failed password" lines are recorded in /var/log/auth.log?',
    hint: 'grep "Failed password" /var/log/auth.log | wc -l — the wc total is your number (6).',
    pass(lines, stderr) {
      if (stderr) return false
      return lines.some((l) => leadingInt(l) === 6)
    },
  },
  {
    id: 'drill-invalid-user',
    goal: 'Show the "invalid user" lines and confirm the source address (203.0.113.5) behind them.',
    hint: 'grep "invalid user" /var/log/auth.log — each matching line prints the source address.',
    pass(lines, stderr) {
      if (stderr) return false
      const joined = lines.join('\n')
      return joined.includes('invalid user') && joined.includes('203.0.113.5')
    },
  },
  {
    id: 'drill-server-500',
    goal: 'How many requests in /var/log/server.log returned a 500 status?',
    hint: 'grep " 500 " /var/log/server.log | wc -l — the total is 3.',
    pass(lines, stderr) {
      if (stderr) return false
      return lines.some((l) => leadingInt(l) === 3)
    },
  },
  {
    id: 'drill-injection',
    goal: 'Find the request in /var/log/server.log that looks like a SQL injection probe.',
    hint: 'grep OR /var/log/server.log — %27 is the URL-encoded single quote, and 1=1 is the classic tautology.',
    pass(lines, stderr) {
      if (stderr) return false
      const joined = lines.join('\n')
      return joined.includes('OR') && joined.includes('1%3D1')
    },
  },
]

function TerminalShell({ onResult }) {
  const { actions } = useApp()
  const sessionRef = useRef(null)
  if (!sessionRef.current) sessionRef.current = createSession()
  const inputRef = useRef(null)
  const [output, setOutput] = useState(() => [
    { kind: 'info', text: `Simulated host ${SESSION_USER}@${SESSION_HOST}. Commands run in-browser against mock files (auth.log, server.log, config.ini) — nothing on your computer is touched.` },
    { kind: 'cmd', text: `${SESSION_USER}@${SESSION_HOST}:~$ help` },
    { kind: 'out', text: 'Commands: pwd ls cd cat head tail grep wc sort uniq echo whoami id hostname uname date ps ip ss ping find history who mkdir touch nslookup man clear' },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [lastResult, setLastResult] = useState({ lines: [], stderr: null, cwd: '/home/analyst' })

  function run(line) {
    const trimmed = String(line || '').trim()
    if (!trimmed) {
      setInput('')
      inputRef.current && inputRef.current.focus()
      return
    }
    const session = sessionRef.current
    const before = promptLabel(session.cwd)
    const result = runLine(session, trimmed)
    setLastResult(result)
    if (typeof onResult === 'function') onResult(result)

    // Track practiced commands (linux ids only) via the whitelisted simulator.
    const first = trimmed.split('|')[0].trim().split(/\s+/)[0]
    const entry = commandById(first)
    if (entry && entry.shell === 'linux') actions.completeSecCommand(first)

    const rows = [{ kind: 'cmd', text: `${SESSION_USER}@${SESSION_HOST}:${before}$ ${trimmed}` }]
    ;(result.lines || []).forEach((l) => rows.push({ kind: 'out', text: l }))
    if (result.stderr) rows.push({ kind: 'err', text: result.stderr })
    setOutput((prev) => [...prev, ...rows].slice(-500))
    setHistory((prev) => [...prev, trimmed])
    setHistoryIdx(-1)
    setInput('')
    inputRef.current && inputRef.current.focus()
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      run(input)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const idx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1)
      setHistoryIdx(idx)
      setInput(history[idx])
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIdx === -1) return
      const idx = historyIdx + 1
      if (idx >= history.length) {
        setHistoryIdx(-1)
        setInput('')
      } else {
        setHistoryIdx(idx)
        setInput(history[idx])
      }
    }
  }

  return (
    <section className="card cy-terminal-card">
      <div className="cy-terminal-screen" role="log" aria-label="Simulated terminal output">
        {output.map((row, i) => (
          <div key={i} className={`cy-term-row cy-term-row--${row.kind}`}>
            {row.text}
          </div>
        ))}
      </div>
      <div className="cy-terminal-inputline">
        <span className="cy-terminal-prompt">
          {SESSION_USER}@{SESSION_HOST}:{promptLabel(sessionRef.current.cwd)}$
        </span>
        <input
          ref={inputRef}
          className="cy-terminal-input mono"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="type a command — try help or grep …"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Terminal command input"
        />
      </div>
      <p className="muted cy-terminal-note">
        Whitelisted commands only. Pipelines work: grep 403 /var/log/server.log | wc -l
      </p>
    </section>
  )
}

function TerminalDrills({ lastResult }) {
  const [done, setDone] = useState({})
  const [checked, setChecked] = useState({})

  return (
    <section className="card">
      <div className="card-head">
        <h3>Practice drills</h3>
      </div>
      <p className="muted">
        Run the right command in the terminal above, then check it here. Every answer comes from the
        bundled practice logs.
      </p>
      <div className="cy-drill-list">
        {TERMINAL_DRILLS.map((drill) => {
          const correct = done[drill.id]
          const verdict = checked[drill.id]
          return (
            <div key={drill.id} className={`cy-drill${correct ? ' cy-drill--done' : ''}`}>
              <div className="cy-drill-goal">{drill.goal}</div>
              <div className="cy-drill-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    const pass = drill.pass(lastResult.lines, lastResult.stderr)
                    setChecked((prev) => ({ ...prev, [drill.id]: pass }))
                    if (pass) setDone((prev) => ({ ...prev, [drill.id]: true }))
                  }}
                >
                  Check my last command
                </button>
                <details className="cy-drill-hint">
                  <summary>{correct ? 'Solved' : 'Hint'}</summary>
                  <p className="muted">{drill.hint}</p>
                </details>
              </div>
              {verdict === true && <div className="feedback feedback--ok">Correct — well spotted.</div>}
              {verdict === false && (
                <div className="feedback feedback--wrong">
                  Not quite. Run a command that prints what the goal asks, then check again.
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Lab helper
// ---------------------------------------------------------------------------

function LabView({ lab, onBack }) {
  const { state, actions } = useApp()
  const done = !!secCollections(state).labs[lab.id]
  const [answers, setAnswers] = useState({})
  const [graded, setGraded] = useState({})
  const [showHint, setShowHint] = useState({})
  const [showSolution, setShowSolution] = useState({})

  const allCorrect = lab.questions.every((q) => gradeChoice(q, answers[q.id]))

  return (
    <div className="page">
      <div className="lesson-top">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          All labs
        </button>
      </div>
      <header className="lesson-header">
        <div className="lesson-header-meta">
          <span>{lab.minutes} min · {lab.difficulty}</span>
          {done && <span className="badge badge--ok">Completed</span>}
        </div>
        <h2 className="lesson-title">{lab.title}</h2>
        <p className="muted">{lab.summary}</p>
      </header>

      <section className="lesson-section">
        <div className="callout callout--hint">
          <div className="callout-title">Scenario</div>
          <p className="callout-text">{lab.scenario}</p>
        </div>
      </section>

      <section className="lesson-section">
        <h3 className="section-title">Evidence</h3>
        {(lab.exhibits || []).map((exhibit, i) => (
          <CodeBlock key={i} code={exhibit.code} title={exhibit.title} />
        ))}
      </section>

      <section className="lesson-section">
        <h3 className="section-title">Analysis questions</h3>
        <div className="exercise-stack">
          {lab.questions.map((question) => {
            const selected = answers[question.id]
            const ok = graded[question.id] === true
            const bad = graded[question.id] === false
            return (
              <article key={question.id} className="exercise-card exercise-card--idle">
                <header className="exercise-head">
                  <div className="exercise-meta">
                    <span className="badge badge--type">Multiple choice</span>
                    <span className={`badge badge--${question.difficulty}`}>{question.difficulty}</span>
                  </div>
                  {ok && <span className="exercise-status exercise-status--ok">Correct</span>}
                  {bad && <span className="exercise-status exercise-status--no">Try again</span>}
                </header>
                <h4 className="exercise-question">{question.question}</h4>
                <div className="choice-list" role="radiogroup" aria-label="Lab answer options">
                  {question.options.map((option, i) => {
                    const selectedThis = selected === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selectedThis}
                        className={`choice${selectedThis ? ' choice--selected' : ''}`}
                        onClick={() => {
                          if (ok) return
                          setAnswers((prev) => ({ ...prev, [question.id]: option.id }))
                          setGraded((prev) => ({ ...prev, [question.id]: undefined }))
                          setShowHint((prev) => ({ ...prev, [question.id]: false }))
                        }}
                      >
                        <span className="choice-key">{String.fromCharCode(65 + i)}</span>
                        <span className="choice-text">{option.text}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="exercise-actions">
                  <button
                    className="btn btn--primary"
                    disabled={!selected || ok}
                    onClick={() => setGraded((prev) => ({ ...prev, [question.id]: gradeChoice(question, selected) }))}
                  >
                    Check answer
                  </button>
                  {question.hint && (
                    <button
                      className="btn btn--ghost"
                      onClick={() => setShowHint((prev) => ({ ...prev, [question.id]: !prev[question.id] }))}
                    >
                      {showHint[question.id] ? 'Hide hint' : 'Hint'}
                    </button>
                  )}
                  {bad && question.options && (
                    <button
                      className="btn btn--ghost"
                      onClick={() => setShowSolution((prev) => ({ ...prev, [question.id]: !prev[question.id] }))}
                    >
                      {showSolution[question.id] ? 'Hide solution' : 'Show solution'}
                    </button>
                  )}
                </div>
                {showHint[question.id] && question.hint && (
                  <div className="callout callout--hint">
                    <div className="callout-title">Hint</div>
                    <p className="callout-text">{question.hint}</p>
                  </div>
                )}
                {bad && (
                  <div className="feedback feedback--wrong">Not quite. Re-read the evidence and try another option.</div>
                )}
                {showSolution[question.id] && (
                  <div className="exercise-actions">
                    {question.options.map((o) => (
                      <span
                        key={o.id}
                        className={`badge ${String(o.id) === String(question.answer) ? 'badge--ok' : 'badge'}`}
                      >
                        {String.fromCharCode(65 + question.options.indexOf(o))}: {o.text}
                      </span>
                    ))}
                  </div>
                )}
                {ok && (
                  <div className="feedback feedback--ok">
                    <div className="feedback-title">Correct</div>
                    <p>{question.explanation}</p>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

      <section className="lesson-section">
        {!done ? (
          <button
            className="btn btn--primary"
            disabled={!allCorrect}
            onClick={() => actions.completeSecLab(lab)}
          >
            {allCorrect ? `Complete lab (+${lab.xp} security XP)` : 'Answer all questions correctly to complete the lab'}
          </button>
        ) : (
          <span className="badge badge--ok">Lab complete · +{lab.xp} security XP</span>
        )}
        <p className="muted security-note">{lab.safety}</p>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Challenge helper
// ---------------------------------------------------------------------------

function ChallengeView({ challenge, onBack }) {
  const { state, actions } = useApp()
  const done = !!secCollections(state).challenges[challenge.id]
  const [selected, setSelected] = useState('')
  const [verdict, setVerdict] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  function complete() {
    if (done) return
    actions.completeSecChallenge(challenge)
  }

  return (
    <div className="page">
      <div className="lesson-top">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          All challenges
        </button>
        <span className={`badge badge--${challenge.difficulty}`}>{challenge.difficulty}</span>
      </div>

      <header className="lesson-header">
        <div className="lesson-header-meta">
          <span>{challenge.category}</span>
          <span>· +{challenge.xp} security XP</span>
          {done && <span className="badge badge--ok">Solved</span>}
        </div>
        <h2 className="lesson-title">{challenge.title}</h2>
      </header>

      <section className="lesson-section">
        <div className="callout callout--hint">
          <div className="callout-title">Brief</div>
          <p className="callout-text">{challenge.prompt}</p>
        </div>
      </section>

      {challenge.exhibit && (
        <section className="lesson-section">
          <CodeBlock code={challenge.exhibit.code} title={challenge.exhibit.title} />
        </section>
      )}

      <section className="lesson-section">
        <article className="exercise-card exercise-card--idle">
          <header className="exercise-head">
            <div className="exercise-meta">
              <span className="badge badge--type">Multiple choice</span>
            </div>
            {verdict === true && <span className="exercise-status exercise-status--ok">Correct</span>}
            {verdict === false && <span className="exercise-status exercise-status--no">Try again</span>}
          </header>
          <h4 className="exercise-question">{challenge.question.question}</h4>

          <div className="choice-list" role="radiogroup" aria-label="Challenge answer options">
            {challenge.question.options.map((option, i) => {
              const selectedThis = selected === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedThis}
                  className={`choice${selectedThis ? ' choice--selected' : ''}`}
                  onClick={() => {
                    if (verdict === true) return
                    setSelected(option.id)
                    setVerdict(null)
                    setShowHint(false)
                  }}
                >
                  <span className="choice-key">{String.fromCharCode(65 + i)}</span>
                  <span className="choice-text">{option.text}</span>
                </button>
              )
            })}
          </div>

          <div className="exercise-actions">
            <button
              className="btn btn--primary"
              disabled={!selected || verdict === true}
              onClick={() => setVerdict(gradeChoice(challenge.question, selected))}
            >
              Check answer
            </button>
            {challenge.question.hint && (
              <button className="btn btn--ghost" onClick={() => setShowHint((v) => !v)}>
                {showHint ? 'Hide hint' : 'Hint'}
              </button>
            )}
            {!done && verdict === true && (
              <button className="btn btn--secondary" onClick={complete}>
                Complete challenge (+{challenge.xp} XP)
              </button>
            )}
            {verdict === false && challenge.question.options && (
              <button className="btn btn--ghost" onClick={() => setShowSolution((v) => !v)}>
                {showSolution ? 'Hide solution' : 'Show solution'}
              </button>
            )}
          </div>

          {showHint && (
            <div className="callout callout--hint">
              <div className="callout-title">Hint</div>
              <p className="callout-text">{challenge.question.hint}</p>
            </div>
          )}
          {verdict === true && (
            <div className="feedback feedback--ok">
              <div className="feedback-title">Correct</div>
              <p>{challenge.question.explanation}</p>
            </div>
          )}
          {verdict === false && (
            <div className="feedback feedback--wrong">Not quite. Re-read the evidence and try another option.</div>
          )}
          {done && <div className="feedback feedback--ok">Solved — security XP already banked.</div>}
        </article>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Roadmap
// ---------------------------------------------------------------------------

function RoadmapBrowser({ selectedStage, setSelectedStage, selectedUnit, setSelectedUnit, openLesson }) {
  const { state, navigate } = useApp()

  const stage = selectedStage ? ROADMAP_STAGES.find((s) => s.number === selectedStage) : null
  const unit = selectedUnit ? RW_UNITS.find((u) => u.id === selectedUnit) : null

  return (
    <section className="cy-roadmap">
      <div className="cy-stage-list">
        {ROADMAP_STAGES.map((s) => {
          const prog = stageProgress(state, s)
          const percent = prog.total ? Math.round((prog.current / prog.total) * 100) : 0
          const active = selectedStage === s.number
          return (
            <button
              key={s.number}
              type="button"
              className={`cy-stage${active ? ' cy-stage--active' : ''}`}
              onClick={() => {
                setSelectedStage(s.number)
                setSelectedUnit(null)
              }}
            >
              <div className="cy-stage-top">
                <span className="cy-stage-num">{s.number}</span>
                <span className="cy-stage-title">{s.title}</span>
                <span className="cy-stage-count mono">
                  {prog.current}/{prog.total}
                </span>
              </div>
              <p className="cy-stage-desc muted">{s.description}</p>
              <ProgressBar value={percent} label={`Stage ${s.number} progress`} />
            </button>
          )
        })}
      </div>

      {stage && (
        <div className="cy-browser">
          <div className="cy-browser-head">
            <h3 className="section-title">Stage {stage.number} — {stage.title}</h3>
            <span className="muted">
              {stage.source.type === 'curriculum'
                ? `Levels ${stage.source.levels.join(' + ')} in the main Learn track`
                : stage.source.type === 'cyber'
                  ? 'Cybersecurity lessons'
                  : stage.source.type === 'units'
                    ? 'Real-World Python units'
                    : 'Security Labs'}
            </span>
          </div>

          {stage.source.type === 'curriculum' && (
            <button
              className="btn btn--primary"
              onClick={() => navigate(PAGES.LEARN, { levelNumber: stage.source.levels[0] })}
            >
              Open in Learn (Level {stage.source.levels[0]})
            </button>
          )}

          {stage.source.type === 'cyber' && (
            <div className="lesson-list">
              {lessonsForStage(stage.source.stage).map((lesson) => {
                const done = !!secCollections(state).lessons[lesson.id]
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    className={`lesson-row${done ? ' lesson-row--done' : ''}`}
                    onClick={() => openLesson(lesson.id)}
                  >
                    <span className="lesson-row-num">{lesson.number}</span>
                    <span className="lesson-row-body">
                      <span className="lesson-row-title">{lesson.title}</span>
                      <span className="lesson-row-meta">{lesson.minutes} min · {lesson.exercises.length} exercises</span>
                    </span>
                    <span className="lesson-row-status">{done ? 'Done' : 'Start'}</span>
                  </button>
                )
              })}
            </div>
          )}

          {stage.source.type === 'units' &&
            (unit ? (
              <div className="cy-browser-sub">
                <button className="btn btn--ghost btn--sm" onClick={() => setSelectedUnit(null)}>
                  All units
                </button>
                <h4 className="lesson-row-title">{unit.title}</h4>
                <p className="muted">{unit.description}</p>
                <div className="lesson-list">
                  {unit.lessons.map((lesson) => {
                    const done = !!secCollections(state).lessons[lesson.id]
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className={`lesson-row${done ? ' lesson-row--done' : ''}`}
                        onClick={() => openLesson(lesson.id)}
                      >
                        <span className="lesson-row-num">{lesson.number}</span>
                        <span className="lesson-row-body">
                          <span className="lesson-row-title">{lesson.title}</span>
                          <span className="lesson-row-meta">{lesson.minutes} min · {lesson.exercises.length} exercises</span>
                        </span>
                        <span className="lesson-row-status">{done ? 'Done' : 'Start'}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="cy-unit-grid">
                {RW_UNITS.map((u) => {
                  const done = u.lessons.filter((l) => secCollections(state).lessons[l.id]).length
                  return (
                    <button key={u.id} type="button" className="cy-unit" onClick={() => setSelectedUnit(u.id)}>
                      <div className="cy-unit-top">
                        <span className="cy-unit-num">U{u.number}</span>
                        <span className="cy-unit-count mono">{done}/{u.lessons.length}</span>
                      </div>
                      <h4 className="cy-unit-title">{u.title}</h4>
                      <p className="cy-unit-sub muted">{u.subtitle}</p>
                    </button>
                  )
                })}
              </div>
            ))}

          {stage.source.type === 'labs' && (
            <button className="btn btn--primary" onClick={() => navigate(PAGES.CYBERSECURITY, { tab: 'labs' })}>
              Open the Security Labs tab
            </button>
          )}
        </div>
      )}

      {!stage && (
        <div className="cy-browser cy-browser--empty">
          <p className="muted">Pick a stage to explore its lessons.</p>
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Sub-tabs
// ---------------------------------------------------------------------------

function ToolsTab() {
  const { state, actions } = useApp()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return SEC_TOOLS.filter((tool) => {
      if (category !== 'All' && tool.category !== category) return false
      if (!query) return true
      const hay = [tool.name, tool.tagline, tool.description, tool.safety]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(query)
    })
  }, [search, category])

  return (
    <section className="cy-tools">
      <div className="cy-tools-filters">
        <input
          type="search"
          className="input"
          placeholder="Search tools… e.g. grep, nmap, hashlib, curl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input input--select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All categories</option>
          {TOOL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="cy-tool-grid">
        {filtered.map((tool) => {
          const explored = !!secCollections(state).tools[tool.id]
          return (
            <article key={tool.id} className={`cy-tool${explored ? ' cy-tool--explored' : ''}`}>
              <div className="cy-tool-top">
                <span className="cy-tool-name mono">{tool.name}</span>
                <span className="cy-tool-kind">{tool.category} · {tool.kind}</span>
              </div>
              <h4 className="cy-tool-tagline">{tool.tagline}</h4>
              <p className="cy-tool-desc muted">{tool.description}</p>
              {tool.example && <CodeBlock code={tool.example} title="Example" />}
              {tool.install && <p className="muted cy-tool-install">Install: {tool.install}</p>}
              <div className="callout callout--hint">
                <div className="callout-title">Safety</div>
                <p className="callout-text">{tool.safety}</p>
              </div>
              {!explored ? (
                <button className="btn btn--secondary btn--sm" onClick={() => actions.completeSecTool(tool.id)}>
                  Mark explored (+15 security XP)
                </button>
              ) : (
                <span className="badge badge--ok">Explored</span>
              )}
            </article>
          )
        })}
        {filtered.length === 0 && <p className="muted">No tools match “{search}”.</p>}
      </div>
    </section>
  )
}

function LabsTab({ openLab }) {
  const { state, navigate } = useApp()
  return (
    <section className="cy-labs">
      <p className="muted">
        Hands-on analysis over bundled synthetic data. Every lab shows its evidence and ends with
        graded questions — nothing touches a real system.
      </p>
      <div className="cy-lab-grid">
        {SEC_LABS.map((lab) => {
          const done = !!secCollections(state).labs[lab.id]
          return (
            <button
              key={lab.id}
              type="button"
              className={`cy-lab${done ? ' cy-lab--done' : ''}`}
              onClick={() => openLab(lab.id)}
            >
              <div className="cy-lab-top">
                <span className={`badge badge--${lab.difficulty}`}>{lab.difficulty}</span>
                <span className="cy-lab-xp mono">+{lab.xp} XP</span>
              </div>
              <h4 className="cy-lab-title">{lab.title}</h4>
              <p className="cy-lab-summary muted">{lab.summary}</p>
              <div className="cy-lab-meta muted">
                {lab.minutes} min · {lab.questions.length} questions
              </div>
              <span className="cy-lab-status">{done ? 'Completed ✓' : 'Start lab'}</span>
            </button>
          )
        })}
      </div>
      <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.CYBERSECURITY, { stage: 8 })}>
        See labs on the roadmap
      </button>
    </section>
  )
}

function ChallengesTab({ openChallenge }) {
  const { state } = useApp()
  return (
    <section className="cy-challenges">
      <p className="muted">
        Quick evidence-based checkpoints. Each shows an exhibit or points at the bundled practice logs.
      </p>
      <div className="cy-challenge-grid">
        {SEC_CHALLENGES.map((challenge) => {
          const done = !!secCollections(state).challenges[challenge.id]
          return (
            <button
              key={challenge.id}
              type="button"
              className={`cy-challenge${done ? ' cy-challenge--done' : ''}`}
              onClick={() => openChallenge(challenge.id)}
            >
              <div className="cy-challenge-top">
                <span className={`badge badge--${challenge.difficulty}`}>{challenge.difficulty}</span>
                <span className="cy-challenge-xp mono">+{challenge.xp} XP</span>
              </div>
              <h4 className="cy-challenge-title">{challenge.title}</h4>
              <p className="cy-challenge-prompt muted">{challenge.prompt}</p>
              <span className="cy-challenge-status">{done ? 'Solved ✓' : 'Attempt'}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function ProjectsTab() {
  const { state, navigate } = useApp()
  const realworld = ACADEMY_PROJECTS.filter((p) => p.id.startsWith('rw-'))
  const security = ACADEMY_PROJECTS.filter((p) => p.id.startsWith('sec-'))

  function card(project) {
    const progress = state.projectProgress && state.projectProgress[project.id]
    const status = progress ? progress.status : 'new'
    return (
      <div key={project.id} className={`project-card project-card--${status}`}>
        <div className="project-card-head">
          <span className="project-tier">{project.tier}</span>
          <span className="project-status">{status}</span>
        </div>
        <h3 className="project-card-title">{project.title}</h3>
        <p className="project-card-tagline muted">{project.tagline}</p>
        <p className="project-card-summary">{project.summary}</p>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => navigate(PAGES.PROJECTS, { projectId: project.id, view: 'workspace' })}
        >
          {status === 'new' ? 'Start project' : status === 'completed' ? 'View completed' : 'Continue project'}
        </button>
      </div>
    )
  }

  return (
    <section className="cy-projects">
      <p className="muted">
        Build the tools that automate defensive work. These projects reuse the full workspace: editor,
        tests, milestones and XP. Nothing here targets systems you do not own.
      </p>
      <h3 className="section-title">Real-World Python projects ({realworld.length})</h3>
      <div className="dbg-projects-grid">{realworld.map(card)}</div>
      <h3 className="section-title">Security projects ({security.length})</h3>
      <div className="dbg-projects-grid">{security.map(card)}</div>
    </section>
  )
}

function CareersTab() {
  const { navigate } = useApp()
  return (
    <section className="cy-careers">
      <p className="muted">
        Where this academy can take you. Every role below maps to the roadmap stages and project work
        you build here — defensive, legal and local-first.
      </p>
      <div className="cy-career-grid">
        {SEC_CAREERS.map((career) => (
          <article key={career.id} className="cy-career">
            <header className="cy-career-head">
              <h3 className="cy-career-title">{career.title}</h3>
              <p className="cy-career-short muted">{career.short}</p>
            </header>
            <p className="cy-career-summary">{career.summary}</p>
            <div className="cy-career-block">
              <div className="cy-career-label">Skills you build</div>
              <ul className="err-list">
                {career.skills.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="cy-career-block">
              <div className="cy-career-label">Roadmap focus</div>
              <div className="cy-career-tags">
                {(career.roadmap || []).map((sid) => {
                  const stage = ROADMAP_STAGES.find((s) => s.id === sid)
                  return stage ? (
                    <button
                      key={sid}
                      type="button"
                      className="cy-career-tag"
                      onClick={() => navigate(PAGES.CYBERSECURITY, { stage: stage.number })}
                    >
                      {stage.number}. {stage.title}
                    </button>
                  ) : null
                })}
              </div>
            </div>
            <div className="cy-career-block">
              <div className="cy-career-label">Signature projects</div>
              <div className="cy-career-tags">
                {(career.projects || []).map((pid) => {
                  const project = projectById(pid)
                  return project ? (
                    <button
                      key={pid}
                      type="button"
                      className="cy-career-tag"
                      onClick={() => navigate(PAGES.PROJECTS, { projectId: project.id, view: 'workspace' })}
                    >
                      {project.title}
                    </button>
                  ) : null
                })}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Cybersecurity({ params }) {
  const { state } = useApp()

  const [tab, setTab] = useState(() => (params && params.tab) || 'roadmap')
  const [selectedStage, setSelectedStage] = useState(() => (params && params.stage) || null)
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [openLessonId, setOpenLessonId] = useState(() => (params && params.lessonId) || null)
  const [openLabId, setOpenLabId] = useState(() => (params && params.lab) || null)
  const [openChallengeId, setOpenChallengeId] = useState(() => (params && params.challenge) || null)
  const [lastResult, setLastResult] = useState({ lines: [], stderr: null, cwd: '/home/analyst' })

  useEffect(() => {
    if (params.tab) setTab(params.tab)
    if (params.stage) setSelectedStage(params.stage)
    if (params.unit) setSelectedUnit(params.unit)
    if (params.lessonId) setOpenLessonId(params.lessonId)
    if (params.lab) {
      setOpenLabId(params.lab)
      setOpenLessonId(null)
    }
    if (params.challenge) {
      setOpenChallengeId(params.challenge)
      setOpenLessonId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const sec = secCollections(state)
  const secLessonsDone = countDone(sec.lessons)

  const lesson = openLessonId ? cyberLessonById(openLessonId) : null
  const lab = openLabId ? SEC_LABS.find((l) => l.id === openLabId) || null : null
  const challenge = openChallengeId ? SEC_CHALLENGES.find((c) => c.id === openChallengeId) || null : null

  if (lesson) {
    return (
      <CyberLessonView
        lesson={lesson}
        onBack={() => {
          setOpenLessonId(null)
          setTab('roadmap')
        }}
      />
    )
  }

  if (lab) {
    return (
      <LabView
        lab={lab}
        onBack={() => {
          setOpenLabId(null)
          setTab('labs')
        }}
      />
    )
  }

  if (challenge) {
    return (
      <ChallengeView
        challenge={challenge}
        onBack={() => {
          setOpenChallengeId(null)
          setTab('challenges')
        }}
      />
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Cybersecurity Academy</h1>
          <p className="page-subtitle">
            Part A — Real-World Python. Part B — defensive security, online and offline, on your own
            machine only.
          </p>
        </div>
        <div className="page-head-stats">
          <span className="stat-chip">{sec.xp} security XP</span>
          <span className="stat-chip">{secLessonsDone}/{RW_LESSONS.length + SEC_LESSONS.length} lessons</span>
        </div>
      </header>

      <div className="tabbar" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab-btn${tab === t.id ? ' tab-btn--active' : ''}`}
            onClick={() => {
              setTab(t.id)
              setOpenLessonId(null)
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'roadmap' && (
        <RoadmapBrowser
          selectedStage={selectedStage}
          setSelectedStage={setSelectedStage}
          selectedUnit={selectedUnit}
          setSelectedUnit={setSelectedUnit}
          openLesson={(id) => setOpenLessonId(id)}
        />
      )}
      {tab === 'terminal' && (
        <div className="cy-stack">
          <TerminalShell onResult={setLastResult} />
          <TerminalDrills lastResult={lastResult} />
        </div>
      )}
      {tab === 'tools' && <ToolsTab />}
      {tab === 'labs' && <LabsTab openLab={(id) => setOpenLabId(id)} />}
      {tab === 'challenges' && <ChallengesTab openChallenge={(id) => setOpenChallengeId(id)} />}
      {tab === 'projects' && <ProjectsTab />}
      {tab === 'careers' && <CareersTab />}
    </div>
  )
}