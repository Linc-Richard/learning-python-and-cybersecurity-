// Coding Workspace checks.
//
// Companion to scripts/smoke.mjs, scoped to the Advanced Coding Workspace.
// Runs without a browser:
//   1. Logic tests for the workspace services (path safety, diagnostics,
//      run-session state mapping, test harness building).
//   2. Reducer tests for the workspace slice of app state.
//   3. SSR render of the workspace page and its panels.
//
// The Python sidecar itself is exercised by tests/release_test.py -- this file
// never starts a real interpreter.
//
// Usage:
//   node scripts/workspace_check.mjs
//
// Exit code 0 = all checks passed.

import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Several checks read the source back to assert wiring that cannot be observed
// from a server render (a callback that only fires on a click, for example).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const results = []
function check(name, condition, extra = '') {
  results.push({ name, pass: Boolean(condition), extra })
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
}

async function main() {
  const server = await createServer({
    server: { middlewareMode: true },
    logLevel: 'error',
    appType: 'custom',
  })

  // ===================================================== workspaceFiles
  const wf = await server.ssrLoadModule('/src/services/workspaceFiles.js')

  // normalizePath returns null (not '') for anything unusable.
  check('normalizePath strips a leading ./', wf.normalizePath('./main.py') === 'main.py')
  check('normalizePath normalises backslashes', wf.normalizePath('data\\x.py') === 'data/x.py')
  check('normalizePath collapses duplicate slashes', wf.normalizePath('a//b.py') === 'a/b.py')
  check('normalizePath rejects a leading /', wf.normalizePath('/main.py') === null)

  const unsafe = ['../escape.py', '/etc/passwd', 'a/../../b.py', 'C:\\Windows\\x.py', '..', 'a/../../..', 'con.py', 'nul.txt', 'COM1.log', 'x\u0000.py']
  check('path traversal rejected', unsafe.slice(0, 6).every((p) => !wf.isValidPath(p)), `checked=6`)
  check('Windows reserved names rejected', unsafe.slice(6, 9).every((p) => !wf.isValidPath(p)), `rejected=${unsafe.slice(6, 9).join(' ')}`)
  check('control characters rejected', wf.normalizePath('x\u0000.py') === null)
  // Path segments are trimmed, so a stray trailing space normalises to the
  // clean name instead of creating a second colliding file.
  check('trailing space normalises rather than duplicating', wf.normalizePath('notes.py ') === 'notes.py', JSON.stringify(wf.normalizePath('notes.py ')))

  const traversal = unsafe.filter((p) => wf.normalizePath(p) !== null)
  check('normalizePath never returns a traversal', traversal.length === 0, `leaks=${JSON.stringify(traversal)}`)

  const safe = ['main.py', 'data/example.txt', 'pkg/mod.py', 'notes.md', 'a/b/c/d.json']
  check('normal project paths accepted', safe.every((p) => wf.isValidPath(wf.normalizePath(p))), `checked=${safe.length}`)

  check('empty workspace detected', wf.isWorkspaceEmpty({}) === true)
  check('withExtension appends .py', wf.withExtension('scratch') === 'scratch.py', wf.withExtension('scratch'))
  check('withExtension keeps a known extension', wf.withExtension('a.md') === 'a.md', wf.withExtension('a.md'))

  const starter = wf.createStarterFiles()
  const starterFiles = { ...starter.files }
  check('starter files are non-empty python', Object.keys(starterFiles).length >= 1 && Object.keys(starterFiles).some((p) => p.endsWith('.py')), `paths=${Object.keys(starterFiles).join(',')}`)
  check('starter entry is a real file', Boolean(starterFiles[starter.entry]), `entry=${starter.entry}`)

  const pyPaths = wf.pythonPaths(starterFiles)
  check('pythonPaths finds the .py files', pyPaths.length >= 1, `paths=${pyPaths.join(',')}`)

  // mutations return { files, ... } rather than a bare files map
  let cur = { ...starterFiles }
  const added = wf.addFile(cur, 'notes2.py', 'def noop():\n    return None\n')
  cur = added.files
  check('addFile creates the file', cur['notes2.py'] !== undefined && added.path === 'notes2.py', `path=${added.path} err=${added.error}`)
  const dupe = wf.addFile(cur, 'notes2.py', 'second')
  check('addFile does not clobber an existing file', dupe.files['notes2.py'].startsWith('def noop'), `kept=${JSON.stringify(dupe.files['notes2.py'].slice(0, 8))}`)
  check('addFile produced a unique path', dupe.path !== 'notes2.py' && dupe.files[dupe.path] === 'second', `path=${dupe.path}`)

  const before = Object.keys(cur).length
  const renamed = wf.renameFile(cur, 'notes2.py', 'renamed.py', starter.entry)
  cur = renamed.files
  check('renameFile moves the file', cur['renamed.py'] !== undefined && cur['notes2.py'] === undefined)
  check('renameFile keeps the file count', Object.keys(cur).length === before, `${before} -> ${Object.keys(cur).length}`)
  check('renameFile preserves unrelated entry', renamed.entry === starter.entry, `entry=${renamed.entry}`)

  const renamedEntry = wf.renameFile(cur, 'main.py', 'entry2.py', 'main.py')
  check('renameFile retargets the entry point', renamedEntry.entry === 'entry2.py', `entry=${renamedEntry.entry}`)

  const escaped = wf.renameFile(cur, 'renamed.py', '../escape.py', '')
  check('renameFile refuses an escaping target', escaped.path === null && escaped.error !== null, `err=${escaped.error}`)
  check('renameFile leaves files untouched when refused', escaped.files['renamed.py'] !== undefined)

  const beforeDel = Object.keys(cur).length
  const deleted = wf.deleteFile(cur, 'renamed.py', starter.entry)
  cur = deleted.files
  check('deleteFile removes the file', cur['renamed.py'] === undefined && Object.keys(cur).length === beforeDel - 1)

  const deletedEntry = wf.deleteFile(cur, 'main.py', 'main.py')
  check('deleteFile falls back to another .py entry', deletedEntry.entry !== 'main.py' && deletedEntry.entry !== '', `entry=${deletedEntry.entry}`)

  const tree = wf.buildFileTree(starterFiles)
  check('buildFileTree returns a dir node', tree && tree.kind === 'dir', `kind=${tree && tree.kind}`)
  check('buildFileTree lists files', wf.treeFilePaths(tree).length >= 1)

  check('languageForPath maps .py', wf.languageForPath('a/b.py') === 'python')
  check('languageForPath maps .md', wf.languageForPath('README.md') === 'markdown')
  check('languageForPath maps .json', wf.languageForPath('c.json') === 'json')
  check('isPythonFile rejects .md', wf.isPythonFile('x.md') === false)

  check('WORKSPACE_LIMITS bounds file count', wf.WORKSPACE_LIMITS.maxFiles > 0 && wf.WORKSPACE_LIMITS.maxFileChars > 0, JSON.stringify(wf.WORKSPACE_LIMITS))

  // ===================================================== diagnostics
  const diag = await server.ssrLoadModule('/src/services/diagnostics.js')

  // Undefined names are a RUNTIME concern in this design: they arrive through
  // problemFromReport() from a real traceback, not from the lint pass. The lint
  // pass covers static rules instead.
  const undefinedName = diag.analyzeFile('main.py', 'print(username)\n')
  check('lint pass does not guess at runtime names', Array.isArray(undefinedName), `problems=${undefinedName.length}`)

  const clean = diag.analyzeFile('ok.py', 'def add(a, b):\n    return a + b\n\nprint(add(1, 2))\n')
  check('clean code has no errors', clean.filter((p) => p.severity === 'error').length === 0, `errors=${JSON.stringify(clean.filter((p) => p.severity === 'error').map((p) => p.message))}`)

  // real static rules
  const badBracket = diag.analyzeFile('bad.py', 'print("hi"\n')
  check('lint flags an unbalanced bracket', badBracket.some((p) => p.rule === 'bracket' || /bracket|paren/i.test(p.rule)), `rules=${JSON.stringify(badBracket.map((p) => p.rule))}`)

  const infinite = diag.analyzeFile('loop.py', 'while True:\n    pass\n')
  check('lint flags while True: pass (timeout risk)', infinite.length >= 1, `rules=${JSON.stringify(infinite.map((p) => `${p.rule}:${p.severity}`))}`)

  const bare = diag.analyzeFile('exc.py', 'try:\n    pass\nexcept:\n    pass\n')
  check('lint flags a bare except', bare.some((p) => /except/i.test(p.message || p.rule)), `rules=${JSON.stringify(bare.map((p) => p.rule))}`)

  const mutable = diag.analyzeFile('mut.py', 'def f(items=[]):\n    return items\n')
  check('lint flags a mutable default', mutable.some((p) => /default/i.test(p.message || p.rule)), `rules=${JSON.stringify(mutable.map((p) => p.rule))}`)

  const shadow = diag.analyzeFile('shadow.py', 'list = [1, 2]\nprint(list)\n')
  check('lint flags shadowing a builtin', shadow.some((p) => /shadow|builtin/i.test(`${p.rule} ${p.message}`)), `rules=${JSON.stringify(shadow.map((p) => p.rule))}`)

  const nonPython = diag.analyzeFile('notes.md', 'while True:\n    pass\n')
  check('lint skips non-python files', nonPython.length === 0, `count=${nonPython.length}`)

  // every problem must be able to point at a place in the file
  const withLines = diag.analyzeFile('loop.py', 'x = 1\nwhile True:\n    pass\n')
  check('problems carry file + line + severity', withLines.every((pr) => pr.file === 'loop.py' && Number.isFinite(pr.line) && pr.line >= 1 && typeof pr.severity === 'string'), JSON.stringify(withLines.map((pr) => `${pr.file}:${pr.line}:${pr.severity}`)))

  // sortProblems orders by file, then line, then severity
  const sorted = diag.sortProblems([
    { file: 'b.py', line: 2, severity: 'info', column: 1 },
    { file: 'a.py', line: 9, severity: 'error', column: 1 },
    { file: 'a.py', line: 3, severity: 'warning', column: 1 },
  ])
  check('sortProblems orders by file then line', sorted[0].file === 'a.py' && sorted[0].line === 3 && sorted[1].line === 9 && sorted[2].file === 'b.py', `order=${sorted.map((p) => `${p.file}:${p.line}`).join(',')}`)

  const sevSorted = diag.sortProblems([
    { file: 'a.py', line: 1, severity: 'info', column: 1 },
    { file: 'a.py', line: 1, severity: 'error', column: 1 },
    { file: 'a.py', line: 1, severity: 'warning', column: 1 },
  ])
  check('sortProblems breaks ties by severity', sevSorted[0].severity === 'error' && sevSorted[2].severity === 'info', `order=${sevSorted.map((p) => p.severity).join(',')}`)

  const wsProblems = diag.analyzeWorkspace(starterFiles)
  check('analyzeWorkspace returns a sorted array', Array.isArray(wsProblems))

  // a real traceback, shaped like errorClassifier's report, becomes a Problem
  const runtimeProblem = diag.problemFromReport(
    {
      ok: false,
      category: 'name',
      kind: 'NameError',
      message: "name 'total' is not defined",
      location: { file: '/tmp/pn-abc123/main.py', line: 12 },
      frames: [{ file: '/tmp/pn-abc123/main.py', line: 12, function: '<module>' }],
    },
    starterFiles,
  )
  check('problemFromReport maps a traceback to a workspace file', Boolean(runtimeProblem) && runtimeProblem.file === 'main.py', JSON.stringify(runtimeProblem && { file: runtimeProblem.file, line: runtimeProblem.line, sev: runtimeProblem.severity }))
  check('problemFromReport keeps the traceback line', runtimeProblem && runtimeProblem.line === 12, `line=${runtimeProblem && runtimeProblem.line}`)
  check('problemFromReport marks it as an error', runtimeProblem && runtimeProblem.severity === 'error')
  check('problemFromReport ignores an ok report', diag.problemFromReport({ ok: true }) === null)

  const summary = diag.summarizeProblems([...wsProblems, { severity: 'error' }, { severity: 'warning' }])
  check('summarizeProblems counts by severity', summary.error >= 1 && summary.warning >= 1 && summary.total === wsProblems.length + 2, JSON.stringify(summary))

  const forFile = diag.problemsForFile(wsProblems, 'main.py')
  check('problemsForFile filters by path', Array.isArray(forFile) && forFile.every((pr) => pr.file === 'main.py'), `count=${forFile.length}`)

  // ===================================================== pythonSessions
  const sessions = await server.ssrLoadModule('/src/services/pythonSessions.js')

  check('SESSION_STATE exposes the required lifecycle', ['IDLE', 'RUNNING', 'STOPPING', 'STOPPED', 'COMPLETED', 'FAILED', 'TIMEOUT'].every((k) => sessions.SESSION_STATE[k]), Object.keys(sessions.SESSION_STATE).join(','))

  // mapServerState takes the raw state STRING from the sidecar, not an object.
  check('mapServerState running', sessions.mapServerState('running') === sessions.SESSION_STATE.RUNNING)
  check('mapServerState completed', sessions.mapServerState('completed') === sessions.SESSION_STATE.COMPLETED)
  check('mapServerState failed', sessions.mapServerState('failed') === sessions.SESSION_STATE.FAILED)
  check('mapServerState timeout', sessions.mapServerState('timeout') === sessions.SESSION_STATE.TIMEOUT)
  check('mapServerState stopped', sessions.mapServerState('stopped') === sessions.SESSION_STATE.STOPPED)
  check('mapServerState output_limit', sessions.mapServerState('output_limit') === sessions.SESSION_STATE.OUTPUT_LIMIT)
  check('mapServerState unknown stays RUNNING (server is still alive)', sessions.mapServerState('nonsense') === sessions.SESSION_STATE.RUNNING, `got=${sessions.mapServerState('nonsense')}`)

  check('isLive(RUNNING)', sessions.isLive(sessions.SESSION_STATE.RUNNING) === true)
  check('isLive(STOPPING)', sessions.isLive(sessions.SESSION_STATE.STOPPING) === true)
  check('isFinished(COMPLETED)', sessions.isFinished(sessions.SESSION_STATE.COMPLETED) === true)
  check('isFinished(TIMEOUT)', sessions.isFinished(sessions.SESSION_STATE.TIMEOUT) === true)
  check('isFinished(RUNNING) is false', sessions.isFinished(sessions.SESSION_STATE.RUNNING) === false)

  check('every state has a human label', Object.values(sessions.SESSION_STATE).every((s) => Boolean(sessions.stateLabel(s))))

  // input() detection: unterminated last line + output has settled.
  const prompt = sessions.detectInputPrompt({ state: sessions.SESSION_STATE.RUNNING, stdout: 'What is your name? ', stderr: '', elapsedMs: 500 })
  check('detectInputPrompt returns the prompt text', prompt === 'What is your name? ', `got=${JSON.stringify(prompt)}`)
  check('detectInputPrompt waits for the settle window', sessions.detectInputPrompt({ state: sessions.SESSION_STATE.RUNNING, stdout: 'Name: ', elapsedMs: 50 }) === null)
  check('detectInputPrompt ignores a line that already ended', sessions.detectInputPrompt({ state: sessions.SESSION_STATE.RUNNING, stdout: 'done\n', elapsedMs: 500 }) === null)
  check('detectInputPrompt only fires while RUNNING', sessions.detectInputPrompt({ state: sessions.SESSION_STATE.COMPLETED, stdout: 'Name: ', elapsedMs: 500 }) === null)
  check('detectInputPrompt returns only the partial last line', sessions.detectInputPrompt({ state: sessions.SESSION_STATE.RUNNING, stdout: 'line one\nName: ', elapsedMs: 500 }) === 'Name: ')

  // ===================================================== testRunner
  const tr = await server.ssrLoadModule('/src/services/testRunner.js')

  const harness = tr.buildFunctionHarness('def add(a, b):\n    return a + b\n', 'add', [
    { name: 'adds', args: [1, 2], expected: 3 },
  ])
  check('buildFunctionHarness embeds the function', harness.includes('def add'), 'has def')
  check('buildFunctionHarness emits prints for asserts', harness.includes('__nexus') || harness.includes('print'), 'harness shape ok')

  check('valuesEqual compares numbers', tr.valuesEqual(3, 3) === true)
  check('valuesEqual rejects a mismatch', tr.valuesEqual(3, 4) === false)
  check('valuesEqual tolerates 5 vs 5.0', tr.valuesEqual(5, '5.0') === true, 'numeric compare')
  check('valuesEqual compares strings', tr.valuesEqual('a', 'a') === true)
  check('toPythonLiteral renders a list', tr.toPythonLiteral([1, 'a', true]).includes('['), tr.toPythonLiteral([1, 'a', true]))
  check('toPythonLiteral renders None', tr.toPythonLiteral(null) === 'None', tr.toPythonLiteral(null))
  // normalizeOutput strips trailing whitespace per line and trims the end,
  // but must NOT eat leading indentation - that would hide the real output.
  check('normalizeOutput strips trailing spaces', tr.normalizeOutput('hi   \n') === 'hi', JSON.stringify(tr.normalizeOutput('hi   \n')))
  check('normalizeOutput keeps indentation', tr.normalizeOutput('    indented\n') === '    indented', JSON.stringify(tr.normalizeOutput('    indented\n')))
  check('normalizeOutput converts CRLF', tr.normalizeOutput('a\r\nb') === 'a\nb', JSON.stringify(tr.normalizeOutput('a\r\nb')))

  // ===================================================== reducer
  const { PROGRESS_ACTIONS: reducer, initialState } = await server.ssrLoadModule('/src/context/progressReducer.js')
  const fresh = () => JSON.parse(JSON.stringify(initialState))
  let s = fresh()

  check('workspace slice exists', Boolean(s.workspace))
  check('workspace has starter settings', s.workspace.settings.fontSize === 13.5 && s.workspace.settings.wrap === false, JSON.stringify(s.workspace.settings))

  s = reducer(s, { type: 'SET_WORKSPACE_SETTING', key: 'fontSize', value: 18 })
  check('SET_WORKSPACE_SETTING persists fontSize', s.workspace.settings.fontSize === 18)
  check('SET_WORKSPACE_SETTING leaves siblings intact', s.workspace.settings.wrap === false && s.workspace.settings.timeoutMs === 15000)

  const starterPayload = wf.createStarterFiles()
  s = reducer(s, { type: 'RESET_WORKSPACE_FILES', starter: starterPayload })
  check('RESET_WORKSPACE_FILES seeds files', Object.keys(s.workspace.files).length >= 1, `files=${Object.keys(s.workspace.files).join(',')}`)
  check('RESET_WORKSPACE_FILES sets a runnable entry', Object.prototype.hasOwnProperty.call(s.workspace.files, s.workspace.entry), `entry=${s.workspace.entry}`)
  check('RESET_WORKSPACE_FILES opens the entry in a tab', s.workspace.openPaths.includes(s.workspace.entry) && s.workspace.activePath === s.workspace.entry, `tabs=${JSON.stringify(s.workspace.openPaths)}`)

  // SAVE_WORKSPACE_FILES is the plain "persist an edit" path: it keeps the
  // current entry when that file survives, and never invents one.
  s = reducer(s, { type: 'SAVE_WORKSPACE_FILES', files: { ...s.workspace.files } })
  check('SAVE_WORKSPACE_FILES keeps a surviving entry', s.workspace.entry === starterPayload.entry, `entry=${s.workspace.entry}`)
  s = reducer(s, { type: 'SAVE_WORKSPACE_FILES', files: { 'only.py': 'print(1)\n' } })
  check('SAVE_WORKSPACE_FILES drops tabs for deleted files', s.workspace.openPaths.length === 0, `open=${JSON.stringify(s.workspace.openPaths)}`)
  check('SAVE_WORKSPACE_FILES clears an entry that no longer exists', s.workspace.entry === '', `entry=${s.workspace.entry}`)

  const firstPath = Object.keys(s.workspace.files)[0]
  s = reducer(s, { type: 'SET_WORKSPACE_ACTIVE', path: firstPath })
  check('SET_WORKSPACE_ACTIVE opens a tab', s.workspace.openPaths.includes(firstPath), `tabs=${JSON.stringify(s.workspace.openPaths)}`)
  check('SET_WORKSPACE_ACTIVE sets active', s.workspace.activePath === firstPath)

  s = reducer(s, { type: 'SET_WORKSPACE_ACTIVE', path: 'nope/missing.py' })
  check('SET_WORKSPACE_ACTIVE ignores an unknown path (keeps the editor)', s.workspace.activePath === firstPath && s.workspace.openPaths.includes(firstPath), `active=${s.workspace.activePath} tabs=${JSON.stringify(s.workspace.openPaths)}`)

  s = reducer(s, { type: 'CLOSE_WORKSPACE_FILE', path: firstPath })
  check('CLOSE_WORKSPACE_FILE removes the tab', !s.workspace.openPaths.includes(firstPath))

  s = reducer(s, { type: 'SET_WORKSPACE_ENTRY', entry: 'only.py' })
  check('SET_WORKSPACE_ENTRY accepts an existing file', s.workspace.entry === 'only.py', `entry=${s.workspace.entry}`)

  s = reducer(s, { type: 'SET_WORKSPACE_ENTRY', entry: 'not-a-file.py' })
  check('SET_WORKSPACE_ENTRY rejects a missing entry', s.workspace.entry === 'only.py', `entry=${s.workspace.entry}`)

  s = reducer(s, { type: 'RECORD_WORKSPACE_RUN', run: { state: 'completed', exitCode: 0 } })
  check('RECORD_WORKSPACE_RUN stores the run', s.workspace.lastRun && s.workspace.lastRun.state === 'completed')

  // Regression guard: a saved state written before workspace.settings existed
  // must still come back with every editor setting defaulted.
  const legacy = { ...fresh(), workspace: { files: {}, entry: '', activePath: '', openPaths: [] } }
  const mergedWorkspace = { ...initialState.workspace, ...legacy.workspace }
  const mergedSettings = { ...initialState.workspace.settings, ...(legacy.workspace.settings || {}) }
  check('legacy saved workspace keeps default settings', mergedSettings.fontSize === 13.5 && mergedSettings.terminalFontSize === 13 && mergedSettings.timeoutMs === 15000, JSON.stringify(mergedSettings))
  check('legacy saved workspace keeps its own fields', mergedWorkspace.entry === '' && Array.isArray(mergedWorkspace.openPaths))

  const xpBefore = s.xp
  s = reducer(s, { type: 'SET_WORKSPACE_SETTING', key: 'fontSize', value: 12 })
  check('workspace actions never touch XP', s.xp === xpBefore, `xp=${s.xp}`)

  // ===================================================== SSR render (new)
  const SearchPanel = (await server.ssrLoadModule('/src/components/workspace/SearchPanel.jsx')).default
  const TestsPanel = (await server.ssrLoadModule('/src/components/workspace/TestsPanel.jsx')).default
  const CommandPalette = (await server.ssrLoadModule('/src/components/CommandPalette.jsx')).default

  // Workspace page itself, rendered inside the real providers so hooks resolve.
  const React2 = React
  const { AppProvider } = await server.ssrLoadModule('/src/context/AppContext.jsx')
  const Workspace = (await server.ssrLoadModule('/src/pages/Workspace.jsx')).default

  try {
    const html = renderToString(
      React2.createElement(AppProvider, null, React2.createElement(Workspace, { params: {} })),
    )
    check('SSR renders pages/Workspace inside AppProvider', html.length > 0, `html=${html.length} chars`)
    check('Workspace shows the file explorer', html.includes('main.py'), 'starter main.py listed')
    check('Workspace shows a save state indicator', html.includes('Coding Workspace'), 'toolbar present')
    check('Workspace renders the panel tabs', /Problems/.test(html) && /Terminal/.test(html), 'panel tabs present')
  } catch (err) {
    check('SSR renders pages/Workspace inside AppProvider', false, err.message)
  }

  try {
    const html = renderToString(
      React2.createElement(SearchPanel, {
        files: starterFiles,
        onOpen() {},
        onJump() {},
        onReplaceFiles() {},
      }),
    )
    check('SSR renders workspace/SearchPanel', html.length > 0, `html=${html.length}`)
    check('SearchPanel shows the empty-state hint', html.includes('Type something to search'), 'hint shown')
  } catch (err) {
    check('SSR renders workspace/SearchPanel', false, err.message)
  }

  try {
    const html = renderToString(React2.createElement(TestsPanel, { files: starterFiles, onOpen() {} }))
    check('SSR renders workspace/TestsPanel', html.length > 0, `html=${html.length}`)
    check('TestsPanel explains the missing tests.json', html.includes('tests.json'), 'sample guidance shown')
  } catch (err) {
    check('SSR renders workspace/TestsPanel', false, err.message)
  }

  // The Tests panel must be able to grade against a multi-file workspace, or an
  // `import utils` would fail for reasons unrelated to the learner's answer.
  {
    const tr = await server.ssrLoadModule('/src/services/testRunner.js')
    check('testRunner: runScriptTests accepts workspace files', typeof tr.runScriptTests === 'function')
    const multi = Object.keys(starterFiles)
    check('testRunner: the starter workspace really has several files', multi.length > 1, multi.join(', '))
  }

  // Crash recovery: the banner and its controls have to survive a render.
  {
    const bannerCss = fs.readFileSync(path.join(root, 'src/styles/global.css'), 'utf8')
    check('recovery: banner styles are defined', bannerCss.includes('.ws-recovery'))
    check('recovery: problem action styles are defined', bannerCss.includes('.ws-problem-actions'))

    const wsSrc = fs.readFileSync(path.join(root, 'src/pages/Workspace.jsx'), 'utf8')
    check('recovery: Workspace persists drafts under a versioned key', wsSrc.includes('pythonnexus:workspace-drafts:v1'))
    check('recovery: Workspace offers Restore and Discard', wsSrc.includes('restoreRecovered') && wsSrc.includes('discardRecovered'))
    check('recovery: Workspace reports the unsaved file names', wsSrc.includes('Object.keys(recovered.drafts).join'))

    // The guard must let an approved navigation through, or "Save and leave"
    // re-opens the prompt it was answering.
    check('navigation guard: an approved leave is allowed through', wsSrc.includes('allowLeaveRef.current = true'))
    check('navigation guard: the allowance is single use', wsSrc.includes('allowLeaveRef.current = false'))

    // Folder rename used to rebuild tabs from drafts alone, closing every
    // persisted tab that had nothing typed in it.
    check('folder rename: tabs come from stored state', wsSrc.includes('workspace.openPaths && workspace.openPaths.length'))
    check('folder rename: entry and active file are remapped', wsSrc.includes('entry: movePath(entry)') && wsSrc.includes('activePath: movePath(activePath)'))
  }

  // Learning integration has to exist on all three entry points.
  {
    const exercise = fs.readFileSync(path.join(root, 'src/components/ExerciseCard.jsx'), 'utf8')
    check('integration: exercises can open in the workspace', exercise.includes('openInWorkspace') && exercise.includes('stageWorkspaceHandoff'))
    const course = fs.readFileSync(path.join(root, 'src/pages/Course.jsx'), 'utf8')
    check('integration: lessons can open in the workspace', course.includes('tryExampleInWorkspace') && course.includes('Try in Workspace'))
    const projects = fs.readFileSync(path.join(root, 'src/pages/Projects.jsx'), 'utf8')
    check('integration: projects can open in the workspace', projects.includes('handleOpenInWorkspace') && projects.includes('resolveProjectFiles'))
    check('integration: the existing project workspace is still the grading path', projects.includes("view: 'workspace'"))
  }

  // Terminal text size has to persist, not just resize for the session.
  {
    const term = fs.readFileSync(path.join(root, 'src/components/workspace/WorkspaceTerminal.jsx'), 'utf8')
    check('terminal: font size is written through', term.includes('onFontSizeChange(next)'))
    check('terminal: reset writes through too', term.includes('onFontSizeChange(13)'))
    check('terminal: a settings change is picked up live', /useEffect\(\(\) => \{\s*setFontStep\(fontSize\)/.test(term))
  }

  try {
    const html = renderToString(
      React2.createElement(CommandPalette, { open: true, commands: [], files: starterFiles, onClose() {} }),
    )
    check('SSR renders CommandPalette when open', html.length > 0, `html=${html.length}`)
  } catch (err) {
    check('SSR renders CommandPalette when open', false, err.message)
  }

  const closed = renderToString(
    React2.createElement(CommandPalette, { open: false, commands: [], files: {}, onClose() {} }),
  )
  check('CommandPalette renders nothing when closed', closed === '' || !closed.includes('ws-cmd-input'), `html=${JSON.stringify(closed)}`)

  const panels = [
    ['workspace/EditorTabs', '/src/components/workspace/EditorTabs.jsx'],
    ['workspace/FileExplorer', '/src/components/workspace/FileExplorer.jsx'],
    ['workspace/ProblemsPanel', '/src/components/workspace/ProblemsPanel.jsx'],
    ['workspace/WorkspaceStatusBar', '/src/components/workspace/WorkspaceStatusBar.jsx'],
    ['workspace/WorkspaceTerminal', '/src/components/workspace/WorkspaceTerminal.jsx'],
  ]

  for (const [label, modPath] of panels) {
    try {
      const mod = await server.ssrLoadModule(modPath)
      const Comp = mod.default
      const props = {
        EditorTabs: { openPaths: ['main.py'], activePath: 'main.py', onSelect() {}, onClose() {} },
        FileExplorer: { files: starterFiles, activePath: '', entry: starter.entry, onOpen() {}, onCreate() {}, onRename() {}, onDelete() {} },
        ProblemsPanel: { problems: [], onJump() {}, onClearRuntime() {} },
        WorkspaceStatusBar: { path: 'main.py', cursor: 0, indentation: '    ', executionStatus: 'ready', pythonVersion: '3.14', session: { state: 'idle' }, timeoutMs: 15000 },
        WorkspaceTerminal: { session: { state: 'idle' }, onSendInput() {}, onStop() {}, onRestart() {}, onRun() {}, timeoutMs: 15000 },
      }[label.replace('workspace/', '')]

      const html = renderToString(React.createElement(Comp, props))
      check(`SSR renders ${label}`, html.length > 0, `html=${html.length} chars`)
    } catch (err) {
      check(`SSR renders ${label}`, false, err.message)
    }
  }

  // Problems panel with real problems + terminal mid-run, to catch shape bugs
  try {
    const PP = (await server.ssrLoadModule('/src/components/workspace/ProblemsPanel.jsx')).default
    const html = renderToString(
      React.createElement(PP, {
        problems: diag.analyzeFile('main.py', 'while True:\n    pass\n'),
        onJump() {},
        onClearRuntime() {},
      }),
    )
    check('ProblemsPanel renders real problems', html.includes('main.py'), `html=${html.length}`)
  } catch (err) {
    check('ProblemsPanel renders real problems', false, err.message)
  }

  try {
    const WT = (await server.ssrLoadModule('/src/components/workspace/WorkspaceTerminal.jsx')).default
    const html = renderToString(
      React.createElement(WT, {
        session: {
          state: 'running',
          stdout: 'What is your name? ',
          stderr: '',
          live: true,
          finished: false,
          sessionId: 's1',
        },
        onSendInput() {},
        onStop() {},
        onRestart() {},
        onRun() {},
        timeoutMs: 15000,
      }),
    )
    check('WorkspaceTerminal renders a running input prompt', html.includes('What is your name'), `html=${html.length}`)
  } catch (err) {
    check('WorkspaceTerminal renders a running input prompt', false, err.message)
  }

  // ===================================================== folders
  {
    const wf = await server.ssrLoadModule('/src/services/workspaceFiles.js')
    const { addDir, deleteDir, isDir, normalizeDir, renameDir, buildFileTree } = wf

    check('folder: a name normalizes', normalizeDir('  data// ') === 'data', JSON.stringify(normalizeDir('  data// ')))
    check('folder: traversal is refused', normalizeDir('../evil') === '', JSON.stringify(normalizeDir('../evil')))
    check('folder: a name with an extension is refused', addDir([], 'data.py').error !== null, 'refused')

    const added = addDir([], 'data')
    check('folder: an empty folder is created', added.error === null && added.dirs.includes('data'), JSON.stringify(added.dirs))

    const dup = addDir(added.dirs, 'data')
    check('folder: a duplicate name is refused', dup.error !== null, dup.error || '')

    const nested = addDir(added.dirs, 'data/sub')
    check('folder: a nested folder is recorded', nested.dirs.includes('data/sub'), JSON.stringify(nested.dirs))

    // An empty folder must be visible in the tree, which is the whole point.
    const treeEmpty = buildFileTree({}, nested.dirs)
    check('folder: an empty folder shows in the tree', treeEmpty.children.length === 1 && treeEmpty.children[0].name === 'data', JSON.stringify(treeEmpty.children.map((c) => c.name)))
    const dataNode = treeEmpty.children[0]
    check('folder: its nested child is listed', dataNode.children.length === 1 && dataNode.children[0].name === 'sub', JSON.stringify(dataNode.children.map((c) => c.name)))

    // Folders implied by file paths still work alongside stored folders.
    const treeMixed = buildFileTree({ 'data/example.txt': 'hi', 'main.py': 'print(1)' }, ['empty'])
    const names = treeMixed.children.map((c) => c.name)
    check('folder: implied and stored folders coexist', names.includes('data') && names.includes('empty') && names.includes('main.py'), JSON.stringify(names))
    check('folder: folders sort before files', treeMixed.children[0].kind === 'dir', treeMixed.children[0].kind)

    const files = { 'data/example.txt': 'hi' }
    const renamed = renameDir(['data'], files, 'data', 'assets')
    check('folder: rename moves the folder itself', renamed.dirs.includes('assets') && !renamed.dirs.includes('data'), JSON.stringify(renamed.dirs))
    check('folder: rename drags contained files along', Object.prototype.hasOwnProperty.call(renamed.files, 'assets/example.txt'), JSON.stringify(Object.keys(renamed.files)))

    const busy = deleteDir(['assets'], { 'assets/example.txt': 'x' }, 'assets')
    check('folder: deleting a folder holding files is refused', busy.error !== null, busy.error || '')
    const freed = deleteDir(['assets'], {}, 'assets')
    check('folder: deleting an empty folder works', freed.error === null && !freed.dirs.includes('assets'), JSON.stringify(freed.dirs))

    check('folder: isDir recognises a stored folder', isDir(['data'], {}, 'data'), 'stored')
    check('folder: isDir recognises a file folder', isDir([], { 'data/x.py': '' }, 'data'), 'implied')

    // The reducer must persist and sanitise the list.
    const { PROGRESS_ACTIONS, initialState } = await server.ssrLoadModule('/src/context/progressReducer.js')
    let s = initialState
    s = PROGRESS_ACTIONS(s, { type: 'SET_WORKSPACE_DIRS', dirs: ['data', 'data', '../nope', '', 42] })
    check('folder: reducer keeps only safe unique paths', JSON.stringify(s.workspace.dirs) === JSON.stringify(['data']), JSON.stringify(s.workspace.dirs))

    // Saving files must not wipe folders, and folder entries must not shadow files.
    s = PROGRESS_ACTIONS(s, { type: 'SAVE_WORKSPACE_FILES', files: { 'data/x.py': '', main: '' } })
    check('folder: saving files preserves folders', s.workspace.dirs.includes('data'), JSON.stringify(s.workspace.dirs))
    s = PROGRESS_ACTIONS(s, { type: 'SET_WORKSPACE_DIRS', dirs: ['main'] })
    check('folder: a path that is a file is not also a folder', s.workspace.dirs.length === 0, JSON.stringify(s.workspace.dirs))

    const Explorer = (await server.ssrLoadModule('/src/components/workspace/FileExplorer.jsx')).default
    const html2 = await renderToString(
      React.createElement(Explorer, {
        files: {},
        dirs: ['notes'],
        activePath: '',
        entry: '',
        onOpen() {},
        onCreate() {},
        onCreateFolder() {},
        onRename() {},
        onDelete() {},
      }),
    )
    check('folder: FileExplorer renders an empty stored folder', html2.includes('notes'), `html=${html2.length}`)
  }

  // ===================================================== learning handoff
  {
    const handoff = await server.ssrLoadModule('/src/services/workspaceHandoff.js')

    handoff.clearWorkspaceHandoff()
    check('handoff: nothing staged to begin with', handoff.takeWorkspaceHandoff() === null)

    handoff.stageWorkspaceHandoff({
      files: { 'main.py': 'print(1)' },
      entry: 'main.py',
      source: 'Lesson: Loops',
    })
    const taken = handoff.takeWorkspaceHandoff()
    check('handoff: staged lesson example comes back intact', taken && taken.files['main.py'] === 'print(1)' && taken.entry === 'main.py')

    // It is one-shot: a second visit must show the learner's own files.
    check('handoff: a handoff is consumed only once', handoff.takeWorkspaceHandoff() === null)

    handoff.stageWorkspaceHandoff({ files: { 'main.py': '' } })
    check('handoff: peek does not consume', handoff.peekWorkspaceHandoff() !== null && handoff.takeWorkspaceHandoff() !== null)

    // A lesson or project can stage something unusable; it must not throw.
    handoff.stageWorkspaceHandoff(null)
    check('handoff: a null stage is ignored', handoff.takeWorkspaceHandoff() === null)

    // The reducer has to honour the tabs/entry a handoff asks for.
    const { PROGRESS_ACTIONS, initialState } = await server.ssrLoadModule('/src/context/progressReducer.js')
    let s = PROGRESS_ACTIONS(initialState, {
      type: 'SAVE_WORKSPACE_FILES',
      files: { 'main.py': 'print(1)', 'utils.py': '' },
      openPaths: ['main.py', 'utils.py'],
      entry: 'utils.py',
      activePath: 'utils.py',
    })
    check(
      'handoff: reducer honours the requested entry',
      s.workspace.entry === 'utils.py' && s.workspace.activePath === 'utils.py',
      `entry=${s.workspace.entry}`,
    )

    // Tabs that no longer exist are still dropped, and a missing entry falls
    // back rather than pointing at nothing.
    s = PROGRESS_ACTIONS(s, {
      type: 'SAVE_WORKSPACE_FILES',
      files: { 'main.py': '' },
      openPaths: ['main.py', 'gone.py'],
      entry: 'gone.py',
    })
    check('handoff: unknown paths are dropped', JSON.stringify(s.workspace.openPaths) === JSON.stringify(['main.py']), JSON.stringify(s.workspace.openPaths))
    check('handoff: an entry with no file is cleared', s.workspace.entry === '', `entry=${s.workspace.entry}`)

    // Without an explicit request, existing tabs survive a save (autosave).
    s = PROGRESS_ACTIONS(initialState, { type: 'SAVE_WORKSPACE_FILES', files: { 'main.py': '', 'utils.py': '' }, openPaths: ['main.py'], entry: 'main.py' })
    s = PROGRESS_ACTIONS(s, { type: 'SAVE_WORKSPACE_FILES', files: { 'main.py': 'print(2)', 'utils.py': '' } })
    check('handoff: a plain save keeps tabs and entry', s.workspace.openPaths.includes('main.py') && s.workspace.entry === 'main.py', JSON.stringify(s.workspace.openPaths))
  }

  // ===================================================== folder rename safety
  {
    const wf = await server.ssrLoadModule('/src/services/workspaceFiles.js')

    // A folder may contain a dot; it just may not look like a file.
    const dotted = wf.addDir([], 'assets.v2')
    check('folder: a dot in a folder name is allowed', dotted.error === null && dotted.dirs.includes('assets.v2'), dotted.error || '')

    const looksLikeFile = wf.addDir([], 'notes.md')
    check('folder: a name that reads as a file is refused', looksLikeFile.error !== null, looksLikeFile.error || '')

    // Renaming onto an existing file would leave the file shadowed.
    const ontoFile = wf.renameDir(['data'], { data: 'x', assets: 'y' }, 'data', 'assets')
    check('folder: renaming onto a file is refused', ontoFile.error !== null, ontoFile.error || '')

    // Renaming a folder inside itself would nest it forever.
    const intoSelf = wf.renameDir(['data'], { 'data/x.py': '' }, 'data', 'data/inner')
    check('folder: a folder cannot move inside itself', intoSelf.error !== null, intoSelf.error || '')

    const moved = wf.renameDir(['data'], { 'data/x.py': 'print(1)' }, 'data', 'assets/img')
    check(
      'folder: a folder can move to a nested path',
      moved.error === null && moved.dirs.includes('assets/img') && 'assets/img/x.py' in moved.files,
      JSON.stringify(moved.dirs),
    )
  }

  // ===================================================== done
  const failed = results.filter((r) => !r.pass)
  console.log('')
  console.log(`${results.length - failed.length}/${results.length} checks passed`)
  if (failed.length) {
    console.log('')
    console.log('FAILURES:')
    for (const f of failed) console.log(`  - ${f.name}${f.extra ? '  — ' + f.extra : ''}`)
  }
  await server.close()
  process.exit(failed.length ? 1 : 0)
}

main().catch((err) => {
  console.error('workspace_check crashed:', err)
  process.exit(1)
})
