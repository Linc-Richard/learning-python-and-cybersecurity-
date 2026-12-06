// Course — the structured learning path (16 stages, 38 modules).
//
// Built on the full curriculum in src/data/course: stages -> modules ->
// lessons, with per-module quizzes, prerequisites, elective career paths and
// offline search. Progress reuses the shared reducer keys (completedLessons /
// completedExercises / completedQuizzes), so XP, levels, streaks and
// achievements all flow from real activity.

import { useMemo, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import {
  STAGES,
  MODULES,
  getStage,
  getModule,
  nextLessonToStart,
  coreCompletionPercent,
  isLessonUnlocked,
  moduleMastery,
  searchCurriculum,
  courseStats,
} from '../data/course/index'
import ProgressBar from '../components/ProgressBar'
import ContentBlocks from '../components/ContentBlocks'
import CodeBlock from '../components/CodeBlock'
import { stageWorkspaceHandoff } from '../services/workspaceHandoff'
import ExerciseCard from '../components/ExerciseCard'
import { gradeChoice } from '../services/secChecker'
import { ACADEMY_INDEX_PROJECTS } from '../data/projects/index'

const PATH_UNLOCK_PERCENT = 60

// The complete learning path, presented as milestones. Stage-based milestones
// show live completion; the last three (Git, Portfolio, Capstone) are markers
// so learners always see the full road ahead.
const LEARNING_PATH = [
  { label: 'Foundations', note: 'Stage 1', stageIds: ['s1'] },
  { label: 'Intermediate', note: 'Stages 2-3 · control flow, data structures', stageIds: ['s2', 's3'] },
  { label: 'Advanced', note: 'Stages 4-7 · functions, errors, modules, OOP', stageIds: ['s4', 's5', 's6', 's7'] },
  { label: 'Real-World Python', note: 'Stages 8-9 · working with data, Pythonic code', stageIds: ['s8', 's9'] },
  { label: 'Web Development', note: 'Stage 11 and the Web & Data career path', stageIds: ['s11', 's14'] },
  { label: 'Data Analysis', note: 'Stage 8 data work and the Web & Data career path', stageIds: ['s8', 's14'] },
  { label: 'Cybersecurity', note: 'Security academy and the AI & Security career path', stageIds: ['s15'] },
  { label: 'Automation', note: 'Stages 12 and 16 · automation, CLIs, subprocess', stageIds: ['s12', 's16'] },
  { label: 'AI / ML', note: 'AI & Security career path (elective)', stageIds: ['s15'] },
  { label: 'Professional Skills', note: 'Stage 10 · type hints, testing, logging, debugging', stageIds: ['s10'] },
  { label: 'Software Engineering', note: 'Stages 10 and 13', stageIds: ['s10', 's13'] },
  { label: 'Testing', note: 'Stage 10 · unittest and testing practice', stageIds: ['s10'] },
  { label: 'Git', note: 'Guidance in stage 16; a standalone Git track is planned', stageIds: [], kind: 'git' },
  { label: 'Projects', note: `${ACADEMY_INDEX_PROJECTS.length} hands-on projects`, stageIds: [], kind: 'projects' },
  { label: 'Portfolio', note: 'Organise completed work and export a summary', stageIds: [], kind: 'portfolio' },
  { label: 'Final Capstone', note: 'Finish the course and ship a professional-grade project', stageIds: [], kind: 'capstone' },
]

function milestonePercent(milestone, state) {
  if (milestone.stageIds.length === 0) return null
  const lessons = STAGES.filter((s) => milestone.stageIds.includes(s.id)).flatMap((s) => s.modules.flatMap((m) => m.lessons || []))
  const unique = Array.from(new Map(lessons.map((l) => [l.id, l])).values())
  if (unique.length === 0) return 0
  const done = unique.filter((l) => state.completedLessons[l.id]).length
  return Math.round((done / unique.length) * 100)
}

function LearningPath() {
  const { state, navigate } = useApp()
  const comingUp = LEARNING_PATH.find((m) => {
    const pct = milestonePercent(m, state)
    return pct === null ? false : pct < 100
  })

  return (
    <section className="card">
      <div className="card-head">
        <h3>Learning path</h3>
        <span className="muted">Your full journey at a glance</span>
      </div>
      <ol className="learning-path">
        {LEARNING_PATH.map((m, i) => {
          const pct = milestonePercent(m, state)
          const isHere = comingUp && m.label === comingUp.label
          return (
            <li key={m.label} className={`learning-path-step${isHere ? ' learning-path-step--here' : ''}${pct === 100 ? ' learning-path-step--done' : ''}`}>
              {isHere && <span className="badge badge--ok" role="note">You are here</span>}
              <div className="learning-path-head">
                <span className="level-badge">{i + 1}</span>
                <span className="learning-path-label">
                  <strong>{m.label}</strong>
                  <span className="muted">{m.note}</span>
                </span>
                {pct === null ? (
                  <span className="muted learning-path-state">
                    {m.kind === 'portfolio' && <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.PORTFOLIO)}>Open</button>}
                    {m.kind === 'capstone' && <span>{coreCompletionPercent(state)}% course</span>}
                    {m.kind === 'git' && <span>Planned</span>}
                    {m.kind === 'projects' && <span>{Object.keys(state.completedProjects || {}).length}/{ACADEMY_INDEX_PROJECTS.length} done</span>}
                  </span>
                ) : (
                  <span className="learning-path-state">{pct}%</span>
                )}
              </div>
              {pct !== null && <ProgressBar value={pct} label={`Progress in ${m.label}`} />}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function CourseOverview() {
  const { state, navigate } = useApp()
  const stats = courseStats()
  const [query, setQuery] = useState('')
  const core = coreCompletionPercent(state)
  const results = useMemo(() => (query.trim() ? searchCurriculum(query, state) : null), [query, state])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Course</h2>
          <p className="muted">
            {stats.stages} stages · {stats.modules} modules · {stats.lessons} lessons · {stats.exercises} graded
            exercises — all stored locally.
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => {
          const next = nextLessonToStart(state)
          if (next) {
            const module = MODULES.find((m) => m.lessons.some((l) => l.id === next.id))
            navigate(PAGES.COURSE, { stage: module.stageId, module: module.id, lesson: next.id })
          } else {
            navigate(PAGES.PROGRESS)
          }
        }}>
          {nextLessonToStart(state) ? 'Continue course' : 'Course complete'}
        </button>
      </header>

      {query.trim() && (() => {
        const total = (results.lessons?.length || 0) + (results.exercises?.length || 0) + (results.modules?.length || 0) + (results.stages?.length || 0)
        return (
          <section className="card course-search-results">
            <div className="card-head">
              <h3>Results for “{query.trim()}”</h3>
              <span className="muted">{total} matches</span>
            </div>
            {total === 0 ? (
              <p className="muted">No matches. Try a broader term.</p>
            ) : (
              <>
                {results.lessons.map((l) => (
                  <button key={l.id} className="lesson-row" onClick={() => {
                    const module = MODULES.find((m) => m.lessons.some((x) => x.id === l.id))
                    if (module) navigate(PAGES.COURSE, { stage: module.stageId, module: module.id, lesson: l.id })
                  }}>
                    <span className="lesson-row-body">
                      <span className="lesson-row-title">{l.title}</span>
                      <span className="lesson-row-meta">{l.stageTitle} · {l.moduleTitle}</span>
                    </span>
                    <span className="lesson-row-status">Open</span>
                  </button>
                ))}
                {results.modules.map((m) => (
                  <button key={m.id} className="lesson-row" onClick={() => navigate(PAGES.COURSE, { stage: m.stageId, module: m.id })}>
                    <span className="lesson-row-body">
                      <span className="lesson-row-title">{m.title}</span>
                      <span className="lesson-row-meta">Module · {m.stageTitle}</span>
                    </span>
                    <span className="lesson-row-status">Open</span>
                  </button>
                ))}
                {results.exercises.map((e) => (
                  <button key={e.id} className="lesson-row" onClick={() => {
                    const module = MODULES.find((m) => m.lessons.some((x) => x.exercises.some((x2) => x2.id === e.id)))
                    const lesson = module && module.lessons.find((x) => x.exercises.some((x2) => x2.id === e.id))
                    if (lesson) navigate(PAGES.COURSE, { stage: module.stageId, module: module.id, lesson: lesson.id })
                  }}>
                    <span className="lesson-row-body">
                      <span className="lesson-row-title">{e.question}</span>
                      <span className="lesson-row-meta">Exercise · {e.lessonId}</span>
                    </span>
                    <span className="lesson-row-status">Open</span>
                  </button>
                ))}
              </>
            )}
          </section>
        )
      })()}

      <section className="card course-search">
        <input
          className="input"
          placeholder="Search the course… e.g. decorators, SQL, generator, requests"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </section>

      {core < PATH_UNLOCK_PERCENT && (
        <p className="muted">
          Career-path modules (Web &amp; Data, AI &amp; Security, Automation) unlock at {PATH_UNLOCK_PERCENT}% of the core
          course. You are at {core}%.
        </p>
      )}

      <LearningPath />

      <div className="level-grid">
        {STAGES.map((stage) => {
          const lessons = stage.modules.flatMap((m) => m.lessons || [])
          const done = lessons.filter((l) => state.completedLessons[l.id]).length
          const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0
          return (
            <button
              key={stage.id}
              className="level-card-link"
              onClick={() => navigate(PAGES.COURSE, { stage: stage.id })}
            >
              <div className="level-card-two">
                <div className="level-two-head">
                  <span className="level-badge">Stage {stage.number}</span>
                  <span className="level-two-count">
                    {done}/{lessons.length} lessons
                  </span>
                </div>
                <h3 className="level-two-title">
                  {stage.title} {stage.elective ? '· optional' : ''}
                </h3>
                <p className="level-two-sub">{stage.description}</p>
                <ProgressBar value={pct} label={`Progress in stage ${stage.number}`} />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Stage -> modules
// ---------------------------------------------------------------------------

function StageView({ stage }) {
  const { state, navigate } = useApp()
  const locked = stage.elective && coreCompletionPercent(state) < PATH_UNLOCK_PERCENT

  return (
    <div className="page">
      <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.COURSE)}>
        All stages
      </button>
      <header className="page-head">
        <div>
          <h2>Stage {stage.number} · {stage.title}</h2>
          <p className="muted">{stage.description}</p>
          {locked && (
            <p className="muted">This career path unlocks at {PATH_UNLOCK_PERCENT}% of the core course.</p>
          )}
        </div>
      </header>

      <div className="course-modules">
        {stage.modules.map((module) => {
          const done = module.lessons.filter((l) => state.completedLessons[l.id]).length
          const mastery = moduleMastery(module, state)
          const quizDone = module.quiz && state.completedQuizzes[module.quiz.id]
          const canOpen = locked ? false : isLessonUnlocked(module.lessons[0].id, state)
          return (
            <button
              key={module.id}
              className={`course-module-card${canOpen ? '' : ' course-module-card--locked'}`}
              onClick={() => canOpen && navigate(PAGES.COURSE, { stage: stage.id, module: module.id })}
            >
              <div className="course-module-head">
                <span className="level-badge">Module {module.stageNumber}.{module.moduleNumber}</span>
                {quizDone && <span className="badge badge--ok">Quiz passed</span>}
              </div>
              <h3 className="course-module-title">{module.title}</h3>
              <p className="muted">
                {module.lessonCount} lessons · {module.exerciseCount} exercises
                {module.quiz ? ` · ${module.quiz.title}` : ''}
              </p>
              <div className="course-module-foot">
                <ProgressBar value={mastery} label={`Mastery of ${module.title}`} />
                <span className="lesson-row-status">
                  {done}/{module.lessonCount}
                </span>
              </div>
              {module.lessons.some((l) => !isLessonUnlocked(l.id, state)) && (
                <span className="muted course-lock-note">Complete the previous module to unlock.</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Module -> lessons + quiz
// ---------------------------------------------------------------------------

function ModuleView({ stage, module }) {
  const { state, navigate } = useApp()
  const quiz = module.quiz
  const quizDone = quiz && state.completedQuizzes[quiz.id]

  return (
    <div className="page">
      <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.COURSE, { stage: stage.id })}>
        Stage {stage.number}
      </button>
      <header className="page-head">
        <div>
          <h2>Module {module.stageNumber}.{module.moduleNumber} · {module.title}</h2>
          <p className="muted">{module.description}</p>
        </div>
      </header>

      <section className="card lesson-section">
        <h3 className="section-title">Lessons</h3>

        <div className="lesson-list">
            {module.lessons.map((lesson) => {
            const completed = !!state.completedLessons[lesson.id]
            const unlocked = isLessonUnlocked(lesson.id, state)
            const bookmarked = state.bookmarks.includes(lesson.id)
            return (
              <button
                key={lesson.id}
                className={`lesson-row${completed ? ' lesson-row--done' : ''}`}
                onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id, lesson: lesson.id })}
              >
                <span className="lesson-row-num">{lesson.moduleNumber}</span>
                <span className="lesson-row-body">
                  <span className="lesson-row-title">{lesson.title}</span>
                  <span className="lesson-row-meta">
                    {lesson.minutes} min · {lesson.exercises.length} exercises
                    {bookmarked ? ' · bookmarked' : ''}
                    {!unlocked ? ' · locked' : ''}
                  </span>
                </span>
                <span className="lesson-row-status">{completed ? 'Done' : unlocked ? 'Start' : 'Locked'}</span>
              </button>
            )
          })}
        </div>
      </section>

      {quiz && (
        <section className="card lesson-section">
          <div className="card-head">
            <h3 className="section-title">{quiz.title}</h3>
            {quizDone && <span className="badge badge--ok">Passed</span>}
          </div>
          <p className="muted">{quiz.questions.length} questions · +{quiz.xp} XP when you pass.</p>
          <button
            className="btn btn--secondary"
            onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id, quiz: quiz.id })}
          >
            {quizDone ? 'Retake quiz' : 'Take the quiz'}
          </button>
        </section>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Lesson
// ---------------------------------------------------------------------------

function LessonView({ stage, module, lessonId }) {
  const { state, actions, navigate } = useApp()
  const lesson = module.lessons.find((l) => l.id === lessonId) || null
  if (!lesson) {
    return (
      <div className="page">
        <p className="muted">Lesson not found.</p>
        <button className="btn btn--primary" onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id })}>
          Back to module
        </button>
      </div>
    )
  }

  // 28: try the lesson's own example in the full coding workspace. The example
  // becomes main.py and is the file "Run Project" executes, so the learner can
  // edit, run, read errors and save it as real work.
  function tryExampleInWorkspace() {
    const example = (lesson.examples && lesson.examples[0]) || null
    const code = (example && example.code) || ''
    stageWorkspaceHandoff({
      files: { 'main.py': code },
      entry: 'main.py',
      open: 'main.py',
      source: `Lesson: ${lesson.title}`,
    })
    navigate(PAGES.WORKSPACE)
  }

  const completed = !!state.completedLessons[lesson.id]
  const bookmarked = state.bookmarks.includes(lesson.id)
  const challengeDone = !!state.miniChallengesDone[lesson.id]
  const unlocked = lesson.elective ? coreCompletionPercent(state) >= PATH_UNLOCK_PERCENT : true

  const idx = module.lessons.findIndex((l) => l.id === lesson.id)
  const prev = idx > 0 ? module.lessons[idx - 1] : null
  const next = idx < module.lessons.length - 1 ? module.lessons[idx + 1] : null

  return (
    <div className="page">
      <div className="lesson-top">
        <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id })}>
          {module.title}
        </button>
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => actions.toggleBookmark(lesson.id)}
          aria-pressed={bookmarked}
        >
          {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>

      <header className="lesson-header">
        <div className="lesson-header-meta">
          <span>Stage {stage.number} · Module {module.stageNumber}.{module.moduleNumber}</span>
          <span>· {lesson.minutes} min</span>
          {completed && <span className="badge badge--ok">Completed</span>}
        </div>
        <h2 className="lesson-title">{lesson.title}</h2>
        <button className="btn btn--ghost btn--sm" onClick={tryExampleInWorkspace} title="Open this lesson's example in the coding workspace">
          Try in Workspace
        </button>
        <p className="muted">{module.title}</p>
      </header>

      {!unlocked && (
        <section className="card callout">
          <p>This lesson belongs to a career path that unlocks at {PATH_UNLOCK_PERCENT}% of the core course.</p>
        </section>
      )}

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

      {lesson.miniChallenge && (
        <section className="card lesson-section mini-challenge">
          <h3 className="section-title">Mini challenge</h3>
          <p className="mini-challenge-prompt">{lesson.miniChallenge.prompt}</p>
          <p className="muted">Hint: {lesson.miniChallenge.hint}</p>
          {!challengeDone ? (
            <button className="btn btn--secondary" onClick={() => actions.completeMiniChallenge(lesson)}>
              Mark solved (+{lesson.miniChallenge.xp} XP)
            </button>
          ) : (
            <span className="badge badge--ok">Solved</span>
          )}
        </section>
      )}

      <section className="lesson-foot">
        {!completed ? (
          <button className="btn btn--primary" onClick={() => actions.completeLesson(lesson)}>
            Complete lesson (+50 XP)
          </button>
        ) : (
          <span className="badge badge--ok">Lesson completed</span>
        )}
        {prev && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id, lesson: prev.id })}
          >
            Previous: {prev.title}
          </button>
        )}
        {next && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id, lesson: next.id })}
          >
            Next: {next.title}
          </button>
        )}
        {!next && module.quiz && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id, quiz: module.quiz.id })}
          >
            Finish the module quiz
          </button>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

