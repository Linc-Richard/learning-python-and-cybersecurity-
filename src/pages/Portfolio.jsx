import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { STAGES, stageMastery } from '../data/course/index'
import { projectById } from '../data/projects/index'
import { APP_NAME, APP_VERSION } from '../services/appInfo'

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime || 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function summaryLine(state, levelInfo, streak) {
  return {
    app: APP_NAME,
    version: APP_VERSION,
    displayName: (state.profile && state.profile.displayName) || '',
    level: levelInfo.level,
    xp: state.xp,
    streakDays: streak,
    lessons: Object.keys(state.completedLessons || {}).length,
    exercises: Object.keys(state.completedExercises || {}).length,
    quizzes: Object.keys(state.completedQuizzes || {}).length,
    projects: Object.keys(state.completedProjects || {}).length,
    debugChallenges: state.debugStats ? state.debugStats.challengesCompleted : 0,
    webLessons: Object.keys((state.webProgress || {}).lessons || {}).length,
    dataLessons: Object.keys((state.dataProgress || {}).lessons || {}).length,
    secLessons: Object.keys((state.secProgress || {}).lessons || {}).length,
    notes: (state.notes || []).length,
    achievementsUnlocked: 0, // filled below
  }
}

export default function Portfolio() {
  const { state, levelInfo, streak, achievements, achievedCount } = useApp()

  const data = useMemo(() => {
    const summary = summaryLine(state, levelInfo, streak)
    summary.achievementsUnlocked = achievedCount

    const projects = Object.keys(state.completedProjects || {}).map((id) => {
      const meta = projectById(id)
      const tags = (state.projectTags || {})[id] || {}
      return {
        id,
        title: meta ? meta.title : id,
        tier: tags.tier || (meta && meta.tier) || 'unknown',
        concepts: tags.concepts || (meta && meta.concepts) || [],
        completedAt: (state.completedProjects || {})[id],
      }
    })

    const skills = STAGES.map((stage) => {
      const mastery = stageMastery(stage, state)
      return {
        id: stage.id,
        title: stage.title,
        completion: typeof mastery === 'number' ? mastery : 0,
      }
    })

    const achievementsList = achievements.filter((a) => a.unlocked).map((a) => ({
      id: a.id,
      name: a.name,
      description: a.description,
      unlockedAt: a.unlockedAt || null,
    }))

    return { summary, projects, skills, achievementsList }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, levelInfo, streak, achievedCount])

  function buildMarkdown() {
    const lines = []
    const { summary, projects, skills, achievementsList } = data
    lines.push(`# ${summary.displayName || 'Python developer'} — learning portfolio`)
    lines.push(``)
    lines.push(`_Exported from ${APP_NAME} v${APP_VERSION}._`)
    lines.push(``)
    lines.push(`- Level ${summary.level} · ${summary.xp} XP · ${summary.streakDays}-day streak`)
    lines.push(`- ${summary.lessons} lessons, ${summary.exercises} exercises, ${summary.quizzes} quizzes completed`)
    lines.push(`- ${summary.projects} projects completed · ${summary.debugChallenges} debugging challenges`)
    lines.push(`- ${summary.webLessons} web lessons, ${summary.dataLessons} data lessons, ${summary.secLessons} security lessons`)
    if (summary.achievementsUnlocked) lines.push(`- ${summary.achievementsUnlocked} achievements unlocked`)
    lines.push(``)
    lines.push(`## Roadmap mastery`)
    lines.push(``)
    for (const s of skills) lines.push(`- ${s.title}: ${s.completion}%`)
    lines.push(``)
    if (projects.length) {
      lines.push(`## Completed projects`)
      lines.push(``)
      for (const p of projects) {
        lines.push(`- **${p.title}** (${p.tier}) — concepts: ${p.concepts.join(', ') || 'n/a'}`)
      }
      lines.push(``)
    }
    if (achievementsList.length) {
      lines.push(`## Achievements`)
      lines.push(``)
      for (const a of achievementsList) lines.push(`- ${a.name} — ${a.description}`)
      lines.push(``)
    }
    lines.push(`> These items reflect work completed inside ${APP_NAME} for practice and learning.`)
    lines.push(`> ${APP_NAME} does not issue diplomas or certifications.`)
    return lines.join('\n')
  }

  function exportMarkdown() {
    download(`${APP_NAME.toLowerCase()}-portfolio.md`, buildMarkdown(), 'text/markdown')
  }

  function exportJson() {
    download(
      `${APP_NAME.toLowerCase()}-portfolio.json`,
      JSON.stringify(
        { app: APP_NAME, version: APP_VERSION, exportedAt: new Date().toISOString(), ...data },
        null,
        2,
      ),
      'application/json',
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Portfolio</h2>
          <p className="muted">
            A summary of your completed work, skills and achievements. Export it to share.
          </p>
        </div>
        <div className="setting-actions">
          <button className="btn btn--secondary" onClick={exportMarkdown}>
            Export Markdown
          </button>
          <button className="btn btn--ghost" onClick={exportJson}>
            Export JSON
          </button>
        </div>
      </header>

      <section className="card">
        <div className="card-head"><h3>Profile</h3></div>
        <div className="level-grid">
          <div className="card-inline"><strong>{data.summary.level}</strong><span className="muted">Level</span></div>
          <div className="card-inline"><strong>{data.summary.xp}</strong><span className="muted">XP</span></div>
          <div className="card-inline"><strong>{data.summary.streakDays}d</strong><span className="muted">Streak</span></div>
          <div className="card-inline"><strong>{data.summary.projects}</strong><span className="muted">Projects</span></div>
        </div>
        <p className="muted">
          {data.summary.lessons} lessons · {data.summary.exercises} exercises · {data.summary.quizzes} quizzes ·
          {data.summary.debugChallenges} debugging challenges · {data.summary.achievementsUnlocked} achievements
        </p>
      </section>

      <section className="card">
        <div className="card-head"><h3>Roadmap mastery</h3></div>
        <div className="course-module-grid">
          {data.skills.map((s) => (
            <div key={s.id} className="card-inline">
              <div className="module-row-title">{s.title}</div>
              <div className="progress-bar" aria-label={`${s.title} progress`}>
                <div className="progress-bar-fill" style={{ width: `${Math.min(100, s.completion)}%` }} />
              </div>
              <span className="muted">{s.completion}%</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>Completed projects</h3></div>
        {data.projects.length === 0 && <p className="muted">No projects completed yet — start one in Projects.</p>}
        {data.projects.map((p) => (
          <div key={p.id} className="lesson-row">
            <span className="lesson-row-body">
              <span className="lesson-row-title">{p.title}</span>
              <span className="lesson-row-meta">Tier {p.tier} · {p.concepts.join(', ') || 'no concepts tagged'}</span>
            </span>
            <span className="lesson-row-status">Done</span>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-head"><h3>Achievements</h3></div>
        {data.achievementsList.length === 0 && <p className="muted">Nothing unlocked yet.</p>}
        <div className="course-module-grid">
          {data.achievementsList.map((a) => (
            <div key={a.id} className="card-inline">
              <div className="module-row-title">{a.name}</div>
              <span className="muted">{a.description}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <p className="muted">
          The items above reflect work you completed inside {APP_NAME}. {APP_NAME} is a learning tool and
          does not issue diplomas or certifications — export only as evidence of your practice.
        </p>
      </section>
    </div>
  )
}