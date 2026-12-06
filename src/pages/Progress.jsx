import { useMemo } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import { LEVELS, getExercise, allExercises, getLesson } from '../data'
import { ALL_DEBUG_CHALLENGES } from '../data/debugging/index'
import { CATEGORY_LABELS } from '../services/errorClassifier'
import ProgressBar from '../components/ProgressBar'
import StatCard from '../components/StatCard'
import { timeAgo } from '../utils/dates'

export default function Progress() {
  const { state, streak, levelInfo, navigate } = useApp()

  const stats = useMemo(() => {
    const lessons = Object.keys(state.completedLessons).length
    const exercises = Object.keys(state.completedExercises).length
    const projects = Object.keys(state.completedProjects).length
    const attempted = Object.keys(state.activityDays).length
    return { lessons, exercises, projects, daysActive: attempted }
  }, [state])

  const topicMastery = useMemo(() => {
    const groups = {}
    for (const exerciseId of Object.keys(state.attempts || {})) {
      const meta = getExercise(exerciseId)
      const att = state.attempts[exerciseId]
      const label = meta ? meta.lesson.title : exerciseId
      if (!groups[label]) groups[label] = { topic: label, total: 0, correct: 0, level: meta ? meta.level.number : 0 }
      groups[label].total += att.total
      groups[label].correct += att.correct
    }
    const list = Object.values(groups).map((g) => ({
      ...g,
      score: g.total > 0 ? Math.round((g.correct / g.total) * 100) : 0,
    }))
    list.sort((a, b) => a.score - b.score)
    return list
  }, [state])

  const weakTopics = topicMastery.filter((t) => t.score < 50 && t.total > 0)

  const totalExercises = useMemo(() => allExercises().length, [])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Progress</h2>
          <p className="muted">Everything is tracked locally on this device.</p>
        </div>
      </header>

      <section className="stats-row">
        <StatCard label="Lessons completed" value={`${stats.lessons}/${LEVELS.reduce((n, l) => n + l.lessons.length, 0)}`} />
        <StatCard label="Exercises solved" value={`${stats.exercises}/${totalExercises}`} tone="accent" />
        <StatCard label="Projects done" value={stats.projects} />
        <StatCard label="Day streak" value={`${streak}d`} tone="streak" />
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Level {levelInfo.level} · {levelInfo.current}/{levelInfo.needed} XP</h3>
          <span className="muted">Total XP: {state.xp}</span>
        </div>
        <ProgressBar value={levelInfo.progress} label="XP progress" />
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Topics mastered</h3>
        </div>
        {topicMastery.length === 0 ? (
          <p className="muted">Attempt some exercises to build your mastery map.</p>
        ) : (
          <div className="topic-list">
            {topicMastery.map((t) => (
              <div key={t.topic} className="topic-row">
                <div className="topic-detail">
                  <span className="topic-name">{t.topic}</span>
                  <span className="topic-meta">
                    {t.correct}/{t.total} correct · Level {t.level}
                  </span>
                </div>
                <div className="topic-bar">
                  <ProgressBar value={t.score} max={100} label={`${t.topic} mastery`} />
                </div>
                <span className="topic-score">{t.score}%</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Weak topics</h3>
        </div>
        {weakTopics.length === 0 ? (
          <p className="muted">No weak topics yet — keep practicing to reveal them.</p>
        ) : (
          <ul className="weak-list">
            {weakTopics.map((t) => (
              <li key={t.topic}>
                <span>{t.topic}</span>
                <span className="badge badge--warn">{t.score}%</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Debugging</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.DEBUGGING, {})}>
            Open Debugging Lab
          </button>
        </div>
        <div className="stats-row">
          <StatCard label="Bugs fixed" value={state.debugStats.challengesCompleted} />
          <StatCard label="Debug attempts" value={state.debugStats.attempts} tone="accent" />
          <StatCard label="Hints used" value={state.debugStats.hintsUsed} />
          <StatCard label="Daily Debugs" value={state.debugStats.dailyCompleted} tone="streak" />
        </div>

        {Object.keys(state.debugStats.errorCategories || {}).length > 0 && (
          <div className="err-category-bars">
            {Object.entries(state.debugStats.errorCategories).map(([cat, n]) => (
              <div key={cat} className="err-category-row">
                <span className="err-category-name">{CATEGORY_LABELS[cat] || cat}</span>
                <span className="err-category-bar">
                  <span
                    className={`err-category-fill err-category-fill--${cat}`}
                    style={{ width: `${Math.min(100, n * 6)}%` }}
                  />
                </span>
                <span className="err-category-count mono">{n}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Weak error areas</h3>
        </div>
        {Object.keys(state.debugFailures || {}).length === 0 ? (
          <p className="muted">No failed debug attempts yet — run the Debugging Lab to reveal weak areas.</p>
        ) : (
          <ul className="weak-list">
            {Object.entries(state.debugFailures)
              .sort((a, b) => b[1] - a[1])
              .map(([kind, count]) => {
                const lessonId = lessonForKind(kind)
                const found = lessonId ? getLesson(lessonId) : null
                const practiceChallenge = ALL_DEBUG_CHALLENGES.find((c) => c.errorType === kind)
                return (
                  <li key={kind} className="weak-area">
                    <div className="weak-area-main">
                      <span className="mono">{kind}</span>
                      <span className="badge badge--warn">failed {count}×</span>
                    </div>
                    <div className="weak-area-actions">
                      {found && (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => navigate(PAGES.LEARN, { lessonId: found.lesson.id, levelNumber: found.level.number })}
                        >
                          Review {found.lesson.title}
                        </button>
                      )}
                      {practiceChallenge && (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => navigate(PAGES.DEBUGGING, { open: practiceChallenge.id })}
                        >
                          Practice again
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Level completion</h3>
        </div>
        <div className="level-progress-list">
          {LEVELS.map((level) => {
            const done = level.lessons.filter((l) => state.completedLessons[l.id]).length
            const percent = Math.round((done / level.lessons.length) * 100)
            return (
              <div key={level.number} className="level-progress-row">
                <span className="level-progress-name">
                  Level {level.number} — {level.title}
                </span>
                <ProgressBar value={percent} max={100} label={`Level ${level.number} completion`} />
                <span className="level-progress-count">{done}/{level.lessons.length}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Cybersecurity Academy</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.CYBERSECURITY, {})}>
            Open the Academy
          </button>
        </div>
        <div className="stats-row">
          <StatCard label="Academy XP" value={state.secProgress.xp} tone="accent" />
          <StatCard label="Lessons" value={Object.keys(state.secProgress.lessons || {}).length} />
          <StatCard label="Commands practiced" value={Object.keys(state.secProgress.commands || {}).length} />
          <StatCard label="Labs complete" value={Object.keys(state.secProgress.labs || {}).length} tone="streak" />
        </div>
        <div className="stats-row">
          <StatCard label="Tools explored" value={Object.keys(state.secProgress.tools || {}).length} />
          <StatCard label="Challenges solved" value={Object.keys(state.secProgress.challenges || {}).length} />
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Web Development Academy</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.WEBDEV, {})}>
            Open the Academy
          </button>
        </div>
        <div className="stats-row">
          <StatCard label="Academy XP" value={state.webProgress.xp} tone="accent" />
          <StatCard label="Lessons" value={Object.keys(state.webProgress.lessons || {}).length} />
          <StatCard label="Labs complete" value={Object.keys(state.webProgress.labs || {}).length} />
          <StatCard label="Challenges solved" value={Object.keys(state.webProgress.challenges || {}).length} tone="streak" />
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Data Analysis Academy</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.DATA, {})}>
            Open the Academy
          </button>
        </div>
        <div className="stats-row">
          <StatCard label="Academy XP" value={state.dataProgress.xp} tone="accent" />
          <StatCard label="Lessons" value={Object.keys(state.dataProgress.lessons || {}).length} />
          <StatCard label="Labs complete" value={Object.keys(state.dataProgress.labs || {}).length} />
          <StatCard label="Challenges solved" value={Object.keys(state.dataProgress.challenges || {}).length} tone="streak" />
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Recent activity</h3>
        </div>
        {state.activityLog.length === 0 ? (
          <p className="muted">Nothing yet — start learning!</p>
        ) : (
          <ul className="activity-list">
            {state.activityLog.slice(0, 20).map((entry) => (
              <li key={entry.at} className="activity-item">
                <div className="activity-body">
                  <div className="activity-title">{entry.title}</div>
                  <div className="activity-meta">{timeAgo(entry.at)} · {entry.detail}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

// Deterministic curriculum mapping for weak-error review recommendations.
function lessonForKind(kind) {
  const map = {
    NameError: 'l1-3-variables-and-naming',
    UnboundLocalError: 'l4-2-arguments-and-scope',
    TypeError: 'l1-4-data-types',
    ValueError: 'l1-5-input-and-type-conversion',
    IndexError: 'l3-3-indexing-and-slicing',
    KeyError: 'l3-2-sets-and-dictionaries',
    AttributeError: 'l3-1-lists-and-tuples',
    ZeroDivisionError: 'l1-6-operators',
    SyntaxError: 'l1-1-what-is-python',
    IndentationError: 'l2-1-if-elif-else',
    FileNotFoundError: 'l5-1-reading-and-writing-files',
    ImportError: 'l6-1-modules-and-imports',
    ModuleNotFoundError: 'l6-1-modules-and-imports',
    PermissionError: 'l5-1-reading-and-writing-files',
    RecursionError: 'l4-1-functions-basics',
    Timeout: 'l2-3-while-loops',
  }
  return map[kind] || null
}