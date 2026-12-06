import { useApp, PAGES } from '../context/AppContext'
import { LEVELS, PROJECT_LEVEL, getLesson } from '../data'
import ProgressBar from '../components/ProgressBar'
import ContentBlocks from '../components/ContentBlocks'
import CodeBlock from '../components/CodeBlock'
import ExerciseCard from '../components/ExerciseCard'

function LevelCard({ level, progress, done }) {
  const { navigate } = useApp()
  return (
    <button className="level-card-link" onClick={() => navigate(PAGES.LEARN, { levelNumber: level.number })}>
      <div className="level-card-two">
        <div className="level-two-head">
          <span className="level-badge">Level {level.number}</span>
          <span className="level-two-count">
            {done}/{level.lessons.length} lessons
          </span>
        </div>
        <h3 className="level-two-title">{level.title}</h3>
        <p className="level-two-sub">{level.subtitle}</p>
        <ProgressBar value={progress} label={`Progress in level ${level.number}`} />
      </div>
    </button>
  )
}

function LevelsList() {
  const { state } = useApp()
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Learn</h2>
          <p className="muted">Work through the levels in order — each lesson builds on the last.</p>
        </div>
      </header>
      <div className="level-grid">
        {LEVELS.map((level) => {
          const done = level.lessons.filter((l) => state.completedLessons[l.id]).length
          const progress = Math.round((done / level.lessons.length) * 100)
          return <LevelCard key={level.number} level={level} progress={progress} done={done} />
        })}
        <button className="level-card-link" onClick={() => navigate(PAGES.PROJECTS)}>
          <div className="level-card-two">
            <div className="level-two-head">
              <span className="level-number badge-strong">Level {PROJECT_LEVEL.number}</span>
              <span className="level-two-count">{'18 projects'}</span>
            </div>
            <h3 className="level-two-title">{PROJECT_LEVEL.title}</h3>
            <p className="level-two-sub">{PROJECT_LEVEL.subtitle}</p>
          </div>
        </button>
      </div>
    </div>
  )
}

function LevelView({ level }) {
  const { state, navigate } = useApp()
  const done = level.lessons.filter((l) => state.completedLessons[l.id]).length

  return (
    <div className="page">
      <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.LEARN)}>
        All levels
      </button>
      <header className="page-head">
        <div>
          <h2>Level {level.number} · {level.title}</h2>
          <p className="muted">{level.description}</p>
          <p className="muted">
            {done} of {level.lessons.length} lessons complete
          </p>
        </div>
      </header>
      <div className="lesson-list">
        {level.lessons.map((lesson) => {
          const completed = !!state.completedLessons[lesson.id]
          const bookmarked = state.bookmarks.includes(lesson.id)
          return (
            <button
              key={lesson.id}
              className={`lesson-row${completed ? ' lesson-row--done' : ''}`}
              onClick={() => navigate(PAGES.LEARN, { lessonId: lesson.id, levelNumber: level.number })}
            >
              <span className="lesson-row-num">{lesson.number}</span>
              <span className="lesson-row-body">
                <span className="lesson-row-title">{lesson.title}</span>
                <span className="lesson-row-meta">
                  {lesson.minutes} min · {lesson.exercises.length} exercises
                  {bookmarked ? ' · bookmarked' : ''}
                </span>
              </span>
              <span className="lesson-row-status">{completed ? 'Done' : 'Start'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function LessonView({ lessonId, levelNumber }) {
  const { state, actions, navigate } = useApp()
  const found = getLesson(lessonId)
  if (!found) {
    return (
      <div className="page">
        <p className="muted">Lesson not found.</p>
        <button className="btn btn--primary" onClick={() => navigate(PAGES.LEARN)}>
          Back to Learn
        </button>
      </div>
    )
  }

  const { lesson, level } = found
  const completed = !!state.completedLessons[lesson.id]
  const bookmarked = state.bookmarks.includes(lesson.id)
  const challengeDone = !!state.miniChallengesDone[lesson.id]

  const levelIndex = LEVELS.findIndex((l) => l.number === level.number)
  const lessonIndex = level.lessons.findIndex((l) => l.id === lesson.id)
  const prevLesson = lessonIndex > 0 ? level.lessons[lessonIndex - 1] : null
  const nextLesson = lessonIndex < level.lessons.length - 1 ? level.lessons[lessonIndex + 1] : null

  return (
    <div className="page">
      <div className="lesson-top">
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => navigate(PAGES.LEARN, { levelNumber: level.number })}
        >
          Level {level.number}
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
          <span>Level {level.number} · Lesson {lesson.number}</span>
          <span>· {lesson.minutes} min</span>
          {completed && <span className="badge badge--ok">Completed</span>}
        </div>
        <h2 className="lesson-title">{lesson.title}</h2>
        <p className="muted">{level.title}</p>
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
        {nextLesson && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.LEARN, { lessonId: nextLesson.id, levelNumber: level.number })}
          >
            Next: {nextLesson.title}
          </button>
        )}
        {!nextLesson && level.number < 9 && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.LEARN, { levelNumber: level.number + 1 })}
          >
            Next level
          </button>
        )}
        {!nextLesson && prevLesson && (
          <button
            className="btn btn--ghost"
            onClick={() => navigate(PAGES.LEARN, { lessonId: prevLesson.id, levelNumber: level.number })}
          >
            Previous: {prevLesson.title}
          </button>
        )}
      </section>
    </div>
  )
}

export default function Learn({ params }) {
  if (params.lessonId) {
    return <LessonView lessonId={params.lessonId} levelNumber={params.levelNumber} />
  }
  if (params.levelNumber) {
    const level = LEVELS.find((l) => l.number === Number(params.levelNumber))
    if (!level) return <LevelsList />
    return <LevelView level={level} />
  }
  return <LevelsList />
}