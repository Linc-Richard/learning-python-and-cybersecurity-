import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import CodeEditor from '../components/CodeEditor'
import FileExplorer from '../components/workspace/FileExplorer'
import EditorTabs from '../components/workspace/EditorTabs'
import ProblemsPanel from '../components/workspace/ProblemsPanel'
import WorkspaceTerminal from '../components/workspace/WorkspaceTerminal'
import WorkspaceStatusBar from '../components/workspace/WorkspaceStatusBar'
import SearchPanel from '../components/workspace/SearchPanel'
import TestsPanel from '../components/workspace/TestsPanel'
import CommandPalette from '../components/CommandPalette'
import {
  addFile,
  countFiles,
  createStarterFiles,
  addDir,
  deleteDir,
  deleteFile,
  isDir,
  isOverBudget,
  isWorkspaceEmpty,
  languageForPath,
  normalizeDir,
  pythonPaths,
  renameDir,
  renameFile,
  toFileList,
  WORKSPACE_LIMITS,
} from '../services/workspaceFiles'
import { createRunSession, SESSION_STATE } from '../services/pythonSessions'
import { takeWorkspaceHandoff } from '../services/workspaceHandoff'
import { checkExercise } from '../services/exerciseChecker'
import { python } from '../services/pythonRunner'
import { analyzeWorkspace, problemFromReport, sortProblems, summarizeProblems } from '../services/diagnostics'
import { buildErrorReport } from '../services/errorClassifier'
import { errorKindEntry } from '../services/errorExplanations'

// A run session that has finished, plus the summary we keep for the status bar
// and the Problems panel.
const IDLE_SNAPSHOT = {
  state: SESSION_STATE.IDLE,
  stdout: '',
  stderr: '',
  runtimeFiles: null,
  exitCode: null,
  executionMs: 0,
  outputTruncated: false,
  live: false,
  finished: true,
  sessionId: null,
}

// Panels that live under the editor. Kept as one value so the tab strip and the
// rendered panel can never disagree.
const PANELS = [
  { id: 'problems', label: 'Problems' },
  { id: 'tests', label: 'Tests' },
  { id: 'search', label: 'Search' },
  { id: 'terminal', label: 'Terminal' },
]