function QuizView({ stage, module, quizId }) {
  const { state, actions, navigate } = useApp()
  const quiz = module.quiz && module.quiz.id === quizId ? module.quiz : null
  const [answers, setAnswers] = useState({})
  const [graded, setGraded] = useState(false)
  const done = quiz ? !!state.completedQuizzes[quiz.id] : false

  if (!quiz) {
    return (
      <div className="page">
        <p className="muted">Quiz not found.</p>
        <button className="btn btn--primary" onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id })}>
          Back to module
        </button>
      </div>
    )
  }

  const score = quiz.questions.reduce((n, q) => n + (gradeChoice(q, answers[q.id]) ? 1 : 0), 0)
  const passed = score === quiz.questions.length

  function submit() {
    setGraded(true)
    if (passed && !done) actions.completeQuiz(quiz)
  }

  return (
    <div className="page">
      <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.COURSE, { stage: stage.id, module: module.id })}>
        {module.title}
      </button>
      <header className="page-head">
        <div>
          <h2>{quiz.title}</h2>
          <p className="muted">
            {quiz.questions.length} questions · pass all to earn +{quiz.xp} XP.
          </p>
        </div>
      </header>

      {done && <p className="badge feedback-title feedback--ok">You already passed this quiz.</p>}

      <div className="exercise-stack">
        {quiz.questions.map((question, qi) => {
          const chosen = answers[question.id ?? `q${qi}`]
          const isCorrect = gradeChoice(question, chosen)
          return (
            <section key={question.id ?? `q${qi}`} className="card lesson-section">
              <h4 className="exercise-question">{question.question}</h4>
              {question.starter && <CodeBlock code={question.starter} />}
              <div className="choice-list">
                {(question.options || []).map((option) => (
                  <button
                    key={option.id}
                    className={`choice${chosen === option.id ? ' choice--selected' : ''}`}
                    onClick={() => !graded && setAnswers({ ...answers, [question.id ?? `q${qi}`]: option.id })}
                  >
                    {option.text}
                  </button>
                ))}
              </div>
              {graded && (
                <div className={`feedback ${isCorrect ? 'feedback--ok' : 'feedback--wrong'}`}>
                  <div className="feedback-title">
                    {isCorrect ? 'Correct' : 'Not quite'}
                  </div>
                  {!isCorrect && (
                    <p className="muted">
                      Correct answer:{' '}
                      {(question.options || []).find((o) => o.id === question.answer)?.text}
                    </p>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {!graded ? (
        <button
          className="btn btn--primary"
          disabled={Object.keys(answers).length < quiz.questions.length}
          onClick={submit}
        >
          Submit quiz
        </button>
      ) : (
        <div className="feedback feedback--ok">
          <div className="feedback-title">
            {score}/{quiz.questions.length} correct — {passed ? `+${quiz.xp} XP earned` : 'keep trying!'}
          </div>
          {!passed && (
            <button className="btn btn--secondary" onClick={() => { setGraded(false); setAnswers({}) }}>
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export default function Course({ params }) {
  if (params.lesson && params.module) {
    const module = getModule(params.module)
    const stage = module ? getStage(module.stageId) : null
    if (module && stage) return <LessonView stage={stage} module={module} lessonId={params.lesson} />
  }
  if (params.quiz && params.module) {
    const module = getModule(params.module)
    const stage = module ? getStage(module.stageId) : null
    if (module && stage) return <QuizView stage={stage} module={module} quizId={params.quiz} />
  }
  if (params.module) {
    const module = getModule(params.module)
    const stage = module ? getStage(module.stageId) : null
    if (module && stage) return <ModuleView stage={stage} module={module} />
  }
  if (params.stage) {
    const stage = getStage(params.stage)
    if (stage) return <StageView stage={stage} />
  }
  return <CourseOverview />
}
