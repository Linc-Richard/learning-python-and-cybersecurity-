import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { python, EXECUTION_STATUS } from '../services/pythonRunner'
import { APP_NAME, APP_VERSION } from '../services/appInfo'

const STEPS = 5

const STARTING_POINTS = [
  { id: 'beginner', label: 'Beginner', hint: 'Start at the very beginning of the Foundations stage.' },
  { id: 'intermediate', label: 'Intermediate', hint: 'Skip the first few basics and dive into control flow and functions.' },
  { id: 'advanced', label: 'Advanced', hint: 'Jump straight into classes, files and real-world projects.' },
]

export default function FirstRun() {
  const { state, actions, theme, toggleTheme } = useApp()
  const [step, setStep] = useState(0)
  const [displayName, setDisplayName] = useState('')
  const [startingPoint, setStartingPoint] = useState(STARTING_POINTS[0].id)
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState(null)
  const nameRef = useRef(null)

  if (state.profile && state.profile.onboarded) return null

  const finishing = step >= STEPS - 1

  function finish() {
    actions.saveProfile({
      displayName: (displayName || '').trim(),
      startingPoint,
      onboarded: true,
      onboardedAt: new Date().toISOString(),
    })
  }

  async function testPython() {
    const status = await python.probe()
    if (status !== EXECUTION_STATUS.READY) {
      setRunResult({ ok: false, message: `Python execution is not connected yet. Start the local service (python_service\\start_python_service.bat) and try again.` })
      return
    }
    setRunning(true)
    const result = await python.run('print("Python works!")')
    setRunResult(result.ok ? { ok: true, message: 'Python execution works. Your code runs locally.' } : { ok: false, message: 'Execution failed — see the message and try again.' })
    setRunning(false)
  }

  const canContinue = step !== 2 || Boolean(displayName.trim())

  return (
    <div className="search-overlay first-run-overlay">
      <div className="search-modal first-run" role="dialog" aria-modal="true" aria-label="Welcome to PythonNexus">
        <div className="first-run-body">
          {step === 0 && (
            <>
              <h2>Welcome to {APP_NAME}</h2>
              <p className="muted">
                {APP_NAME} is an offline-first way to learn Python. Everything — the full course, your
                exercises, projects, debugging practice, notes and progress — lives on this device. No
                account, no cloud, no required internet connection.
              </p>
              <ul className="first-run-list">
                <li>16-stage structured course with 113 lessons and 311 exercises.</li>
                <li>Real Python execution through a local service on this computer.</li>
                <li>Projects, a debugging lab, web/data academies and cybersecurity practice.</li>
                <li>Progress, XP, streaks and achievements are stored locally and can be backed up.</li>
              </ul>
            </>
          )}

          {step === 1 && (
            <>
              <h2>How learning works</h2>
              <p className="muted">
                Complete lessons, solve exercises and pass quizzes to earn XP, level up and unlock the next
                stage. Exercises are graded by real execution when the local Python service is running,
                otherwise by a built-in offline check. Your progress is saved automatically and stored in
                this browser profile; use Settings to back it up.
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Tell us about you</h2>
              <label className="setting-label" htmlFor="first-run-name">Display name</label>
              <input
                id="first-run-name"
                ref={nameRef}
                className="input"
                placeholder="Optional — used in your portfolio"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <div className="first-run-pick">
                {STARTING_POINTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`btn ${startingPoint === p.id ? 'btn--primary' : 'btn--ghost'}`}
                    onClick={() => setStartingPoint(p.id)}
                  >
                    {p.label}
                    <span className="muted">{p.hint}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Looks & power</h2>
              <div className="setting-row">
                <div>
                  <div className="setting-label">Theme</div>
                  <p className="muted">Applied instantly and stored on this device.</p>
                </div>
                <button className="btn btn--secondary" onClick={toggleTheme}>
                  Use {theme === 'dark' ? 'light' : 'dark'} mode
                </button>
              </div>
              <div className="setting-row">
                <div>
                  <div className="setting-label">Test Python execution</div>
                  <p className="muted">
                    Runs a tiny script through the local service. If Python isn't connected yet, you can
                    finish setup now and connect later in Settings.
                  </p>
                </div>
                <button className="btn btn--secondary" onClick={testPython} disabled={running}>
                  {running ? 'Running…' : runResult ? 'Test again' : 'Test Python'}
                </button>
              </div>
              {runResult && (
                <div className={`feedback ${runResult.ok ? 'feedback--ok' : 'feedback--wrong'}`}>{runResult.message}</div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <h2>Where things are stored</h2>
              <p className="muted">
                App files and your learning data are kept separate. Your progress, projects and backups live
                in the PythonNexus data folder on this computer (under AppData when installed; inside the
                app folder in portable mode). Updates never touch your data. Use Settings → Backup to create
                portable JSON backups anytime.
              </p>
              <p className="muted">Version {APP_VERSION}.</p>
            </>
          )}
        </div>

        {!finishing && (
          <div className="first-run-actions">
            {step > 0 && (
              <button className="btn btn--ghost" onClick={() => setStep((s) => s - 1)}>Back</button>
            )}
            <button className="btn btn--primary" disabled={!canContinue} onClick={() => setStep((s) => Math.min(STEPS - 1, s + 1))}>
              Continue
            </button>
          </div>
        )}

        {finishing && (
          <div className="first-run-actions">
            <span className="muted">You can change all of this later in Settings.</span>
            <button className="btn btn--primary" onClick={finish}>Start learning</button>
          </div>
        )}
      </div>
    </div>
  )
}