export default function Workspace({ params = {} }) {
  const { state, actions, navigate, setNavigationGuard } = useApp()
  const workspace = state.workspace || {}
  const settings = workspace.settings || {}
  const lowResource = Boolean(state.settings && state.settings.lowResource)

  // ---------------------------------------------------------------- files
  const savedFiles = workspace.files || {}
  const empty = isWorkspaceEmpty(savedFiles)

  // A brand new workspace shows the starter files on the very first paint. The
  // effect below is what actually persists them; rendering from a fallback
  // means the explorer is never briefly blank, which also keeps SSR honest.
  const starterRef = useRef(null)
  if (empty && starterRef.current === null) starterRef.current = createStarterFiles()

  const files = empty ? starterRef.current.files : savedFiles
  const dirs = workspace.dirs || []
  const entry = empty ? starterRef.current.entry : workspace.entry || ''
  const openPaths = empty ? [starterRef.current.entry] : workspace.openPaths || []
  const activePath = empty ? starterRef.current.entry : workspace.activePath || ''
  const content = Object.prototype.hasOwnProperty.call(files, activePath) ? files[activePath] : ''

// Persist the seeded starter. Deliberately in an effect rather than during
    // render so dispatching never happens mid-render.
    const seededRef = useRef(false)
    useEffect(() => {
      if (seededRef.current) return
      seededRef.current = true
      if (empty && starterRef.current) actions.resetWorkspaceFiles(starterRef.current)
    }, [actions, empty])

    // ------------------------------------------------ learning handoff (§28-§30)
    // A lesson, exercise or project stages files for us before navigating here.
    // Taken once on mount so a normal return visit shows the learner's own work.
    const [handoff, setHandoff] = useState(null)
    const handoffRef = useRef(false)
    useEffect(() => {
      if (handoffRef.current) return
      handoffRef.current = true
      const payload = takeWorkspaceHandoff()
      if (!payload) return

      const incoming = { ...(payload.files || {}) }
      if (!Object.keys(incoming).length) {
        setNotice('Opened the workspace.')
        return
      }

      // Merge over what is already here: an exercise adds one file, a project
      // may bring several, and neither should silently erase unrelated work.
      const merged = { ...files, ...incoming }
      const nextEntry = payload.entry && Object.prototype.hasOwnProperty.call(merged, payload.entry) ? payload.entry : entry
      const target = payload.open || payload.entry || nextEntry || Object.keys(incoming)[0]
      const nextOpen = Array.from(new Set([...(openPaths.length ? openPaths : [nextEntry]), target].filter(Boolean)))
      actions.saveWorkspaceFiles({ files: merged, openPaths: nextOpen, entry: nextEntry, activePath: target })
      if (payload.dirs && payload.dirs.length) actions.setWorkspaceDirs([...dirs, ...payload.dirs])
      if (payload.exercise) setHandoff(payload)
      setNotice(
        payload.source
          ? `${payload.source} opened in the workspace.`
          : `Opened ${Object.keys(incoming).length} file(s) in the workspace.`,
      )
      // Only on mount, by design.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])


  // ------------------------------------------------------- editor buffers
  // `files` is the saved truth. Anything typed but not saved lives in `draft`,
  // keyed by path, so switching tabs can never lose an edit.
  const [draft, setDraft] = useState({})
  const [jumpLine, setJumpLine] = useState(0)
  const [cursor, setCursor] = useState(0)

  const activeDraft = Object.prototype.hasOwnProperty.call(draft, activePath) ? draft[activePath] : null
  const shown = activeDraft !== null ? activeDraft : content
  const dirtyPaths = useMemo(
    () => Object.keys(draft).filter((path) => draft[path] !== files[path]),
    [draft, files],
  )
  const isDirty = dirtyPaths.length > 0

  const onEditorChange = useCallback(
    (next) => {
      if (!activePath) return
      setDraft((prev) => ({ ...prev, [activePath]: next }))
    },
    [activePath],
  )

  // Auto-save is optional and off-by-default-safe: it only writes a file the
  // learner has actually touched, and it never dispatches for an untouched tab.
  const autoSave = settings.autoSave !== false
  useEffect(() => {
    if (!autoSave || dirtyPaths.length === 0) return undefined
    const timer = setTimeout(() => {
      const next = { ...files }
      for (const path of dirtyPaths) next[path] = draft[path]
      actions.saveWorkspaceFiles(next)
      setDraft((prev) => {
        const copy = { ...prev }
        for (const path of dirtyPaths) delete copy[path]
        return copy
      })
    }, 900)
    return () => clearTimeout(timer)
  }, [autoSave, dirtyPaths, draft, files, actions])

  // ------------------------------------------------------------- files IO
  const commitFiles = useCallback(
    (nextFiles, nextEntry) => {
      if (isOverBudget(nextFiles)) return false
      actions.saveWorkspaceFiles(nextFiles)
      if (nextEntry !== undefined) actions.setWorkspaceEntry(nextEntry)
      return true
    },
    [actions],
  )

  const savePath = useCallback(
    (path) => {
      if (!Object.prototype.hasOwnProperty.call(draft, path)) return
      const next = { ...files, [path]: draft[path] }
      if (!commitFiles(next)) return
      setDraft((prev) => {
        const copy = { ...prev }
        delete copy[path]
        return copy
      })
    },
    [draft, files, commitFiles],
  )

  const saveAll = useCallback(() => {
    const next = { ...files }
    for (const [path, text] of Object.entries(draft)) {
      if (next[path] !== text) next[path] = text
    }
    if (!commitFiles(next)) return
    setDraft({})
  }, [draft, files, commitFiles])

  // Persist a whole file set that was produced outside the editor, e.g. a
  // search-and-replace across the project. Unsaved buffers win over it so a
  // replace-all can never silently discard a half-typed edit.
  const replaceAllFiles = useCallback(
    (next) => {
      if (!next || typeof next !== 'object') return
      const merged = { ...next }
      for (const [path, text] of Object.entries(draft)) {
        if (Object.prototype.hasOwnProperty.call(draft, path) && draft[path] !== files[path]) {
          merged[path] = text
        }
      }
      if (!commitFiles(merged)) return
      setDraft({})
    },
    [draft, files, commitFiles],
  )

  const openFile = useCallback(
    (path) => {
      if (!Object.prototype.hasOwnProperty.call(files, path)) return
      setJumpLine(0)
      actions.setWorkspaceActive(path)
    },
    [actions, files],
  )

  // One guard object serves both cases we must never lose code over: closing a
  // dirty tab, and navigating away with dirty tabs.
  const [pending, setPending] = useState(null) // { kind:'tab'|'leave', path?, page?, params? }

  // Close a tab, but never silently: if it has unsaved edits we ask first.
  const requestClose = useCallback(
    (path) => {
      if (Object.prototype.hasOwnProperty.call(draft, path) && draft[path] !== files[path]) {
        setPending({ kind: 'tab', path })
        return
      }
      actions.closeWorkspaceFile(path)
    },
    [draft, files, actions],
  )

const resolvePending = useCallback(
    (choice) => {
      const target = pending
      setPending(null)
      if (!target) return

      if (target.kind === 'tab') {
        if (choice === 'cancel') return
        if (choice === 'save') savePath(target.path)
        actions.closeWorkspaceFile(target.path)
        return
      }

      if (choice === 'cancel') return
      if (choice === 'save') saveAll()
      allowLeaveRef.current = true
      navigate(target.page, target.params || {})
    },
    [pending, savePath, saveAll, actions, navigate],
  )

  // ------------------------------------------------- crash recovery (§36/§37)
  // Unsaved buffers live only in React state, so a crash or a closed tab would
  // take them with it. They are mirrored to their own localStorage key so the
  // next launch can offer them back instead of silently overwriting.
  const RECOVERY_KEY = 'pythonnexus:workspace-drafts:v1'
  const [recovered, setRecovered] = useState(null) // { drafts, at }

  useEffect(() => {
    const persist = () => {
      const dirty = {}
      let any = false
      for (const [path, text] of Object.entries(draft)) {
        if (text !== files[path]) {
          dirty[path] = text
          any = true
        }
      }
      try {
        if (any) {
          window.localStorage.setItem(RECOVERY_KEY, JSON.stringify({ drafts: dirty, at: new Date().toISOString() }))
        } else {
          window.localStorage.removeItem(RECOVERY_KEY)
        }
      } catch {
        // A full or unavailable store must not break typing.
      }
    }

    // Debounced: typing should not write on every keystroke.
    const timer = setTimeout(persist, 800)
    window.addEventListener('beforeunload', persist)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeunload', persist)
    }
  }, [draft, files])

  // On mount, look for work left behind by a previous session.
  useEffect(() => {
    let payload = null
    try {
      const raw = window.localStorage.getItem(RECOVERY_KEY)
      if (raw) payload = JSON.parse(raw)
    } catch {
      payload = null
    }
    if (!payload || !payload.drafts || typeof payload.drafts !== 'object') return
    const entries = Object.entries(payload.drafts).filter(
      ([path, text]) => typeof path === 'string' && typeof text === 'string' && text !== files[path],
    )
    if (!entries.length) {
      try {
        window.localStorage.removeItem(RECOVERY_KEY)
      } catch {
        /* ignore */
      }
      return
    }
    setRecovered({ drafts: Object.fromEntries(entries), at: payload.at || null })
    // Only on mount: this must not re-fire while the learner works.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const discardRecovered = useCallback(() => {
    try {
      window.localStorage.removeItem(RECOVERY_KEY)
    } catch {
      /* ignore */
    }
    setRecovered(null)
  }, [])

  const restoreRecovered = useCallback(() => {
    if (!recovered) return
    setDraft((prev) => ({ ...recovered.drafts, ...prev }))
    const firstPath = Object.keys(recovered.drafts)[0]
    if (firstPath) actions.setWorkspaceActive(firstPath)
    setRecovered(null)
    setNotice(`Recovered ${Object.keys(recovered.drafts).length} unsaved file(s). Save them with Ctrl+S.`)
    try {
      window.localStorage.removeItem(RECOVERY_KEY)
    } catch {
      /* ignore */
    }
  }, [recovered, actions])

  // ------------------------------------------------ exercise grading (29)
  // Reuses the existing checker and the existing progress action, so an exercise
  // finished here earns exactly the same XP and marks the same completion as one
  // finished in the lesson view. No grading logic is duplicated.
  const [checkingExercise, setCheckingExercise] = useState(false)
  const [exerciseResult, setExerciseResult] = useState(null)

  const checkExerciseInWorkspace = useCallback(async () => {
    if (!handoff || !handoff.exercise || checkingExercise) return
    const exercise = handoff.exercise
    const target = exercise.file || activePath
    const answer = target ? (Object.prototype.hasOwnProperty.call(draft, target) ? draft[target] : files[target]) : ''
    if (!String(answer).trim()) {
      setExerciseResult({ correct: false, message: 'Write some code first.' })
      return
    }
    setCheckingExercise(true)
    setExerciseResult(null)
    try {
      // Save first so what is graded is what is on screen.
      if (String(answer).trim() !== String(files[target] || '').trim()) savePath(target)
      const result = await checkExercise(exercise, answer, { stdin: '' })
      actions.submitExercise(exercise, result.correct)
      setExerciseResult({ correct: Boolean(result.correct), message: result.message })
    } catch (err) {
      setExerciseResult({ correct: false, message: (err && err.message) || 'Could not check the answer.' })
    } finally {
      setCheckingExercise(false)
    }
  }, [handoff, checkingExercise, activePath, draft, files, savePath, actions])


// Leave the workspace with unsaved work -> ask, don't lose it.
    const goElsewhere = useCallback(
      (page, nextParams = {}) => {
        if (isDirty) {
          setPending({ kind: 'leave', page, params: nextParams })
          return
        }
        navigate(page, nextParams)
      },
      [isDirty, navigate],
    )

  // The sidebar and every other link call navigate directly, so the guard is
  // registered with the app rather than only applied to our own buttons. It
  // returns false to say "handled, stay here".
  //
  // Resolving the prompt navigates in the same tick, before React has re-rendered
  // with the now-saved buffers, so isDirty is still true in the live closure.
  // Without this one-shot allowance the guard re-opens the prompt and blocks the
  // very navigation the learner just approved.
  const allowLeaveRef = useRef(false)

  useEffect(() => {
    setNavigationGuard((page, params) => {
      if (allowLeaveRef.current) {
        allowLeaveRef.current = false
        return true
      }
      if (!isDirty) return true
      setPending({ kind: 'leave', page, params })
      return false
    })
    return () => setNavigationGuard(null)
  }, [isDirty, setNavigationGuard])

  // The browser tab closing is the one case we cannot ask about.
  useEffect(() => {
    if (!isDirty) return undefined
    function beforeUnload(e) {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', beforeUnload)
    return () => window.removeEventListener('beforeunload', beforeUnload)
  }, [isDirty])

  // ----------------------------------------------------------- file CRUD
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const createNewFile = useCallback(
    (desired) => {
      const result = addFile(files, desired, '')
      if (result.error) {
        setNotice(result.error)
        return
      }
      if (!commitFiles(result.files)) return
      setNotice(`Created ${result.path}`)
      actions.setWorkspaceActive(result.path)
    },
    [files, commitFiles, actions],
  )

  const createNewFolder = useCallback(
    (desired) => {
      const result = addDir(dirs, desired)
      if (result.error) {
        setNotice(result.error)
        return result
      }
      actions.setWorkspaceDirs(result.dirs)
      setNotice(`Created folder ${normalizeDir(desired)}`)
      return null
    },
    [dirs, actions],
  )

  const renameExisting = useCallback(
    (from, to) => {
      // A folder rename has to drag its files along, so it goes through a
      // different path than a file rename.
      if (isDir(dirs, files, from)) {
        const result = renameDir(dirs, files, from, to)
        if (result.error) {
          setNotice(result.error)
          return result
        }
        actions.setWorkspaceDirs(result.dirs)

        const target = normalizeDir(to)
        const movePath = (path) => (path === from || path.startsWith(`${from}/`) ? `${target}${path.slice(from.length)}` : path)

        // Unsaved buffers follow their file.
        setDraft((prev) => {
          const keys = Object.keys(prev)
          if (!keys.some((path) => path === from || path.startsWith(`${from}/`))) return prev
          const copy = {}
          for (const [path, text] of Object.entries(prev)) copy[movePath(path)] = text
          return copy
        })

        // Open tabs come from stored state, not from the drafts: a tab can be
        // open with nothing typed, and rebuilding the list from drafts alone
        // would silently close those.
        const storedOpen = workspace.openPaths && workspace.openPaths.length ? workspace.openPaths : [entry]
        const openPaths = Array.from(new Set([...storedOpen.map(movePath), ...Object.keys(draft).map(movePath)]))
        actions.saveWorkspaceFiles({
          files: result.files,
          openPaths,
          entry: movePath(entry),
          activePath: movePath(activePath),
        })
        setNotice(`Renamed folder to ${target}`)
        return null
      }

      // Carry any unsaved buffer across the rename so nothing is lost.
      const result = renameFile({ ...files, ...(draft[from] !== undefined ? { [from]: draft[from] } : {}) }, from, to, entry)
      if (result.error) {
        setNotice(result.error)
        return result
      }
      if (!commitFiles(result.files, result.entry)) return result
      setDraft((prev) => {
        if (prev[from] === undefined) return prev
        const copy = { ...prev }
        copy[result.path] = copy[from]
        delete copy[from]
        return copy
      })
      setNotice(`Renamed to ${result.path}`)
      actions.setWorkspaceActive(result.path)
      return null
    },
    [files, draft, entry, dirs, activePath, workspace.openPaths, commitFiles, actions],
  )


  const removeFile = useCallback(
    (path) => {
      const result = deleteFile(files, path, entry)
      if (!commitFiles(result.files, result.entry)) return
      setDraft((prev) => {
        const copy = { ...prev }
        delete copy[path]
        return copy
      })
      setNotice(`Deleted ${path}`)
    },
    [files, entry, commitFiles],
  )

  // ---------------------------------------------------------------- run
  const [session, setSession] = useState(IDLE_SNAPSHOT)
  const sessionRef = useRef(null)
  const [pythonVersion, setPythonVersion] = useState(python.pythonVersion)
  const [busy, setBusy] = useState(false)

  const timeoutMs = Number.isFinite(settings.timeoutMs) ? settings.timeoutMs : 15000

  // One live session for the page. Recreated only when the run limit changes.
  useEffect(() => {
    const runner = createRunSession({
      timeoutMs,
      // A tighter poll when the machine is struggling keeps the UI responsive
      // by doing less work per tick, not by streaming faster.
      pollIntervalMs: lowResource ? 200 : 120,
      onUpdate: (snapshot) => setSession(snapshot),
    })
    sessionRef.current = runner
    setSession(runner.snapshot())
    return () => {
      runner.dispose()
      sessionRef.current = null
    }
  }, [timeoutMs, lowResource])

  // Probe the sidecar on mount so the status bar can answer "can I run?".
  useEffect(() => {
    let alive = true
    python.probe().then(() => {
      if (alive) setPythonVersion(python.pythonVersion)
    })
    return () => {
      alive = false
    }
  }, [])

  const removeAnything = useCallback(
    (path) => {
      if (isDir(dirs, files, path)) {
        const result = deleteDir(dirs, files, path)
        if (result.error) {
          setNotice(result.error)
          return
        }
        actions.setWorkspaceDirs(result.dirs)
        setNotice(`Deleted folder ${path}`)
        return
      }
      removeFile(path)
    },
    [dirs, files, removeFile, actions],
  )
  const runFiles = useCallback(
    async (mode) => {
      const runner = sessionRef.current
      if (!runner || busy) return

      // Save first: running code the learner cannot see would be dishonest.
      if (dirtyPaths.length > 0) saveAll()

      const source = { ...files }
      for (const [path, text] of Object.entries(draft)) source[path] = text

      const pythonFiles = pythonPaths(source)
      let runEntry = entry
      if (mode === 'current') {
        if (!activePath || !pythonFiles.includes(activePath)) {
          setNotice('Open a Python file first, or use Run Project.')
          return
        }
        runEntry = activePath
      } else if (!runEntry || !pythonPaths(source).includes(runEntry)) {
        runEntry = pythonFiles[0] || ''
      }
      if (!runEntry) {
        setNotice('Add a Python file before running.')
        return
      }

      setBusy(true)
      setSession(runner.snapshot())
      const snapshot = await runner.start({
        code: source[runEntry],
        entry: runEntry,
        files: toFileList(source),
      })
      setSession(snapshot)
      setBusy(false)

      actions.recordWorkspaceRun({
        state: snapshot.state,
        stdout: snapshot.stdout,
        stderr: snapshot.stderr,
        exitCode: snapshot.exitCode,
        executionMs: snapshot.executionMs,
        at: new Date().toISOString(),
        entry: runEntry,
      })

      // Surface a runtime failure in the Problems panel and take the editor to
      // the offending line (§14/§15).
      if (snapshot.state === SESSION_STATE.FAILED || snapshot.state === SESSION_STATE.TIMEOUT) {
        const report = buildErrorReport(snapshot.stderr, { code: source[runEntry], files: source })
        if (report && !report.ok) {
          setPanel('problems')
          const problem = problemFromReport(report, source)
          if (problem) {
            // A traceback frame can point at a temp sandbox path (or at
            // "<string>" when there is no entry file). We know which file we
            // launched, so fall back to it rather than dropping the location
            // and leaving the learner with an unclickable problem.
            if (!problem.file) problem.file = runEntry
            setProblems((prev) => [problem, ...prev.filter((p) => p.id !== problem.id)])
            if (Number.isFinite(problem.line)) setJumpLine(problem.line)
          }
        }
      }
    },
    [busy, dirtyPaths, saveAll, files, draft, entry, activePath, actions],
  )

const stopRun = useCallback(() => {
    const runner = sessionRef.current
    if (!runner) return
    setBusy(true)
    runner.stop().then((snapshot) => {
      setSession(snapshot)
      setBusy(false)
    })
  }, [])




  const restartRun = useCallback(() => {
    const runner = sessionRef.current
    if (!runner) return
    setBusy(true)
    runner.restart().then(async (snapshot) => {
      setSession(snapshot)
      setPythonVersion(python.pythonVersion)
      setBusy(false)
    })
  }, [])

  const sendInput = useCallback((text) => {
    const runner = sessionRef.current
    if (!runner) return
    runner.sendInput(text)
  }, [])

  // ------------------------------------------------------------ problems
  const lintProblems = useMemo(() => {
    if (!Object.keys(files).length) return []
    return analyzeWorkspace(files)
  }, [files])

  // The current buffer is what the learner is looking at, so lint it as typed.
  const activeBufferProblems = useMemo(() => {
    if (!activePath || activeDraft === null) return []
    return analyzeWorkspace({ [activePath]: activeDraft })
  }, [activePath, activeDraft])

  // Runtime problems from the last run are kept separately from lint findings so
  // "Clear" can drop the stale ones without hiding real code problems (§14).
  const [runtimeProblems, setProblems] = useState([])
  useEffect(() => {
    setProblems([])
  }, [activePath])

  const problems = useMemo(() => {
    const merged = [...activeBufferProblems, ...lintProblems, ...runtimeProblems]
    return sortProblems(merged.filter((p, i, arr) => arr.findIndex((q) => q.id === p.id) === i))
  }, [activeBufferProblems, lintProblems, runtimeProblems])

  const problemSummary = useMemo(() => summarizeProblems(problems), [problems])

  const jumpTo = useCallback(
    (problem) => {
      if (!problem || !problem.file) return
      openFile(problem.file)
      setPanel('problems')
      if (Number.isFinite(problem.line)) setJumpLine(problem.line)
    },
    [openFile],
  )


  // §16 Debug integration. These hand off to the systems that already exist:
  // the beginner-friendly error library, and the Debugging Lab's own
  // identify-the-error flow. Nothing is re-implemented here.
  const explainProblem = useCallback(
    (problem) => {
      if (!problem) return
      if (problem.line && problem.file) jumpTo(problem.file, problem.line)
      // The error library is keyed on the exception type, which is what the
      // classifier already put in `kind`.
      const entry = problem.kind ? errorKindEntry(problem.kind) : null
      const summary =
        (entry && (entry.short || entry.what || entry.summary)) ||
        problem.hint ||
        problem.message ||
        'No further explanation is available for this one.'
      setPanel('problems')
      setNotice(`Why this happens: ${summary}`)
      actions.setWorkspaceSetting('lastExplainedError', `${problem.kind || 'error'}:${problem.message}`)
    },
    [jumpTo, actions],
  )

  const debugProblem = useCallback(
    (problem) => {
      if (!problem) return
      if (problem.line && problem.file) jumpTo(problem.file, problem.line)
      setPanel('problems')
      goElsewhere(PAGES.DEBUGGING, { errorType: problem.kind || '', errorMessage: problem.message || '' })
    },
    [jumpTo, goElsewhere],
  )
  // ----------------------------------------------------------------- UI
  const [panel, setPanel] = useState('terminal')
  const [explorerOpen, setExplorerOpen] = useState(true)
  const [paletteOpen, setPaletteOpen] = useState(false)

  // Deep link: arriving from a lesson / exercise / project.
  const seededFromRoute = useRef(false)
  useEffect(() => {
    if (seededFromRoute.current) return
    const seed = params && params.seed
    const openPath = params && params.open
    if (!seed && !openPath) return
    seededFromRoute.current = true

    if (openPath && typeof openPath === 'string') {
      actions.setWorkspaceActive(openPath)
    }
    if (seed && typeof seed === 'string') {
      // Seed code arriving from a lesson.
      const target = openPath || entry || 'main.py'
      let next = { ...files }
      if (!Object.prototype.hasOwnProperty.call(next, target)) {
        const created = addFile(next, target, seed)
        if (created.error) {
          setNotice(created.error)
          return
        }
        next = created.files
      } else {
        next[target] = seed
      }
      if (commitFiles(next, target)) actions.setWorkspaceActive(target)
    }
    // Intentionally runs once per mount: re-seeding on every render would
    // clobber the learner's edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  // Keyboard shortcuts (§27). Ctrl+S / Ctrl+Shift+S / Ctrl+Enter are handled
  // here because they must work even while the terminal has focus.
  useEffect(() => {
    function onKeyDown(e) {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return
      const key = (e.key || '').toLowerCase()
      if (key === 's') {
        e.preventDefault()
        if (e.shiftKey) saveAll()
        else savePath(activePath)
        return
      }
      if (key === 'enter') {
        e.preventDefault()
        runFiles('current')
        return
      }
      if (key === 'p') {
        e.preventDefault()
        setPaletteOpen(true)
        return
      }
if (key === 'f' && e.shiftKey) {
          e.preventDefault()
          setExplorerOpen(true)
          setPanel('search')
          setTimeout(() => window.dispatchEvent(new Event('pythonnexus:focus-project-search')), 0)
          return
        }
        // Ctrl+F finds in the file being edited, Ctrl+H also offers replace.
        // Both are only claimed here so the browser's own find box never opens
        // over the workspace.
        if (key === 'f' && !e.shiftKey) {
          e.preventDefault()
          setPanel('search')
          setTimeout(() => window.dispatchEvent(new Event('pythonnexus:focus-file-search')), 0)
          return
        }
        if (key === 'h') {
          e.preventDefault()
          setPanel('search')
          setTimeout(() => window.dispatchEvent(new Event('pythonnexus:focus-file-search')), 0)
          return
        }
      }
      // Ctrl+C is copy while text is selected, and "interrupt" only when the
      // program is actually running — the same rule Python itself uses.
      function onKeyDownNoMod(e) {
        if (e.key !== 'c' && e.key !== 'C') return
        if (!sessionRef.current || !sessionRef.current.snapshot().live) return
        const selection = String(window.getSelection() || '')
        if (selection) return
        e.preventDefault()
        setBusy(true)
        sessionRef.current.stop().then((snapshot) => {
          setSession(snapshot)
          setBusy(false)
          setNotice('Stop requested')
        })
      }
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keydown', onKeyDownNoMod)
      return () => {
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('keydown', onKeyDownNoMod)
      }
    }, [activePath, saveAll, savePath, runFiles])

  const commands = useMemo(
    () => [
      { id: 'run-python', label: 'Run Python file', hint: 'Ctrl+Enter', run: () => runFiles('current') },
      { id: 'run-project', label: 'Run Project (entry point)', run: () => runFiles('project') },
      { id: 'stop', label: 'Stop program', run: stopRun },
      { id: 'restart', label: 'Restart execution service', run: restartRun },
      { id: 'save', label: 'Save file', hint: 'Ctrl+S', run: () => savePath(activePath) },
      { id: 'save-all', label: 'Save all files', hint: 'Ctrl+Shift+S', run: saveAll },
      { id: 'search', label: 'Search project', hint: 'Ctrl+Shift+F', run: () => setPanel('search') },
      { id: 'terminal', label: 'Open Terminal panel', run: () => setPanel('terminal') },
      { id: 'problems', label: 'Open Problems panel', run: () => setPanel('problems') },
      { id: 'tests', label: 'Open Tests panel', run: () => setPanel('tests') },
      { id: 'settings', label: 'Open Settings', run: () => goElsewhere(PAGES.SETTINGS) },
      { id: 'debugging', label: 'Open Debugging Lab', run: () => goElsewhere(PAGES.DEBUGGING) },
      { id: 'toggle-explorer', label: explorerOpen ? 'Hide file explorer' : 'Show file explorer', run: () => setExplorerOpen((v) => !v) },
    ],
    [runFiles, stopRun, restartRun, savePath, saveAll, activePath, goElsewhere, explorerOpen],
  )

  const activeFileName = activePath ? activePath.split('/').pop() : 'no file open'
  const entryLabel = entry ? entry.split('/').pop() : 'not set'

  return (
    <div className="ws-root">
      {/* ---------------------------------------------------------- header */}
      <div className="ws-toolbar">
        <div className="ws-toolbar-left">
          <button
            className="ws-icon-btn"
            onClick={() => setExplorerOpen((v) => !v)}
            aria-pressed={explorerOpen}
            title={explorerOpen ? 'Hide file explorer' : 'Show file explorer'}
          >
            <span aria-hidden="true">&#9776;</span>
            <span className="sr-only">Toggle file explorer</span>
          </button>
          <span className="ws-toolbar-title">Coding Workspace</span>
          <span className={`ws-dirty-dot${isDirty ? ' ws-dirty-dot--on' : ''}`} title={isDirty ? 'Unsaved changes' : 'All changes saved'} aria-hidden="true" />
        </div>

        <div className="ws-toolbar-actions">
          <button className="btn btn-ghost" onClick={() => setPaletteOpen(true)} title="Command palette (Ctrl+P)">
            &#8984; Commands
          </button>
          <button className="btn" onClick={() => runFiles('project')} disabled={busy}>
            Run Project
          </button>
          <button className="btn btn-primary" onClick={() => runFiles('current')} disabled={busy || session.live}>
            Run Python
          </button>
          <button className="btn btn-danger" onClick={stopRun} disabled={!session.live}>
            Stop
          </button>
          <button className="btn" onClick={saveAll} disabled={!isDirty}>
            Save All
          </button>
          <button className="btn" onClick={() => goElsewhere(PAGES.SETTINGS)}>
            Settings
          </button>
        </div>
      </div>

{/* §29: an exercise opened in the workspace. Grading is handed straight back to
            the existing checker and the existing progress action, so XP and
            completion behave exactly as they do in the lesson view. */}
        {handoff && handoff.exercise && (
          <div className="ws-recovery ws-exercise-bar" role="status">
            <div className="ws-recovery-text">
              <strong>Exercise</strong>
              <span className="muted">
                {handoff.exercise.title || handoff.exercise.id}
                {handoff.exercise.functionName ? ` · define ${handoff.exercise.functionName}()` : ''}
              </span>
            </div>
            <div className="ws-recovery-actions">
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={checkExerciseInWorkspace}
                disabled={checkingExercise}
              >
                {checkingExercise ? 'Checking…' : 'Check answer'}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setHandoff(null)}>
                Dismiss
              </button>
            </div>
          </div>
        )}

        {exerciseResult && (
          <div
            className={`ws-notice${exerciseResult.correct ? ' ws-notice--ok' : ''}${
              exerciseResult.correct ? '' : ' ws-notice--warn'
            }`}
            role="status"
          >
            {exerciseResult.correct
              ? 'Correct. Your progress has been updated.'
              : exerciseResult.message || 'Not quite yet. Check the Problems panel and try again.'}
          </div>
        )}

        {/* §37: unsaved work found from a previous session. Restoring is the default
            action so a crash cannot cost the learner their typing. */}
        {recovered && (
          <div className="ws-recovery" role="alertdialog" aria-label="Recovered work">
            <div className="ws-recovery-text">
              <strong>Recovered work</strong>
              <span className="muted">
                We found unsaved changes in {Object.keys(recovered.drafts).length} file
                {Object.keys(recovered.drafts).length === 1 ? '' : 's'}
                {recovered.at ? ` from ${new Date(recovered.at).toLocaleString()}` : ''}:{' '}
                <span className="mono">{Object.keys(recovered.drafts).join(', ')}</span>
              </span>
            </div>
            <div className="ws-recovery-actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={restoreRecovered}>
                Restore
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={discardRecovered}>
                Discard
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div className="ws-notice" role="status">
            {notice}
          </div>
        )}

      {/* ----------------------------------------------------------- body */}
      <div className={`ws-layout${explorerOpen ? '' : ' ws-layout--no-explorer'}`}>
        {explorerOpen && (
          <div className="ws-explorer">
            <FileExplorer
              files={files}
              dirs={dirs}
              activePath={activePath}
              entry={entry}
              runtimeFiles={session.runtimeFiles || undefined}
              onOpen={openFile}
              onCreate={createNewFile}
              onCreateFolder={createNewFolder}
              onRename={renameExisting}
              onDelete={removeAnything}
            />
<div className="ws-explorer-foot">
              <span>{countFiles(files)}/{WORKSPACE_LIMITS.maxFiles} files</span>
              <label className="ws-entry-picker" title="Run Project executes this file">
                <span>Entry</span>
                <select
                  className="ws-select ws-select--sm"
                  value={entry && pythonPaths(files).includes(entry) ? entry : ''}
                  onChange={(e) => {
                    const next = e.target.value
                    if (next) {
                      actions.setWorkspaceEntry(next)
                      setNotice(`Run Project now runs ${next}`)
                    }
                  }}
                  aria-label="Project entry point"
                >
                  <option value="">{entryLabel}</option>
                  {pythonPaths(files)
                    .filter((p) => p !== entry)
                    .map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                </select>
              </label>
            </div>
          </div>
        )}

        <div className="ws-center">
          <EditorTabs openPaths={openPaths} activePath={activePath} onSelect={openFile} onClose={requestClose} />

          <div className="ws-editor">
            {activePath ? (
              <CodeEditor
                value={shown}
                onChange={onEditorChange}
                runState={session.live ? 'running' : 'idle'}
                jumpLine={jumpLine || undefined}
                maxHeight="100%"
                label={`Editing ${activeFileName}`}
                fontSize={settings.fontSize}
                indentUnit={settings.indentUnit}
                showLineNumbers={settings.showLineNumbers !== false}
                wrap={settings.wrap === true}
                onCaretChange={(start) => setCursor(start)}
              />
            ) : (
              <div className="ws-editor-empty">
                <p>No file open.</p>
                <p className="muted">Pick a file on the left, or create one to get started.</p>
              </div>
            )}
          </div>

          {/* ------------------------------------------------- panel tabs */}
          <div className="ws-panel-tabs" role="tablist" aria-label="Workspace panels">
            {PANELS.map((item) => (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={panel === item.id}
                className={`ws-panel-tab${panel === item.id ? ' ws-panel-tab--active' : ''}`}
                onClick={() => setPanel(item.id)}
              >
                {item.label}
                {item.id === 'problems' && problemSummary.error > 0 && (
                  <span className="ws-panel-badge ws-panel-badge--err">{problemSummary.error}</span>
                )}
                {item.id === 'problems' && problemSummary.error === 0 && problemSummary.warning > 0 && (
                  <span className="ws-panel-badge">{problemSummary.warning}</span>
                )}
              </button>
            ))}
          </div>

          <div className="ws-panel" role="tabpanel">
            {panel === 'problems' && (
<ProblemsPanel
                  problems={problems}
                  onJump={jumpTo}
                  onClearRuntime={() => {
                    setProblems([])
                    setSession((s) => ({ ...s, runtimeFiles: null }))
                  }}
                  onExplain={explainProblem}
                  onDebug={debugProblem}
                  onLesson={() => goElsewhere(PAGES.DEBUGGING)}
                />
            )}
            {panel === 'tests' && (
              <TestsPanel
                files={files}
                entry={entry}
                onOpen={openFile}
                onJump={(path, line) => {
                  openFile(path)
                  if (Number.isFinite(line)) setJumpLine(line)
                }}
              />
            )}
            {panel === 'search' && (
              <SearchPanel
                files={files}
                onOpen={openFile}
                onJump={(path, line) => {
                  openFile(path)
                  if (Number.isFinite(line)) setJumpLine(line)
                }}
                onReplaceFiles={replaceAllFiles}
              />
            )}
            {panel === 'terminal' && (
<WorkspaceTerminal
                  session={session}
                  onSendInput={sendInput}
                  onStop={stopRun}
                  onRestart={restartRun}
                  onRun={() => runFiles('project')}
                  onOpenSettings={() => goElsewhere(PAGES.SETTINGS)}
                  onDebugHelp={() => goElsewhere(PAGES.DEBUGGING)}
                  timeoutMs={timeoutMs}
                  fontSize={settings.terminalFontSize || 13}
                  onFontSizeChange={(size) => actions.setWorkspaceSetting('terminalFontSize', size)}
                />
            )}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------- status bar */}
      <WorkspaceStatusBar
        path={activePath}
        cursor={cursor}
        indentation={settings.indentUnit === '\t' ? 'Tab' : `Spaces: ${settings.indentUnit.length}`}
        executionStatus={python.status}
        pythonVersion={pythonVersion}
        session={session}
        timeoutMs={timeoutMs}
        problemCount={problemSummary.error + problemSummary.warning}
      />

      {/* ---------------------------------------------------------- modals */}
      {pending && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Unsaved changes">
          <div className="modal">
            <h2>You have unsaved changes.</h2>
            <p className="muted">
              {pending.kind === 'leave'
                ? 'Leaving the workspace will discard edits that were not saved.'
                : `${pending.path} has edits that were not saved.`}
            </p>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => resolvePending('save')}>Save</button>
              <button className="btn btn-danger" onClick={() => resolvePending('discard')}>Don't Save</button>
              <button className="btn" onClick={() => resolvePending('cancel')}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        open={paletteOpen}
        commands={commands}
        files={files}
        onOpenFile={openFile}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  )
}
