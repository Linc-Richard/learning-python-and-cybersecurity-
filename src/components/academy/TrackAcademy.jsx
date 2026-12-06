// Generic academy page used by the Web Development and Data Analysis
// academies (Section 9). The two tracks share the same shape: a roadmap of
// stages, lessons, labs, challenges, projects and careers. All grading and
// rendering is done in-browser against bundled data only.

import { useEffect, useMemo, useState } from 'react'
import { useApp, PAGES } from '../../context/AppContext'
import { ACADEMY_PROJECTS, projectById } from '../../data/projects/index'
import { LEVELS } from '../../data'
import { gradeChoice } from '../../services/secChecker'
import ContentBlocks from '../ContentBlocks'
import CodeBlock from '../CodeBlock'
import ExerciseCard from '../ExerciseCard'
import ProgressBar from '../ProgressBar'

function fallbackTrack() {
  return { lessons: {}, labs: {}, challenges: {}, xp: 0 }
}

function trackState(state, progressKey) {
  return state[progressKey] || fallbackTrack()
}

function countDone(collection) {
  return collection && typeof collection === 'object' ? Object.keys(collection).length : 0
}

function lessonReward(lesson) {
  const xs = (lesson && lesson.exercises ? lesson.exercises : [])
    .map((e) => (e && Number.isFinite(e.xp) ? e.xp : 0))
  if (!xs.length) return 40
  const total = xs.reduce((acc, n) => acc + n, 0)
  return total > 0 ? total : 40
}

// ---------------------------------------------------------------------------
// Lesson view (wb-* and dt-* lessons)
// ---------------------------------------------------------------------------

