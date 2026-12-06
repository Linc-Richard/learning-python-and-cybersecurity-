import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { python, EXECUTION_STATUS } from '../services/pythonRunner'
import { buildExportPayload, parseImportPayload } from '../services/storage'
import { backupBridge } from '../services/backupBridge'
import { logger, exportLogsAsText } from '../services/logger'
import { APP_NAME, APP_VERSION, SCHEMA_VERSION } from '../services/appInfo'
import { SHORTCUTS } from '../components/Topbar'
import { createStarterFiles } from '../services/workspaceFiles'

// Editor + terminal preferences for the Coding Workspace. Defaults match the
// reducer so a first visit renders the same as a restored one.
const WS_DEFAULTS = {
  fontSize: 13.5,
  indentUnit: '    ',
  showLineNumbers: true,
  wrap: false,
  autoSave: true,
  terminalFontSize: 13,
  timeoutMs: 15000,
}

const STATUS_LABEL = {
  [EXECUTION_STATUS.NOT_AVAILABLE]: 'Not connected',
  [EXECUTION_STATUS.CONNECTING]: 'Checking…',
  [EXECUTION_STATUS.READY]: 'Connected',
}

function downloadText(filename, text, mime) {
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

export default function Settings() {
    const { theme, toggleTheme, actions, state } = useApp()
    const [workspaceNotice, setWorkspaceNotice] = useState('')
    // Every write goes straight to persisted state, so there is no separate copy
    // here that could drift from what the editor is actually using.
    const ws = { ...WS_DEFAULTS, ...(state.workspace?.settings || {}) }
    const setWs = (key, value) => actions.setWorkspaceSetting(key, value)
    const [confirmReset, setConfirmReset] = useState(false)
  const [runStatus, setRunStatus] = useState(python.status)
  const [pythonVersion, setPythonVersion] = useState(python.pythonVersion)
  const [checking, setChecking] = useState(false)
  const [sample, setSample] = useState(null) // { ok, stdout, stderr, executionMs }
  const [env, setEnv] = useState(null)
  const [importPreview, setImportPreview] = useState(null) // parsed state ready to apply
  const [importError, setImportError] = useState(null)
  const [diskBackups, setDiskBackups] = useState(null) // { ok, backups }
  const [diskBusy, setDiskBusy] = useState(false)
  const [displayName, setDisplayName] = useState(state.profile.displayName || '')
  const importRef = useRef(null)

  async function checkConnection() {
    setChecking(true)
    const status = await python.probe()
    setRunStatus(status)
    setPythonVersion(python.pythonVersion)
    setEnv(await python.env())
    setChecking(false)
  }

  useEffect(() => {
    if (runStatus === EXECUTION_STATUS.READY) {
      python.env().then((e) => setEnv(e))
    }
  }, [runStatus])

  async function refreshDiskBackups() {
    setDiskBusy(true)
    setDiskBackups(await backupBridge.list())
    setDiskBusy(false)
  }

  async function saveBackupToDisk() {
    const payload = buildExportPayload(state)
    if (!payload) return
    setDiskBusy(true)
    const res = await backupBridge.create(payload, '')
    if (res.ok) await refreshDiskBackups()
    setDiskBusy(false)
  }

  async function restoreFromDisk(name) {
    setDiskBusy(true)
    const res = await backupBridge.read(name)
    setDiskBusy(false)
    if (!res.ok || !res.payload) {
      setImportError('Could not read that backup from the computer.')
      return
    }
    const parsed = parseImportPayload(res.payload)
    if (!parsed) {
      setImportError('That backup does not look like valid PythonNexus data.')
      return
    }
    setImportPreview(parsed)
  }

  async function deleteDiskBackup(name) {
    setDiskBusy(true)
    await backupBridge.remove(name)
    await refreshDiskBackups()
    setDiskBusy(false)
  }

  async function runSample() {
    setSample({ running: true })
    const result = await python.run('print("Hello from real Python!")\nprint(40 + 2)')
    setSample(result)
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    actions.resetProgress()
    setConfirmReset(false)
  }

  function handleExport() {
    const payload = buildExportPayload(state)
    if (!payload) return
    downloadText(`pythonnexus-backup-${new Date().toISOString().slice(0, 10)}.json`, payload, 'application/json')
  }

  function handleExportDiagnostics() {
    const report = [
      `${APP_NAME} diagnostic report`,
      `App version: ${APP_VERSION}`,
      `Data schema: ${SCHEMA_VERSION}`,
      `Generated: ${new Date().toISOString()}`,
      ``,
      `Python service: ${STATUS_LABEL[runStatus]}${pythonVersion ? ' (Python ' + pythonVersion + ')' : ''}`,
      ``,
      `Storage: ${state.xp} XP, ${Object.keys(state.completedLessons || {}).length} lessons, ${Object.keys(state.completedExercises || {}).length} exercises`,
      ``,
      `--- environment ---`,
      env ? JSON.stringify(env, null, 2) : '(service not reachable)',
      ``,
      `--- recent log ---`,
      exportLogsAsText() || '(no log entries)',
    ].join('\n')
    downloadText(`pythonnexus-diagnostics-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`, report)
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0]
    setImportError(null)
    setImportPreview(null)
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseImportPayload(String(reader.result || ''))
      if (!parsed) {
        setImportError('That file does not look like a PythonNexus backup.')
        return
      }
      setImportPreview(parsed)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function applyImport() {
    if (!importPreview) return
    actions.restoreState(importPreview)
    setImportPreview(null)
    setImportError(null)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Settings</h2>
          <p className="muted">Appearance, the Python execution backend, your profile and your local data.</p>
        </div>
      </header>

      {importPreview && (
        <div className="feedback feedback--ok">
          <div className="feedback-title">
            Backup ready to restore: {importPreview.xp || 0} XP ·{' '}
            {Object.keys(importPreview.completedLessons || {}).length} lessons ·{' '}
            {Object.keys(importPreview.completedExercises || {}).length} exercises
          </div>
          <p className="muted">This replaces the progress currently stored in this browser. Nothing else changes.</p>
          <div className="setting-actions">
            <button className="btn btn--primary" onClick={applyImport}>
              Apply restore
            </button>
            <button className="btn btn--ghost" onClick={() => { setImportPreview(null); setImportError(null) }}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {importError && <p className="feedback feedback--wrong">{importError}</p>}

      <section className="card">
        <div className="card-head"><h3>Appearance</h3></div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Theme</div>
            <p className="muted">Applied instantly and stored on this device.</p>
          </div>
          <button className="btn btn--secondary" onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </button>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Low-resource mode</div>
            <p className="muted">
              Reduces animations and heavy effects. Handy on 8 GB machines or when the app feels slow.
            </p>
          </div>
          <button
            className={`btn ${state.settings.lowResource ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => actions.saveSettings({ lowResource: !state.settings.lowResource })}
          >
            {state.settings.lowResource ? 'On' : 'Off'}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>Profile</h3></div>
        <div className="setting-row">
          <div>
            <label className="setting-label" htmlFor="display-name">Display name</label>
            <p className="muted">Shown in your portfolio. Optional.</p>
          </div>
          <input
            id="display-name"
            className="input input--sm"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            onBlur={() => actions.saveProfile({ displayName: displayName.trim() })}
          />
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Starting point</div>
            <p className="muted">Where the Course suggests you start. Beginner, intermediate or advanced.</p>
          </div>
          <button
            className="btn btn--ghost"
            onClick={() => {
              const next = state.profile.startingPoint === 'beginner' ? 'intermediate' : state.profile.startingPoint === 'intermediate' ? 'advanced' : 'beginner'
              actions.saveProfile({ startingPoint: next })
            }}
          >
            {state.profile.startingPoint}
          </button>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Welcome tour</div>
            <p className="muted">Re-run the first-run welcome and setup steps.</p>
          </div>
          <button className="btn btn--ghost" onClick={() => actions.saveProfile({ onboarded: false })}>
            Replay welcome
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>Keyboard shortcuts</h3></div>
        {SHORTCUTS.map((s) => (
          <div key={s.keys} className="setting-row">
            <span>{s.action}</span>
            <span className="mono">{s.keys}</span>
          </div>
        ))}
        <p className="muted">Press ? anywhere (except while typing) to see these shortcuts again.</p>
      </section>

      <section className="card">
        <div className="card-head"><h3>Python execution</h3></div>

        <div className="setting-row">
          <div>
            <div className="setting-label">
              Status: <span className={runStatus === EXECUTION_STATUS.READY ? 'mono ok-text' : 'mono'}>{STATUS_LABEL[runStatus]}</span>
              {pythonVersion && <span className="muted"> · Python {pythonVersion}</span>}
            </div>
            <p className="muted">
              Runs on your machine through the local service (<span className="mono">python_service</span>), bound
              to the loopback address only. Code exercises with an expected output are graded by real execution
              when connected; otherwise they fall back to a built-in offline check.
            </p>
          </div>
          <button className="btn btn--primary" onClick={checkConnection} disabled={checking}>
            {checking ? 'Checking…' : runStatus === EXECUTION_STATUS.READY ? 'Recheck connection' : 'Check connection'}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Endpoints and service</div>
            <p className="mono muted">service: /health · /run · /env · /shutdown</p>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Start the service</div>
            <p className="muted">
              In the installed desktop app the service starts automatically. Running the web-only build, start it from a terminal:
            </p>
            <pre className="inline-code">cd python_service &amp;&amp; python server.py</pre>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Smoke test</div>
            <p className="muted">Runs a tiny script through the service to prove the pipe works end to end.</p>
          </div>
          <button className="btn btn--secondary" onClick={runSample} disabled={checking}>
            Run sample script
          </button>
        </div>

        {sample && sample.running && <p className="muted">Running…</p>}
        {sample && !sample.running && (
          <div className={`feedback ${sample.ok ? 'feedback--ok' : 'feedback--wrong'}`}>
            <div className="feedback-title">
              {sample.ok ? 'Executed successfully' : 'Execution unavailable or failed'} · {sample.executionMs || 0}ms
            </div>
            {sample.stdout && <pre className="feedback-pre">{sample.stdout}</pre>}
            {sample.stderr && <pre className="feedback-pre">{sample.stderr}</pre>}
          </div>
        )}

        <div className="setting-row">
          <div>
            <div className="setting-label">Security</div>
            <p className="muted">
              Python code runs locally on your computer with the same permissions as your own user account. The
              service listens on 127.0.0.1 only and is not a sandbox. Only run code you understand or trust.
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>Coding workspace</h3></div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Editor font size</div>
            <p className="muted">Size of the code in the workspace editor.</p>
          </div>
          <input
            className="input"
            type="range"
            min="10"
            max="24"
            step="0.5"
            value={ws.fontSize}
            onChange={(e) => setWs('fontSize', Number(e.target.value))}
            aria-label="Editor font size"
          />
          <span className="mono muted">{ws.fontSize}px</span>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Indentation</div>
            <p className="muted">Spaces or tabs, and how many. Used by the editor and shown in the status bar.</p>
          </div>
          <div className="setting-actions">
            <select
              className="select"
              value={ws.indentUnit === '\t' ? 'tab' : String(ws.indentUnit).length}
              onChange={(e) => setWs('indentUnit', e.target.value === 'tab' ? '\t' : ' '.repeat(Number(e.target.value)))}
              aria-label="Indentation width"
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="8">8 spaces</option>
              <option value="tab">Tab</option>
            </select>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Line numbers</div>
            <p className="muted">Show the gutter with line numbers.</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={ws.showLineNumbers !== false}
              onChange={(e) => setWs('showLineNumbers', e.target.checked)}
            />
          </label>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Word wrap</div>
            <p className="muted">Wrap long lines instead of scrolling sideways.</p>
          </div>
          <label className="switch">
            <input type="checkbox" checked={ws.wrap === true} onChange={(e) => setWs('wrap', e.target.checked)} />
          </label>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Auto-save</div>
            <p className="muted">
              Save open files automatically a moment after you stop typing. Turn it off to control every save with{' '}
              <span className="mono">Ctrl</span>+<span className="mono">S</span>.
            </p>
          </div>
          <label className="switch">
            <input type="checkbox" checked={ws.autoSave === true} onChange={(e) => setWs('autoSave', e.target.checked)} />
          </label>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Terminal font size</div>
            <p className="muted">Size of program output in the workspace terminal.</p>
          </div>
          <input
            className="input"
            type="range"
            min="9"
            max="22"
            step="1"
            value={ws.terminalFontSize}
            onChange={(e) => setWs('terminalFontSize', Number(e.target.value))}
            aria-label="Terminal font size"
          />
          <span className="mono muted">{ws.terminalFontSize}px</span>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Run time limit</div>
            <p className="muted">
              A program that runs longer than this is stopped so an infinite loop cannot freeze PythonNexus.
            </p>
          </div>
          <select
            className="select"
            value={ws.timeoutMs}
            onChange={(e) => setWs('timeoutMs', Number(e.target.value))}
            aria-label="Run time limit"
          >
            <option value={5000}>5 seconds</option>
            <option value={15000}>15 seconds</option>
            <option value={30000}>30 seconds</option>
            <option value={60000}>60 seconds</option>
          </select>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Reset workspace files</div>
            <p className="muted">
              Replace the workspace contents with the starter project. This removes the files you have written
              here — export a backup from Local data first if you want to keep them.
            </p>
          </div>
          <button
            className="btn btn--secondary"
            onClick={() => {
              if (window.confirm('Replace the workspace files with the starter project?')) {
                actions.resetWorkspaceFiles(createStarterFiles())
                setWorkspaceNotice('Workspace reset to the starter project.')
              }
            }}
          >
            Reset to starter project
          </button>
        </div>

        {workspaceNotice && <p className="muted" role="status">{workspaceNotice}</p>}
      </section>

      <section className="card">
        <div className="card-head"><h3>Local data</h3></div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Your progress is stored in this browser</div>
            <p className="muted">
              {state.xp} XP · {Object.keys(state.completedLessons || {}).length} lessons ·{' '}
              {Object.keys(state.completedExercises || {}).length} exercises · {state.notes.length} notes
            </p>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Backup and restore</div>
            <p className="muted">
              Download a JSON backup of everything, or restore it here — useful when moving machines or
              before clearing the browser.
            </p>
          </div>
          <div className="setting-actions">
            <button className="btn btn--secondary" onClick={handleExport}>
              Download backup
            </button>
            <button className="btn btn--ghost" onClick={() => importRef.current && importRef.current.click()}>
              Restore backup
            </button>
            <input ref={importRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={handleImportFile} />
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">Back up to this computer</div>
            <p className="muted">
              Stores backups in the PythonNexus data folder (Settings → Diagnostics for the exact path). Also
              lets you restore from a previous backup saved on this machine.
            </p>
          </div>
          <div className="setting-actions">
            <button className="btn btn--secondary" onClick={saveBackupToDisk} disabled={diskBusy}>
              Save backup to computer
            </button>
            <button className="btn btn--ghost" onClick={refreshDiskBackups} disabled={diskBusy}>
              List backups
            </button>
          </div>
        </div>
        {diskBackups && !diskBackups.ok && <p className="muted feedback feedback--wrong">The local service is not reachable — start it first.</p>}
        {diskBackups && diskBackups.ok && (
          <div className="backup-list">
            {diskBackups.backups.length === 0 && <p className="muted">No backups stored yet.</p>}
            {diskBackups.backups.map((b) => (
              <div key={b.name} className="backup-row">
                <span className="backup-row-info">
                  <span className="lesson-row-title">{b.name}</span>
                  <span className="muted">{Math.round((b.size || 0) / 1024)} kB</span>
                </span>
                <span className="setting-actions">
                  <button className="btn btn--ghost btn--sm" onClick={() => restoreFromDisk(b.name)}>Restore</button>
                  <button className="btn btn--ghost btn--sm" onClick={() => deleteDiskBackup(b.name)}>Delete</button>
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="setting-row">
          <div>
            <div className="setting-label">Reset all progress</div>
            <p className="muted">Clears XP, lessons, exercises, projects, notes and achievements.</p>
          </div>
          <button className={`btn ${confirmReset ? 'btn--danger' : 'btn--ghost'}`} onClick={handleReset}>
            {confirmReset ? 'Click again to confirm' : 'Reset progress'}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>Diagnostics</h3></div>
        <div className="setting-row">
          <div>
            <div className="setting-label">App</div>
            <p className="mono">{APP_NAME} v{APP_VERSION} · data schema {SCHEMA_VERSION}</p>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Python service</div>
            <p className="muted">
              {STATUS_LABEL[runStatus]}{pythonVersion ? ` · Python ${pythonVersion}` : ''}
              {env && env.dataDir ? ` · data folder: ${env.dataDir}` : ''}
            </p>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Logs</div>
            <p className="muted">
              In-app diagnostics are buffered locally ({logger.all().length} entries). The service also writes
              a log file next to its data folder. Passwords, tokens and keys are never stored in logs.
            </p>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Export</div>
            <p className="muted">Downloads a diagnostics report with environment and recent log lines.</p>
          </div>
          <button className="btn btn--secondary" onClick={handleExportDiagnostics}>
            Export diagnostics
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h3>About</h3></div>
        <p className="muted">
          {APP_NAME} v{APP_VERSION} — an offline-first Python learning app. No account, no cloud storage, no
          required internet connection after install. Curriculum and progress live entirely on this device;
          your Python code runs locally too. Check the installed docs (USER-GUIDE.md, TROUBLESHOOTING.md)
          for help.
        </p>
      </section>
    </div>
  )
}