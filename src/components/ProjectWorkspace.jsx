import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import { projectById, resolveProjectFiles } from '../data/projects/index'
import { runMilestoneTest, runProjectTests, runProjectEntry } from '../services/projectRunner'
import { python, EXECUTION_STATUS } from '../services/pythonRunner'
import { isTimeout } from '../services/errorExplanations'
import { getLesson } from '../data'
import CodeEditor from './CodeEditor'
import OutputPanel from './OutputPanel'
import ErrorPanel from './ErrorPanel'
import ProgressBar from './ProgressBar'
import { downloadZip } from '../utils/zip'
import { fmtDate } from '../utils/dates'

const FILE_EXT_LABEL = { py: 'py', md: 'md', json: 'json', csv: 'csv', txt: 'txt' }

function extOf(name) {
  const m = String(name).match(/\.([a-z0-9]+)$/i)
  return m ? m[1].toLowerCase() : 'txt'
}

function toFileList(files) {
  return Object.entries(files || {}).map(([path, content]) => ({ path, content }))
}

const TIER_LABEL = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  professional: 'Professional',
}

/**
 * Interactive project workspace. Learners get a virtual file tree, a Python
 * editor, milestone tests run against their real files through the local
 * sidecar, progressive hints, a completion/reflection screen and ZIP export.
 */
