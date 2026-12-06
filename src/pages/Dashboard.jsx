import { useApp, PAGES } from '../context/AppContext'
import { LEVELS } from '../data'
import { nextLessonToStart, coreCompletionPercent } from '../data/course/index'
import ProgressBar from '../components/ProgressBar'
import StatCard from '../components/StatCard'
import { timeAgo, todayStr } from '../utils/dates'

const ACTIVITY_LABELS = {
  lesson: 'Lesson',
  exercise: 'Exercise',
  retry: 'Exercise',
  challenge: 'Challenge',
  project: 'Project',
  milestone: 'Milestone',
  debug: 'Debug',
}

export default function Dashboard() {
  const { state, streak, levelInfo, continueLearning, continueProject, achievements, dailyDebug, navigate } = useApp()

  const lessonsDone = Object.keys(state.completedLessons).length
  const exercisesDone = Object.keys(state.completedExercises).length
  const projectsDone = Object.keys(state.completedProjects).length
  const next = continueLearning(LEVELS)
  const activeProject = continueProject()
  const courseNext = nextLessonToStart(state)
  const courseCore = coreCompletionPercent(state)
  const isFresh = lessonsDone === 0 && exercisesDone === 0

  const sec = state.secProgress || { lessons: {}, commands: {}, tools: {}, labs: {}, challenges: {}, xp: 0 }
  const secLessons = Object.keys(sec.lessons).length

  const web = state.webProgress || { lessons: {}, labs: {}, challenges: {}, xp: 0 }
  const data = state.dataProgress || { lessons: {}, labs: {}, challenges: {}, xp: 0 }
  const webLessonsTotal = Object.keys(web.lessons).length
  const dataLessonsTotal = Object.keys(data.lessons).length

  const unlockedPreview = achievements.slice(0, 4)
  const recentActivity = state.activityLog.slice(0, 6)
  const today = todayStr()
  const doneToday = state.activityLog.filter((e) => e.at && String(e.at).startsWith(today)).length
  const DAILY_GOAL = 3
  const goal = Math.min(100, Math.round((doneToday / DAILY_GOAL) * 100))

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h2 className="hero-title">{isFresh ? 'Welcome to PythonNexus' : 'Welcome back'}</h2>
          <p className="hero-text">
            {isFresh
              ? 'Your offline path from absolute beginner to advanced Python developer starts here. No account, no internet needed.'
              : 'Keep the streak alive — progress is saved locally on this device.'}
          </p>
          {next && (
            <div className="hero-actions">
              <button
                className="btn btn--primary btn--lg"
                onClick={() => navigate(PAGES.LEARN, { lessonId: next.lesson.id, levelNumber: next.level.number })}
              >
                Continue learning: {next.lesson.title}
              </button>
            </div>
          )}
        </div>

        <div className="level-card">
          <div className="level-card-head">
            <span className="level-number">Level {levelInfo.level}</span>
            {levelInfo.maxed ? (
              <span className="level-status">Maxed out</span>
            ) : (
              <span className="level-xp">
                {levelInfo.current} / {levelInfo.needed} XP
              </span>
            )}
          </div>
          <div className="level-progress">
            <ProgressBar value={levelInfo.progress} label="XP progress toward next level" />
          </div>
          <div className="level-card-footer">
            <span>Total XP: {state.xp}</span>
            <span>Streak: {streak} day{streak === 1 ? '' : 's'}</span>
          </div>
        </div>
      </section>

      <section className="stats-row">
        <StatCard label="Lessons completed" value={lessonsDone} sub={`${LEVELS.length} levels of content`} />
        <StatCard label="Exercises solved" value={exercisesDone} tone="accent" sub="counted once each" />
        <StatCard label="Projects done" value={projectsDone} sub="build real programs" />
        <StatCard label="Day streak" value={`${streak}d`} tone="streak" sub="keep it alive daily" />
        <StatCard label="Daily goal" value={`${doneToday}/${DAILY_GOAL}`} sub={goal >= 100 ? 'goal reached — excellent' : `${goal}% towards your plan today`} />
      </section>

      {dailyDebug && !dailyDebug.done && dailyDebug.challenge && (
        <section className="card">
          <button
            className="continue-project-body"
            type="button"
            onClick={() => navigate(PAGES.DEBUGGING, { open: dailyDebug.challenge.id })}
          >
            <div className="continue-project-body">
              <div className="continue-project-info">
                <div className="continue-project-label">Daily Debug</div>
                <div className="continue-project-title">{dailyDebug.challenge.title}</div>
                <div className="continue-project-meta muted">
                  Solve today&apos;s challenge for +{dailyDebug.challenge.xp} XP. Reaches the Daily Defender
                  achievement.
                </div>
              </div>
              <span className="btn btn--primary">Start</span>
            </div>
          </button>
        </section>
      )}

      <section className="card continue-project">
        <button
          className="continue-project-body"
          type="button"
          onClick={() => navigate(PAGES.COURSE, {})}
        >
          <div className="continue-project-info">
            <div className="continue-project-label">Structured Course</div>
            <div className="continue-project-title">
              {courseNext ? `Next: ${courseNext.title}` : 'Course complete — every path finished'}
            </div>
            <div className="continue-project-meta muted">
              16 stages · 113 lessons · {courseCore}% of the core path complete. Prerequisite-gated
              modules and career-path electives, with graded exercises and module quizzes.
            </div>
          </div>
          <span className="btn btn--primary">{courseNext ? 'Continue' : 'Review'}</span>
        </button>
      </section>

      <section className="card continue-project">
        <button
          className="continue-project-body"
          type="button"
          onClick={() => navigate(PAGES.CYBERSECURITY, {})}
        >
          <div className="continue-project-info">
            <div className="continue-project-label">Cybersecurity Academy</div>
            <div className="continue-project-title">
              {secLessons === 0 ? 'Start the offensive-free defensive track' : `${secLessons} academy lessons · ${sec.xp} security XP`}
            </div>
            <div className="continue-project-meta muted">
              Real-World Python (files, JSON, SQLite, CLI, regex, networking) plus security labs, terminal
              drills and tool training — all on your own machine.
            </div>
          </div>
          <span className="btn btn--primary">{secLessons === 0 ? 'Start' : 'Continue'}</span>
        </button>
      </section>

      <section className="card continue-project">
        <button
          className="continue-project-body"
          type="button"
          onClick={() => navigate(PAGES.WEBDEV, {})}
        >
          <div className="continue-project-info">
            <div className="continue-project-label">Web Development Academy</div>
            <div className="continue-project-title">
              {webLessonsTotal === 0 ? 'Start the web developer track' : `${webLessonsTotal} web lessons · ${web.xp} web XP`}
            </div>
            <div className="continue-project-meta muted">
              How the web works, HTML, CSS, JavaScript, Flask, FastAPI, SQLite and REST APIs — every page,
              lab and challenge offline on localhost.
            </div>
          </div>
          <span className="btn btn--primary">{webLessonsTotal === 0 ? 'Start' : 'Continue'}</span>
        </button>
      </section>

      <section className="card continue-project">
        <button
          className="continue-project-body"
          type="button"
          onClick={() => navigate(PAGES.DATA, {})}
        >
          <div className="continue-project-info">
            <div className="continue-project-label">Data Analysis Academy</div>
            <div className="continue-project-title">
              {dataLessonsTotal === 0 ? 'Start the data analyst track' : `${dataLessonsTotal} data lessons · ${data.xp} data XP`}
            </div>
            <div className="continue-project-meta muted">
              Data structures, CSV and JSON, NumPy and Pandas concepts, cleaning, exploration, visualization
              and statistics — plus the in-browser Data Explorer on bundled datasets.
            </div>
          </div>
          <span className="btn btn--primary">{dataLessonsTotal === 0 ? 'Start' : 'Continue'}</span>
        </button>
      </section>

      {activeProject && !activeProject.project.completed && (
        <section className="card continue-project">
          <div className="continue-project-body">
            <div className="continue-project-info">
              <div className="continue-project-label">Continue your project</div>
              <div className="continue-project-title">{activeProject.project.title}</div>
              <div className="continue-project-meta muted">
                <span className={`badge badge--tier badge--tier-${activeProject.project.tier}`}>
                  {activeProject.project.tier}
                </span>
                <span>
                  Milestone {Object.keys(activeProject.progress.milestonesDone || {}).length + 1} of{' '}
                  {activeProject.project.milestones.length} ·{' '}
                  {Math.round(
                    (Object.keys(activeProject.progress.milestonesDone || {}).length /
                      activeProject.project.milestones.length) *
                      100,
                  )}
                  %
                </span>
              </div>
            </div>
            <button
              className="btn btn--primary"
              onClick={() => navigate(PAGES.PROJECTS, { projectId: activeProject.project.id, view: 'workspace' })}
            >
              Open project
            </button>
          </div>
        </section>
      )}

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h3>Recent activity</h3>
          </div>
          {recentActivity.length === 0 ? (
            <p className="muted">Your activity will show up here as you learn.</p>
          ) : (
            <ul className="activity-list">
              {recentActivity.map((entry) => (
                <li key={entry.at} className="activity-item">
                  <span className="activity-icon">{ACTIVITY_LABELS[entry.icon] || entry.icon}</span>
                  <div className="activity-body">
                    <div className="activity-title">{entry.title}</div>
                    <div className="activity-meta">{timeAgo(entry.at)} · {entry.detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Achievements</h3>
            <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.ACHIEVEMENTS)}>
              View all
            </button>
          </div>
          <div className="achievement-preview">
            {unlockedPreview.map((a) => (
              <div key={a.id} className={`achevo-card${a.unlocked ? ' achevo-card--unlocked' : ''}`}>
                <span className="achevo-dot" title={a.unlocked ? 'Unlocked' : 'Locked'} />
                <div className="achevo-name">{a.name}</div>
              </div>
            ))}
          </div>
          <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.PROGRESS)}>
            See your progress report
          </button>
        </section>
      </div>
    </div>
  )
}