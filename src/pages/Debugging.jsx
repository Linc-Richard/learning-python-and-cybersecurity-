import { useMemo, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import {
  ALL_DEBUG_CHALLENGES,
  challengeById,
  challengesByLevel,
  DEBUG_LEVELS,
  ERROR_LIBRARY,
  LOGICAL_ENTRY,
} from '../data/debugging/index'
import { DEBUGGING_PROJECTS } from '../data/projects/index'
import { getLesson } from '../data'
import DebugChallenge from '../components/DebugChallenge'
import { CATEGORY_LABELS } from '../services/errorClassifier'

const TABS = [
  { id: 'levels', label: 'Levels' },
  { id: 'library', label: 'Error Library' },
  { id: 'projects', label: 'Debug Projects' },
]

export default function Debugging({ params }) {
  const { state, navigate, dailyDebug } = useApp()
  const openId = params && params.open
  const focusFromNav = params && params.focus

  const [tab, setTab] = useState('levels')
  const [search, setSearch] = useState(typeof focusFromNav === 'string' ? focusFromNav : '')
  const [levelFilter, setLevelFilter] = useState(0) // 0 = all

  const openChallenge = openId ? challengeById(openId) : null

  const libraryEntries = useMemo(() => ERROR_LIBRARY.concat([LOGICAL_ENTRY]), [])

  const filteredLibrary = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return libraryEntries
    return libraryEntries.filter((e) => {
      const hay = [e.kind, e.meaning, e.category, (e.topics || []).join(' '), (e.lessons || []).join(' '), e.message]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(query)
    })
  }, [search, libraryEntries])

  const searchedChallenges = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return []
    return ALL_DEBUG_CHALLENGES.filter((c) => {
      const hay = [c.title, c.summary, c.concepts.join(' '), c.errorType, c.mode, (c.lessonIds || []).join(' ')]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(query)
    })
  }, [search])

  const reviewLesson = (lessonId) => {
    const found = getLesson(lessonId)
    if (!found) return
    navigate(PAGES.LEARN, { lessonId: found.lesson.id, levelNumber: found.level.number })
  }

  if (openChallenge) {
    return (
      <div className="page">
        <DebugChallenge
          challenge={openChallenge}
          onBack={() => navigate(PAGES.DEBUGGING, {})}
          onReviewLesson={reviewLesson}
        />
      </div>
    )
  }

  const completedCount = state.debugCompleted ? Object.keys(state.debugCompleted).length : 0
  const totalChallenges = ALL_DEBUG_CHALLENGES.length

  const dailyDone = dailyDebug && dailyDebug.done

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Debugging Lab</h1>
          <p className="page-subtitle">
            ERROR → UNDERSTAND → INVESTIGATE → FIX → LEARN. Real errors, real Python, no shortcuts.
          </p>
        </div>
        <div className="page-head-stats">
          <span className="stat-chip">{completedCount}/{totalChallenges} challenges</span>
          <span className="stat-chip">{state.debugStats ? state.debugStats.debuggingXp : 0} debug XP</span>
        </div>
      </header>

      {!dailyDone && dailyDebug && dailyDebug.challenge && (
        <button className="daily-debug" type="button" onClick={() => navigate(PAGES.DEBUGGING, { open: dailyDebug.challenge.id })}>
          <span className="daily-debug-icon">☀️</span>
          <span className="daily-debug-body">
            <span className="daily-debug-title">Daily Debug</span>
            <span className="daily-debug-text">
              Today&apos;s challenge: {dailyDebug.challenge.title} · +{dailyDebug.challenge.xp} XP on completion
            </span>
          </span>
          <span className="btn btn--primary btn--sm">Start</span>
        </button>
      )}
      {dailyDone && (
        <div className="daily-debug daily-debug--done">
          <span className="daily-debug-icon">✓</span>
          <span className="daily-debug-body">
            <span className="daily-debug-title">Daily Debug complete</span>
            <span className="daily-debug-text">Come back tomorrow for the next daily challenge.</span>
          </span>
        </div>
      )}

      <div className="tabbar" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab-btn${tab === t.id ? ' tab-btn--active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'levels' && (
        <section className="dbg-levels">
          <div className="dbg-level-filter">
            <label className="muted" htmlFor="dbg-filter">
              Filter by level:
            </label>
            <select id="dbg-filter" value={levelFilter} onChange={(e) => setLevelFilter(Number(e.target.value))}>
              <option value={0}>All levels</option>
              {DEBUG_LEVELS.map((l) => (
                <option key={l.number} value={l.number}>
                  Level {l.number} — {l.title}
                </option>
              ))}
            </select>
          </div>

          {DEBUG_LEVELS.filter((l) => levelFilter === 0 || l.number === levelFilter).map((level) => {
            const challenges = challengesByLevel(level.number)
            const done = challenges.filter((c) => state.debugCompleted && state.debugCompleted[c.id]).length
            return (
              <div key={level.number} className="dbg-level-card">
                <div className="dbg-level-head">
                  <span className="dbg-level-icon">{level.icon}</span>
                  <div>
                    <h3 className="dbg-level-title">
                      Level {level.number} — {level.title}
                    </h3>
                    <p className="dbg-level-blurb muted">{level.blurb}</p>
                  </div>
                  <span className="dbg-level-count mono">{done}/{challenges.length}</span>
                </div>
                <div className="dbg-challenge-grid">
                  {challenges.map((c) => {
                    const isDone = Boolean(state.debugCompleted && state.debugCompleted[c.id])
                    const attempted = Boolean(state.debugAttempts && state.debugAttempts[c.id])
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`dbg-challenge${isDone ? ' dbg-challenge--done' : ''}`}
                        onClick={() => navigate(PAGES.DEBUGGING, { open: c.id })}
                      >
                        <div className="dbg-challenge-top">
                          <span className="dbg-challenge-xp">+{c.xp} XP</span>
                          <span className="dbg-challenge-state">{isDone ? '✓' : attempted ? '●' : ''}</span>
                        </div>
                        <h4 className="dbg-challenge-title">{c.title}</h4>
                        <p className="dbg-challenge-summary muted">{c.summary}</p>
                        <div className="dbg-challenge-tags">
                          <span className="dbg-challenge-tag">{c.difficulty}</span>
                          <span className="dbg-challenge-tag">{c.errorType || 'logical bug'}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </section>
      )}

      {tab === 'library' && (
        <section className="dbg-library">
          <div className="dbg-library-search">
            <input
              type="search"
              className="input"
              placeholder="Search errors… e.g. TypeError, IndexError, file, list, division"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="dbg-library-list">
            {filteredLibrary.map((entry) => (
              <details key={entry.kind} className="dbg-library-entry">
                <summary>
                  <span className={`dbg-library-kind mono dbg-library-kind--${entry.category}`}>{entry.kind}</span>
                  <span className="dbg-library-category">{CATEGORY_LABELS[entry.category] || entry.category}</span>
                  <span className="dbg-library-meaning">{entry.meaning}</span>
                </summary>
                <div className="dbg-library-body">
                  {entry.causes && entry.causes.length > 0 && (
                    <div className="dbg-library-block">
                      <div className="err-label">Common causes</div>
                      <ul className="err-list">
                        {entry.causes.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {entry.example && (
                    <div className="dbg-library-block">
                      <div className="err-label">Example</div>
                      <pre className="console-pre mono">{entry.example}</pre>
                    </div>
                  )}
                  {entry.strategy && entry.strategy.length > 0 && (
                    <div className="dbg-library-block">
                      <div className="err-label">Strategy</div>
                      <ol className="err-list">
                        {entry.strategy.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                  <div className="dbg-library-block">
                    <div className="err-label">Review</div>
                    <p className="dbg-library-lessons">
                      Practice: {entry.lessons && entry.lessons.length
                        ? entry.lessons.map((id) => {
                            const found = getLesson(id)
                            return (
                              <button key={id} type="button" className="btn btn--ghost btn--sm" onClick={() => reviewLesson(id)}>
                                {found ? found.lesson.title : id}
                              </button>
                            )
                          })
                        : 'skip'}
                    </p>
                  </div>
                </div>
              </details>
            ))}
            {filteredLibrary.length === 0 && <p className="muted">No error entries match “{search}”.</p>}
          </div>

          {search.trim() && searchedChallenges.length > 0 && (
            <div className="dbg-search-results">
              <h3 className="dbg-search-title">Challenges about “{search}”</h3>
              <div className="dbg-challenge-grid">
                {searchedChallenges.map((c) => (
                  <button key={c.id} type="button" className="dbg-challenge" onClick={() => navigate(PAGES.DEBUGGING, { open: c.id })}>
                    <div className="dbg-challenge-top">
                      <span className="dbg-challenge-xp">+{c.xp} XP</span>
                      <span className="dbg-challenge-state">{state.debugCompleted && state.debugCompleted[c.id] ? '✓' : ''}</span>
                    </div>
                    <h4 className="dbg-challenge-title">{c.title}</h4>
                    <p className="dbg-challenge-summary muted">{c.summary}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'projects' && (
        <section className="dbg-projects">
          <p className="muted">
            Broken real-world programs. Each one reuses the project system: hit the test failure, read the
            explanation, review the lesson, and retry — all without leaving the workspace.
          </p>
          <div className="dbg-projects-grid">
            {DEBUGGING_PROJECTS.map((project) => {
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
                    {status === 'new' ? 'Open broken project' : 'Continue debugging'}
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}