function TrackLessonView({ lesson, track, onBack }) {
  const { state, actions } = useApp()
  const done = !!trackState(state, track.progressKey).lessons[lesson.id]
  const context = lesson.stage ? `Stage ${lesson.stage}` : track.title
  const reward = lessonReward(lesson)

  return (
    <div className="page">
      <div className="lesson-top">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          Back to roadmap
        </button>
      </div>
      <header className="lesson-header">
        <div className="lesson-header-meta">
          <span>{context} · Lesson {lesson.number}</span>
          <span>· {lesson.minutes} min</span>
          {done && <span className="badge badge--ok">Completed</span>}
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
        {!done ? (
          <button
            className="btn btn--primary"
            onClick={() => actions[track.actions.lesson](lesson)}
          >
            Complete lesson (+{reward} XP)
          </button>
        ) : (
          <span className="badge badge--ok">Lesson completed</span>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Lab view
// ---------------------------------------------------------------------------

function TrackLabView({ lab, track, onBack }) {
  const { state, actions } = useApp()
  const done = !!trackState(state, track.progressKey).labs[lab.id]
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
            onClick={() => actions[track.actions.lab](lab)}
          >
            {allCorrect ? `Complete lab (+${lab.xp} XP)` : 'Answer all questions correctly to complete the lab'}
          </button>
        ) : (
          <span className="badge badge--ok">Lab complete · +{lab.xp} XP</span>
        )}
        <p className="muted security-note">{lab.safety}</p>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Challenge view
// ---------------------------------------------------------------------------

function TrackChallengeView({ challenge, track, onBack }) {
  const { state, actions } = useApp()
  const done = !!trackState(state, track.progressKey).challenges[challenge.id]
  const [selected, setSelected] = useState('')
  const [verdict, setVerdict] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  function complete() {
    if (done) return
    actions[track.actions.challenge](challenge)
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
          <span>· +{challenge.xp} XP</span>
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
            <div className="feedback feedback--wrong">Not quite. Re-read the exhibit and try another option.</div>
          )}
          {done && <div className="feedback feedback--ok">Solved — academy XP already banked.</div>}
        </article>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Roadmap
// ---------------------------------------------------------------------------

function trackStageProgress(state, track, stage) {
  const t = trackState(state, track.progressKey)
  const main = state.completedLessons || {}
  switch (stage.source.type) {
    case 'curriculum': {
      const lessons = stage.source.levels.flatMap((number) => {
        const level = LEVELS.find((l) => l.number === number)
        return level ? level.lessons : []
      })
      const current = lessons.filter((l) => main[l.id]).length
      return { label: 'main curriculum', current, total: lessons.length }
    }
    case 'lessons': {
      const lessons = track.lessonsByStage(stage.source.stage)
      const done = t.lessons || {}
      const current = lessons.filter((l) => done[l.id]).length
      return { label: track.lessonLabel, current, total: lessons.length }
    }
    case 'labs': {
      const current = countDone(t.labs)
      return { label: track.labsTabLabel, current, total: track.labs.length }
    }
    default:
      return { label: '', current: 0, total: 0 }
  }
}

function StageList({ track, selectedStage, onSelect }) {
  const { state } = useApp()
  return (
    <div className="cy-stage-list">
      {track.stages.map((s) => {
        const prog = trackStageProgress(state, track, s)
        const percent = prog.total ? Math.round((prog.current / prog.total) * 100) : 0
        const active = selectedStage === s.number
        return (
          <button
            key={s.number}
            type="button"
            className={`cy-stage${active ? ' cy-stage--active' : ''}`}
            onClick={() => onSelect(s.number)}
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
  )
}

function RoadmapBrowser({ track, selectedStage, setSelectedStage, goTab }) {
  const { state, navigate } = useApp()
  const stage = selectedStage ? track.stages.find((s) => s.number === selectedStage) : null

  return (
    <section className="cy-roadmap">
      <StageList track={track} selectedStage={selectedStage} onSelect={(n) => setSelectedStage(n)} />
      {stage && (
        <div className="cy-browser">
          <div className="cy-browser-head">
            <h3 className="section-title">Stage {stage.number} — {stage.title}</h3>
            <span className="muted">
              {stage.source.type === 'curriculum'
                ? `Levels ${stage.source.levels.join(' + ')} in the main Learn track`
                : stage.source.type === 'lessons'
                  ? track.lessonLabel
                  : track.labsTabLabel}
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

          {stage.source.type === 'lessons' && (
            <div className="lesson-list">
              {track.lessonsByStage(stage.source.stage).map((lesson) => {
                const done = !!trackState(state, track.progressKey).lessons[lesson.id]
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

          {stage.source.type === 'labs' && (
            <button className="btn btn--primary" onClick={() => goTab('labs')}>
              Open the {track.labsTabLabel} tab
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

function LabsTab({ track, openLab }) {
  const { state } = useApp()
  return (
    <section className="cy-labs">
      <p className="muted">{track.copy.labs}</p>
      <div className="cy-lab-grid">
        {track.labs.map((lab) => {
          const done = !!trackState(state, track.progressKey).labs[lab.id]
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
    </section>
  )
}

function ChallengesTab({ track, openChallenge }) {
  const { state } = useApp()
  return (
    <section className="cy-challenges">
      <p className="muted">{track.copy.challenges}</p>
      <div className="cy-challenge-grid">
        {track.challenges.map((challenge) => {
          const done = !!trackState(state, track.progressKey).challenges[challenge.id]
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

function ProjectsTab({ track }) {
  const { state, navigate } = useApp()
  const projects = ACADEMY_PROJECTS.filter((p) => p.id.startsWith(track.projectPrefix))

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
      <p className="muted">{track.copy.projects}</p>
      <div className="dbg-projects-grid">{projects.map(card)}</div>
    </section>
  )
}

function CareersTab({ track }) {
  const { navigate } = useApp()
  return (
    <section className="cy-careers">
      <p className="muted">{track.copy.careers}</p>
      <div className="cy-career-grid">
        {track.careers.map((career) => (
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
                  const stage = track.stages.find((s) => s.id === sid)
                  return stage ? (
                    <button
                      key={sid}
                      type="button"
                      className="cy-career-tag"
                      onClick={() => navigate(track.page, { stage: stage.number })}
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

export default function TrackAcademy({ track }) {
  const { state } = useApp()

  const tabs = useMemo(() => {
    const base = [
      { id: 'roadmap', label: 'Roadmap' },
      { id: 'labs', label: track.labsTabLabel },
      { id: 'challenges', label: 'Challenges' },
      { id: 'projects', label: 'Projects' },
      { id: 'careers', label: 'Careers' },
    ]
    return track.extraTab
      ? [{ id: track.extraTab.id, label: track.extraTab.label }, ...base]
      : base
  }, [track])

  const [tab, setTab] = useState(() => (track.params && track.params.tab) || 'roadmap')
  const [selectedStage, setSelectedStage] = useState(() => (track.params && track.params.stage) || null)
  const [openLessonId, setOpenLessonId] = useState(() => (track.params && track.params.lessonId) || null)
  const [openLabId, setOpenLabId] = useState(() => (track.params && track.params.lab) || null)
  const [openChallengeId, setOpenChallengeId] = useState(() => (track.params && track.params.challenge) || null)

  useEffect(() => {
    if (track.params.tab) setTab(track.params.tab)
    if (track.params.stage) setSelectedStage(track.params.stage)
    if (track.params.lessonId) setOpenLessonId(track.params.lessonId)
    if (track.params.lab) {
      setOpenLabId(track.params.lab)
      setOpenLessonId(null)
    }
    if (track.params.challenge) {
      setOpenChallengeId(track.params.challenge)
      setOpenLessonId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.params])

  const college = trackState(state, track.progressKey)
  const lessonsDone = countDone(college.lessons)

  const lesson = openLessonId ? track.lessonById(openLessonId) : null
  const lab = openLabId ? track.labs.find((l) => l.id === openLabId) || null : null
  const challenge = openChallengeId ? track.challenges.find((c) => c.id === openChallengeId) || null : null

  if (lesson) {
    return (
      <TrackLessonView
        lesson={lesson}
        track={track}
        onBack={() => {
          setOpenLessonId(null)
          setTab('roadmap')
        }}
      />
    )
  }

  if (lab) {
    return (
      <TrackLabView
        lab={lab}
        track={track}
        onBack={() => {
          setOpenLabId(null)
          setTab('labs')
        }}
      />
    )
  }

  if (challenge) {
    return (
      <TrackChallengeView
        challenge={challenge}
        track={track}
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
          <h1 className="page-title">{track.title}</h1>
          <p className="page-subtitle">{track.subtitle}</p>
        </div>
        <div className="page-head-stats">
          <span className="stat-chip">{college.xp} {track.xpLabel}</span>
          <span className="stat-chip">{lessonsDone}/{track.lessonsAll.length} lessons</span>
        </div>
      </header>

      <div className="tabbar" role="tablist">
        {tabs.map((t) => (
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
          track={track}
          selectedStage={selectedStage}
          setSelectedStage={setSelectedStage}
          goTab={(id) => setTab(id)}
        />
      )}
      {tab === 'labs' && <LabsTab track={track} openLab={(id) => setOpenLabId(id)} />}
      {tab === 'challenges' && <ChallengesTab track={track} openChallenge={(id) => setOpenChallengeId(id)} />}
      {tab === 'projects' && <ProjectsTab track={track} />}
      {tab === 'careers' && <CareersTab track={track} />}
      {track.extraTab && tab === track.extraTab.id && track.extraTab.panel({ params: track.params })}
    </div>
  )
}