export default function ProjectWorkspace({ projectId }) {
  const { state, actions, navigate } = useApp()
  const project = projectById(projectId)

  const progress = useMemo(
    () => (state.projectProgress ? state.projectProgress[projectId] : null),
    [state.projectProgress, projectId],
  )

  const [files, setFiles] = useState(() => {
    if (progress && progress.files && Object.keys(progress.files).length) return progress.files
    return project ? resolveProjectFiles(project, progress) : {}
  })
  const [activeFile, setActiveFile] = useState('main.py')
  const [hintsShown, setHintsShown] = useState(() => (progress ? (progress.hintsUsed || []).length : 0))
  const [runState, setRunState] = useState('idle')
  const [runResult, setRunResult] = useState(null)
  const [testState, setTestState] = useState('idle')
  const [testResult, setTestResult] = useState(null) // milestone or suite result
  const [manualStdin, setManualStdin] = useState('')
  const [newFileName, setNewFileName] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [jumpTarget, setJumpTarget] = useState(null) // { name, line } for error line navigation
  const [reflection, setReflection] = useState(state.projectReflections?.[projectId]?.text || '')
  const [rating, setRating] = useState(state.projectReflections?.[projectId]?.rating || 0)
  const saveTimer = useRef(null)

  const started = !!progress
  const isCompleted = !!state.completedProjects[projectId]
  const currentIndex = Math.min(
    progress ? progress.currentMilestone || 0 : 0,
    Math.max(0, (project?.milestones || []).length - 1),
  )
  const milestonesDone = progress?.milestonesDone || {}
  const doneCount = Object.keys(milestonesDone).length
  const totalMilestones = (project?.milestones || []).length

  // Start a project automatically when the workspace is entered directly.
  useEffect(() => {
    if (project && !started) actions.startProject(project)
  }, [project, started, actions])

  // Initial files when starting.
  useEffect(() => {
    if (project && started && progress && (!progress.files || Object.keys(progress.files).length === 0)) {
      const init = resolveProjectFiles(project, progress)
      setFiles(init)
      actions.saveProjectFiles(project.id, init)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, project])

  // Persist file edits (debounced) without hammering localStorage.
  useEffect(() => {
    if (!project || !started) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => actions.saveProjectFiles(project.id, files), 600)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [files, project, started, actions])

  // Time-on-project tracking in 15s buckets.
  useEffect(() => {
    if (!project || !started) return
    const t = setInterval(() => actions.recordProjectTime(project.id, 15000), 15000)
    return () => clearInterval(t)
  }, [project, started, actions])

  const flash = (message) => {
    setNotice(message)
    setTimeout(() => setNotice(''), 3500)
  }

  // Map a traceback file reference back to a project file path.
  const frameToProjectFile = (frameFile) => {
    if (!frameFile) return null
    const key = String(frameFile).replace(/\\/g, '/')
    if (Object.prototype.hasOwnProperty.call(files, key)) return key
    const base = key.split('/').pop()
    const match = Object.keys(files).find((k) => String(k).replace(/\\/g, '/').split('/').pop() === base)
    return match || null
  }

  const handleJumpToLine = (frameFile, line) => {
    const target = frameToProjectFile(frameFile)
    const name = target || (Object.prototype.hasOwnProperty.call(files, 'main.py') ? 'main.py' : null)
    if (!name || !Number.isFinite(line)) return
    setActiveFile(name)
    setJumpTarget({ name, line })
  }

  const reviewErrorLesson = (lessonId) => {
    const found = getLesson(lessonId)
    if (!found) return
    navigate(PAGES.LEARN, { lessonId: found.lesson.id, levelNumber: found.level.number })
  }

  // A real Python error worth opening the ErrorPanel for: present traceback,
  // and not a connection/timeout situation (those get their own messages).
  const realPythonError = (stderr) =>
    stderr && !/could not reach|not connected|execution service is not|Start the service/i.test(stderr) && !isTimeout(stderr)

  if (!project) {
    return (
      <div className="page">
        <header className="page-head">
          <h2>Project not found</h2>
          <button className="btn btn--ghost" onClick={() => navigate(PAGES.PROJECTS)}>
            Back to projects
          </button>
        </header>
      </div>
    )
  }

  const activeContent = files[activeFile] !== undefined ? files[activeFile] : ''

  const updateFile = (name, content) => {
    setFiles((prev) => ({ ...prev, [name]: content }))
  }

  const firstUndone = project.milestones.findIndex((m) => !milestonesDone[m.id])

  const handleRun = async () => {
    setRunState('running')
    setRunResult(null)
    const result = await runProjectEntry(project, files, { stdin: manualStdin, timeoutMs: 9000 })
    setRunResult(result)
    setRunState(result.status === EXECUTION_STATUS.NOT_AVAILABLE ? 'idle' : 'idle')
  }

  const handleCheckMilestone = async () => {
    if (busy) return
    const milestone = project.milestones[Math.max(0, firstUndone === -1 ? totalMilestones - 1 : firstUndone)]
    if (milestone && milestone.test && milestone.test.kind === 'check') {
      handleManualMilestone(milestone)
      return
    }
    setBusy(true)
    setTestState('running')
    setTestResult(null)
    const result = await runMilestoneTest(project, files, milestone)
    setTestResult({ ...result, name: milestone.title })
    setTestState('idle')
    if (result.passed) {
      actions.completeProjectMilestone(project, project.milestones.indexOf(milestone))
      flash(`Milestone passed: ${milestone.title}`)
    }
    setBusy(false)
  }

  const handleManualMilestone = (targetMilestone = null) => {
    if (busy) return
    const milestone = targetMilestone || project.milestones[Math.max(0, firstUndone === -1 ? totalMilestones - 1 : firstUndone)]
    if (!milestone) return
    actions.completeProjectMilestone(project, project.milestones.indexOf(milestone))
    flash(`Milestone confirmed: ${milestone.title}`)
  }

  const handleRunAllTests = async () => {
    if (busy) return
    setBusy(true)
    setTestState('running')
    setTestResult(null)
    const result = await runProjectTests(project, files)
    setTestResult({ suite: true, ...result })
    setTestState('idle')
    actions.runProjectTests(project, result.passed)
    if (result.status === 'not_available') flash('Python execution is not connected.')
    setBusy(false)
  }

  const handleComplete = () => {
    actions.saveProjectReflection(project.id, reflection, rating)
    actions.completeProject(project, rating || null)
    flash('Project completed! See the Dashboard.')
  }

  const handleExport = () => {
    const list = toFileList(files).map((f) => ({ path: f.path, content: f.content }))
    downloadZip(`${project.id}.zip`, list)
  }

  const handleReset = () => {
    if (!window.confirm('Reset all project files to the starter? Your edits will be lost.')) return
    const fresh = resolveProjectFiles(project, null)
    setFiles(fresh)
    actions.saveProjectFiles(project.id, fresh)
    flash('Files reset to starter.')
  }

  const handleAddFile = () => {
    const name = newFileName.trim()
    if (!name) return
    if (files[name] !== undefined) {
      flash(`File ${name} already exists.`)
      return
    }
    setFiles((prev) => ({ ...prev, [name]: '' }))
    setActiveFile(name)
    setNewFileName('')
    flash(`Added ${name}.`)
  }

  const fileNames = Object.keys(files)

  const totalXp = project.xp.start + project.xp.milestone * totalMilestones + project.xp.test + project.xp.complete

  const currentMilestone = project.milestones[firstUndone === -1 ? totalMilestones - 1 : firstUndone]
  const currentMilestoneIsManual =
    currentMilestone && currentMilestone.test && currentMilestone.test.kind === 'check'

  return (
    <div className="ws">
      <header className="ws-head">
        <div className="ws-head-left">
          <button className="btn btn--ghost btn--sm" onClick={() => navigate(PAGES.PROJECTS)}>
            ← Projects
          </button>
          <div className="ws-title">
            <h2>{project.title}</h2>
            <div className="ws-badges">
              <span className={`badge badge--tier badge--tier-${project.tier}`}>{TIER_LABEL[project.tier]}</span>
              <span className="badge badge--xp">+{totalXp} XP potential</span>
              {isCompleted && <span className="badge badge--ok">Completed</span>}
            </div>
          </div>
        </div>
        <div className="ws-head-actions">
          <button className="btn btn--ghost btn--sm" onClick={handleExport}>
            Download .zip
          </button>
          <button className="btn btn--ghost btn--sm" onClick={handleReset}>
            Reset files
          </button>
        </div>
      </header>

      {notice && (
        <div className="ws-notice" role="status">
          {notice}
        </div>
      )}

      <div className="ws-body">
        <aside className="ws-side">
          <section className="card ws-card">
            <div className="card-head">
              <h3>Milestones</h3>
              <span className="muted">
                {doneCount}/{totalMilestones}
              </span>
            </div>
            <ProgressBar value={totalMilestones ? Math.round((doneCount / totalMilestones) * 100) : 0} label="Milestone progress" />
            <ul className="ws-milestones">
              {project.milestones.map((m, i) => {
                const done = !!milestonesDone[m.id]
                const current = !done && i === (firstUndone === -1 ? totalMilestones - 1 : firstUndone)
                return (
                  <li key={m.id} className={`ws-milestone${done ? ' ws-milestone--done' : ''}${current ? ' ws-milestone--current' : ''}`}>
                    <button
                      className="ws-milestone-head"
                      onClick={() => actions.setProjectMilestone(project.id, i)}
                    >
                      <span className="ws-milestone-dot" aria-hidden="true" />
                      <span className="ws-milestone-num">M{i + 1}</span>
                      <span className="ws-milestone-title">{m.title}</span>
                      {done && <span className="ws-milestone-check">✓</span>}
                      {m.test && m.test.kind === 'check' && <span className="badge badge--type">manual</span>}
                    </button>
                    {current && (
                      <p className="ws-milestone-explanation">{m.explanation || m.tasks?.join(' ')}</p>
                    )}
                  </li>
                )
              })}
            </ul>
            {totalMilestones > 0 && !isCompleted && doneCount === totalMilestones && (
              <div className="ws-complete-box">
                <p className="muted">
                  All {totalMilestones} milestones done. Review your handle on files, then mark the project complete.
                </p>
              </div>
            )}
          </section>

          <section className="card ws-card">
            <div className="card-head">
              <h3>Project tests</h3>
              <button className="btn btn--ghost btn--sm" onClick={handleRunAllTests} disabled={busy}>
                {testState === 'running' ? 'Running…' : 'Run all'}
              </button>
            </div>
            {testResult && testResult.suite ? (
              <ul className="ws-test-results">
                {testResult.results.map((r, i) => (
                  <li key={i} className={`ws-test-row ws-test-row--${r.passed ? 'pass' : r.manual ? 'manual' : 'fail'}`}>
                    <span className="ws-test-icon">{r.passed ? '✓' : r.manual ? '?' : '✕'}</span>
                    <span className="ws-test-name">{r.name || r.id}</span>
                  </li>
                ))}
                <li className="ws-test-summary muted">
                  {testResult.testsPassed}/{testResult.testsTotal} passed
                  {testResult.manual ? ` · ${testResult.manual} manual` : ''}
                  {testResult.status === 'not_available' ? ' · execution off' : ''}
                </li>
              </ul>
            ) : (
              <p className="muted">Runs every automated project test against your current files.</p>
            )}
          </section>

          <section className="card ws-card">
            <div className="card-head">
              <h3>Hints</h3>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  if (!currentMilestone) return
                  actions.recordProjectHint(project.id)
                  setHintsShown((n) => n + 1)
                }}
                disabled={!currentMilestone}
              >
                Reveal hint
              </button>
            </div>
            {currentMilestone ? (
              <p className="ws-hint">
                {hintsShown <= 0
                  ? 'Stuck on this milestone? Reveal a hint. Hints are progressive — only the first appears until you ask for more.'
                  : currentMilestone.hint
                    ? currentMilestone.hint
                    : project.hints[hintsShown - 1] || 'No more hints for this milestone. Ask the task list on the left again.'}
              </p>
            ) : (
              <p className="muted">Finish your current milestone to unlock hints.</p>
            )}
          </section>

          {project.reference && (
            <section className="card ws-card">
              <details>
                <summary className="ws-reference-toggle">Reference solution ({project.reference['main.py'] ? 'main.py' : Object.keys(project.reference)[0]})</summary>
                <p className="muted">Only peek once your own version works — rewriting is how you learn.</p>
                <pre className="ws-reference">{project.reference['main.py'] || Object.values(project.reference)[0]}</pre>
              </details>
            </section>
          )}
        </aside>

        <main className="ws-main">
          <div className="ws-files" role="tablist" aria-label="Project files">
            {fileNames.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={activeFile === name}
                className={`ws-file-tab${activeFile === name ? ' ws-file-tab--active' : ''}`}
                onClick={() => setActiveFile(name)}
              >
                {name}
                <span className={`ws-file-ext ws-file-ext--${extOf(name)}`}>{FILE_EXT_LABEL[extOf(name)] || extOf(name)}</span>
              </button>
            ))}
            <span className="muted ws-files-note">saved automatically</span>
          </div>

          <div className="ws-files">
            <form
              className="ws-new-file"
              onSubmit={(e) => {
                e.preventDefault()
                handleAddFile()
              }}
            >
              <input
                className="ws-new-file-input"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="new file name (e.g. helpers.py)"
                aria-label="Create a new project file"
              />
              <button type="submit" className="btn btn--ghost btn--sm">
                + New file
              </button>
            </form>
          </div>

          <CodeEditor
            value={activeContent}
            onChange={(v) => updateFile(activeFile, v)}
            minRows={10}
            onRun={handleRun}
            runState={runState === 'running' ? 'running' : 'idle'}
            jumpLine={jumpTarget && jumpTarget.name === activeFile ? jumpTarget.line : undefined}
          />

          <div className="ws-run-row">
            <label className="ws-stdin">
              <span className="muted">stdin</span>
              <input
                value={manualStdin}
                onChange={(e) => setManualStdin(e.target.value)}
                placeholder="separate lines with \\n"
                className="ws-stdin-input"
                aria-label="Standard input for the run"
              />
            </label>
            <button className="btn btn--primary btn--sm" onClick={handleRun} disabled={runState === 'running'}>
              ▶ Run Python
            </button>
            <button
              className="btn btn--primary btn--sm"
              onClick={handleCheckMilestone}
              disabled={busy || isCompleted}
            >
              {currentMilestoneIsManual ? 'Confirm milestone' : testState === 'running' ? 'Running…' : 'Check milestone'}
            </button>
          </div>

          {currentMilestoneIsManual && currentMilestone && !isCompleted && (
            <div className="callout callout--info">
              <div className="callout-title">Manual milestone</div>
              <p className="callout-text">
                This milestone can't be auto-checked (it may need a library or a human decision). Do the tasks,
                then confirm it yourself: <strong>{currentMilestone.title}</strong>
              </p>
              <button className="btn btn--ghost btn--sm" onClick={handleManualMilestone}>
                I did it — mark complete
              </button>
            </div>
          )}

          <OutputPanel
            result={runResult}
            running={runState === 'running'}
            onClear={() => setRunResult(null)}
            onRetry={() => {
              python.probe().then(() => setRunResult(null))
            }}
            onOpenSettings={() => navigate(PAGES.SETTINGS)}
          />

          {runResult && realPythonError(runResult.stderr) && (
            <ErrorPanel
              stderr={runResult.stderr}
              code={files[activeFile]}
              files={files}
              compact
              onJumpToLine={handleJumpToLine}
              onReviewLesson={reviewErrorLesson}
            />
          )}

          {testResult && !testResult.suite && (
            <div className={`ws-milestone-result ws-milestone-result--${testResult.passed ? 'pass' : 'fail'}`}>
              <div className="ws-milestone-result-head">
                <strong>{testResult.passed ? 'Milestone passed ✓' : 'Milestone test'}</strong>
                {testResult.manual && <span className="badge badge--type">manual — confirm below</span>}
              </div>
              {!testResult.manual && (
                <>
                  <p>{testResult.explanation || (testResult.passed ? 'Nice work!' : 'Check the hints and try again.')}</p>
                  {testResult.error && <p className="muted">Error: {testResult.error}</p>}
                </>
              )}
            </div>
          )}

          {testResult && !testResult.suite && testResult.stderr && realPythonError(testResult.stderr) && !testResult.passed && (
            <div className="ws-debug-guidance">
              <div className="ws-debug-guidance-title">Debugging guidance</div>
              <ErrorPanel
                stderr={testResult.stderr}
                files={files}
                compact
                onJumpToLine={handleJumpToLine}
                onReviewLesson={reviewErrorLesson}
              />
              <button className="btn btn--ghost btn--sm" onClick={handleCheckMilestone} disabled={busy}>
                Retry milestone
              </button>
            </div>
          )}
        </main>
      </div>

      {!isCompleted && doneCount === totalMilestones && totalMilestones > 0 && (
        <section className="card ws-card ws-finish">
          <div className="card-head">
            <h3>Finish project</h3>
            <span className="muted">+{project.xp.complete} XP</span>
          </div>
          <p className="muted">How did it go? Take a moment to reflect before completing. Streak impact: +1 day.</p>
          <label className="ws-field">
            <span className="muted">Reflection (visible only to you)</span>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={4}
              placeholder="What did you build, what was the hardest part, and what would you do differently?"
              className="ws-textarea"
            />
          </label>
          <label className="ws-field">
            <span className="muted">Rating (1–5)</span>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="ws-select">
              <option value={0}>—</option>
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  {'★'.repeat(r)}
                  {'☆'.repeat(5 - r)}
                </option>
              ))}
            </select>
          </label>
          <div className="ws-finish-actions">
            <button className="btn btn--primary" onClick={handleComplete}>
              Mark project complete (+{project.xp.complete} XP)
            </button>
            <span className="muted">completed {fmtDate(progress?.startedAt || Date.now())}</span>
          </div>
        </section>
      )}

      {isCompleted && (
        <section className="card ws-card ws-finish">
          <div className="card-head">
            <h3>Project completed 🎉</h3>
          </div>
          <p className="muted">
            Completed {fmtDate(state.completedProjects[projectId])} · you can keep editing the files and re-run
            tests anytime. Export your work with “Download .zip”.
          </p>
          <div className="ws-finish-actions">
            <button className="btn btn--ghost" onClick={() => navigate(PAGES.DASHBOARD)}>
              Back to Dashboard
            </button>
          </div>
        </section>
      )}
    </div>
  )
}