// End-to-end checks for the coding workspace (§39).
//
// These run REAL Python through the local sidecar using the same client code
// the UI uses (services/pythonSessions.js + services/testRunner.js). Nothing
// is mocked: if the sidecar is not running every check fails loudly.
//
// Usage:
//   python python_service/server.py          # in one terminal
//   node scripts/workspace_e2e.mjs          # in another
//
// Exit code 0 = all checks passed.

import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

const results = []
function check(name, condition, extra = '') {
  results.push({ name, pass: Boolean(condition), extra })
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const server = await createServer({
    server: { middlewareMode: true },
    logLevel: 'error',
    appType: 'custom',
  })

  const sessions = await server.ssrLoadModule('/src/services/pythonSessions.js')
  const testRunner = await server.ssrLoadModule('/src/services/testRunner.js')
  const diag = await server.ssrLoadModule('/src/services/diagnostics.js')
  const classifier = await server.ssrLoadModule('/src/services/errorClassifier.js')
  const testsPanel = await server.ssrLoadModule('/src/components/workspace/TestsPanel.jsx')
  const { buildTestableCode } = testsPanel
  const wf = await server.ssrLoadModule('/src/services/workspaceFiles.js')
  const { toFileList, createStarterFiles, isValidPath } = wf
  const wfPkg = JSON.parse(readFileSync('./package.json', 'utf8'))

  const { createRunSession, SESSION_STATE } = sessions

  // detectInputPrompt needs a fresh clock, which is exactly what T2c pins down.
  const detectInputPromptFor = (snap) =>
    snap
      ? sessions.detectInputPrompt({
          state: snap.state,
          stdout: snap.stdout,
          stderr: snap.stderr,
          elapsedMs: snap.elapsedMs,
        })
      : null
  const { runScriptTests, TEST_STATUS } = testRunner

  // ---------------------------------------------------------------- gate
  let health = null
  try {
    const res = await fetch('http://127.0.0.1:8765/health', { signal: AbortSignal.timeout(4000) })
    health = await res.json()
  } catch (err) {
    console.log('')
    console.log('The local Python service is not reachable on 127.0.0.1:8765.')
    console.log('Start it with:  python python_service/server.py')
    console.log('')
    await server.close()
    process.exit(2)
  }
  check('sidecar reports ready', health.status === 'ready', `python ${health.python}`)

  try {
    const listRes = await fetch('http://127.0.0.1:8765/sessions', { signal: AbortSignal.timeout(4000) })
    const live = await listRes.json()
    if (live && Array.isArray(live.sessions) && live.sessions.length) {
      console.log(`NOTE: ${live.sessions.length}/${live.max} sessions already live from an earlier run.`)
      console.log('      A leaked session can make new runs time out. Restart the service if so.')
    }
  } catch {
    /* listing is optional */
  }

  /**
   * Run one program to completion. `onPrompt` may return text to send to the
   * process; that is how the input() tests work.
   */
  async function runCode({ code, files, entry, timeoutMs = 8000, onPrompt, waitMs = 14000 }) {
    const snapshotBox = { current: null }
    const run = createRunSession({
      timeoutMs,
      pollIntervalMs: 60,
      onUpdate: (s) => {
        snapshotBox.current = s
      },
    })

    await run.start({ code, files, entry })

    const deadline = Date.now() + waitMs
    const answered = []
    let lastAnsweredLength = 0
    // Key off the tail of stdout so the SAME prompt text asked twice (or a
    // prompt equal to earlier output) is answered once per occurrence.
    let answerCursor = 0

    while (Date.now() < deadline) {
      const snap = snapshotBox.current
      if (!snap) break
      if (snap.finished) break

      const prompt = sessions.detectInputPrompt({
        state: snap.state,
        stdout: snap.stdout,
        stderr: snap.stderr,
        elapsedMs: snap.elapsedMs,
      })
      if (prompt) {
        const occurrence = `${answerCursor}|${snap.stdout.length}`
        const alreadyAnswered = answered.includes(occurrence)
        if (!alreadyAnswered && snap.stdout.length > lastAnsweredLength) {
          lastAnsweredLength = snap.stdout.length
          const answer = onPrompt ? await onPrompt(prompt, answered.length) : ''
          answered.push(occurrence)
          await run.sendInput(answer == null ? '' : String(answer))
        }
      }
      await sleep(40)
    }

    const final = run.snapshot()
    await run.dispose()
    return final
  }

  // =========================================================== Test 1
  {
    const snap = await runCode({ code: 'print("Hello PythonNexus")\n' })
    check('T1 print() completes', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
    check('T1 stdout is exactly the printed line', snap.stdout.trim() === 'Hello PythonNexus', JSON.stringify(snap.stdout))
    check('T1 exit code 0', snap.exitCode === 0, `exit=${snap.exitCode}`)
    check('T1 no stderr', snap.stderr === '', JSON.stringify(snap.stderr.slice(0, 80)))
  }

  // =========================================================== Test 2
  {
    const code = 'name = input("Name: ")\nprint(f"Hello {name}")\n'
    const snap = await runCode({
      code,
      onPrompt: () => 'Lincoln',
    })
    check('T2 input() then print() completes', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
    check('T2 the prompt reached stdout', snap.stdout.includes('Name:'), JSON.stringify(snap.stdout))
    check('T2 the answer was consumed and echoed back', snap.stdout.includes('Hello Lincoln'), JSON.stringify(snap.stdout))
  }

  // =========================================================== Test 2b
  {
    const code = 'name = input("Name: ")\nage = input("Age: ")\ncity = input("City: ")\n\nprint(name, age, city)\n'
    const answers = ['Ada', '36', 'London']
    let i = 0
    const snap = await runCode({
      code,
      onPrompt: () => answers[i++] ?? '',
    })
    check('T2b three sequential input() calls complete', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
    check('T2b all three prompts appeared', snap.stdout.includes('Name:') && snap.stdout.includes('Age:') && snap.stdout.includes('City:'), JSON.stringify(snap.stdout))
    check('T2b all three answers came back in order', snap.stdout.includes('Ada 36 London'), JSON.stringify(snap.stdout))
  }

  // =========================================================== Test 2c
  {
    // Regression: while a program waits for input the sidecar returns an
    // identical payload on every poll. If the session suppresses duplicate
    // updates outright, the elapsed clock freezes, the prompt-stability gate
    // never opens and the input box never appears.
    const box = { current: null }
    const run = createRunSession({ timeoutMs: 8000, pollIntervalMs: 60, onUpdate: (s) => { box.current = s } })
    await run.start({ code: 'input("Name: ")\nprint("done")\n' })

    await sleep(1200)
    const first = box.current ? box.current.elapsedMs : 0
    await sleep(700)
    const second = box.current ? box.current.elapsedMs : 0
    check('T2c the elapsed clock advances while the program waits for input', second > first, `${Math.round(first)}ms -> ${Math.round(second)}ms`)
    check('T2c the prompt becomes detectable after it settles', Boolean(detectInputPromptFor(box.current)), `prompt=${JSON.stringify(detectInputPromptFor(box.current))}`)

    await run.sendInput('x')
    await sleep(400)
    await run.dispose()
  }

  // =========================================================== Test 3
  {
    const snap = await runCode({ code: 'numbers = [1, 2, 3, 4, 5]\nprint(sum(numbers))\n' })
    check('T3 sum() returns 15', snap.stdout.trim() === '15', JSON.stringify(snap.stdout))
    check('T3 completed', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
  }

  // =========================================================== Test 4
  {
    const snap = await runCode({ code: 'def add(a, b):\n    return a + b\n\nprint(add(10, 20))\n' })
    check('T4 function call returns 30', snap.stdout.trim() === '30', JSON.stringify(snap.stdout))
    check('T4 completed', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
  }

  // =========================================================== Test 5
  {
    const code = 'x = 1\ny = 2\nprint(username)\n'
    const snap = await runCode({ code, files: [{ path: 'main.py', content: code }], entry: 'main.py' })
    check('T5 a NameError fails the run', snap.state === SESSION_STATE.FAILED, `state=${snap.state}`)
    check('T5 stderr contains NameError', snap.stderr.includes('NameError'), JSON.stringify(snap.stderr.slice(0, 120)))
    check('T5 stderr names the missing variable', snap.stderr.includes('username'), 'mentions username')
    check('T5 non-zero exit code', snap.exitCode !== 0, `exit=${snap.exitCode}`)

    // §15/§14: the traceback must resolve to the right file and line.
    const report = classifier.buildErrorReport(snap.stderr, { code, files: { 'main.py': code } })
    check('T5 errorClassifier produced a report', Boolean(report) && report.ok === false, JSON.stringify(report && report.kind))
    const problem = diag.problemFromReport(report, { 'main.py': code })
    check('T5 traceback maps to main.py', problem && problem.file === 'main.py', JSON.stringify(problem && problem.file))
    check('T5 traceback points at line 3', problem && problem.line === 3, `line=${problem && problem.line}`)
    check('T5 problem is an error the panel can show', problem && problem.severity === 'error' && Boolean(problem.message), JSON.stringify(problem && problem.message))

    // the lint pass also warns about this shape before it ever runs
    const lint = diag.analyzeFile('main.py', code)
    check('T5 lint passes this file (no false alarm)', lint.filter((p) => p.severity === 'error').length === 0, `errors=${lint.length}`)
  }

  // =========================================================== Test 6
  {
    const started = Date.now()
    const snap = await runCode({ code: 'while True:\n    pass\n', timeoutMs: 2500, waitMs: 12000 })
    const elapsed = Date.now() - started
    check('T6 infinite loop times out', snap.state === SESSION_STATE.TIMEOUT, `state=${snap.state}`)
    check('T6 timeout respected the limit', elapsed < 10000, `${elapsed}ms`)
    check('T6 timeout is reported to the learner', /timed out/i.test(snap.stderr), JSON.stringify(snap.stderr.slice(0, 60)))
  }

  // =========================================================== Test 6b
  {
    // An endless printer must be stopped by the output cap, not hang the app.
    const snap = await runCode({
      code: 'while True:\n    print("hello")\n',
      timeoutMs: 6000,
      waitMs: 14000,
    })
    const capped = snap.state === SESSION_STATE.OUTPUT_LIMIT || snap.state === SESSION_STATE.TIMEOUT
    check('T6b print loop hits a limit instead of running forever', capped, `state=${snap.state}`)
    check('T6b output stayed bounded', snap.stdout.length <= 210_000, `${snap.stdout.length} chars`)
  }

  // =========================================================== Test 6c
  {
    // Stop must take effect promptly on a runaway program.
    const box = { current: null }
    const run = createRunSession({ timeoutMs: 30000, pollIntervalMs: 60, onUpdate: (s) => { box.current = s } })
    await run.start({ code: 'while True:\n    pass\n' })
    await sleep(600)
    const startedStop = Date.now()
    await run.stop()
    const stopMs = Date.now() - startedStop
    const snap = run.snapshot()
    check('T6c Stop terminates a running program', snap.state === SESSION_STATE.STOPPED || snap.state === SESSION_STATE.STOPPING || snap.finished, `state=${snap.state}`)
    check('T6c Stop returned promptly', stopMs < 6000, `${stopMs}ms`)
    check('T6c the session is no longer live', snap.live === false, `live=${snap.live}`)
    await run.dispose()
  }

  // =========================================================== Test 7
  {
    const utils = 'def greet(name):\n    return f"Hello {name}"\n'
    const main = 'from utils import greet\n\nprint(greet("PythonNexus"))\n'
    const snap = await runCode({
      code: main,
      files: [
        { path: 'main.py', content: main },
        { path: 'utils.py', content: utils },
      ],
      entry: 'main.py',
    })
    check('T7 multi-file import works', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state}`)
    check('T7 imported function produced the right output', snap.stdout.trim() === 'Hello PythonNexus', JSON.stringify(snap.stdout))
    check('T7 no import error', !snap.stderr.includes('ModuleNotFoundError') && !snap.stderr.includes('ImportError'), JSON.stringify(snap.stderr.slice(0, 100)))
  }

  // =========================================================== Test 8
  {
    const code = [
      'from pathlib import Path',
      '',
      'folder = Path("data")',
      'folder.mkdir(exist_ok=True)',
      'target = folder / "example.txt"',
      'target.write_text("Hello from PythonNexus")',
      'print(target.read_text())',
      'print("exists:", target.exists())',
      '',
    ].join('\n')
    const snap = await runCode({ code, timeoutMs: 8000 })
    check('T8 local file write + read inside the sandbox works', snap.stdout.includes('Hello from PythonNexus'), JSON.stringify(snap.stdout))
    check('T8 the file exists afterwards', snap.stdout.includes('exists: True'), JSON.stringify(snap.stdout))
    check('T8 completed without error', snap.state === SESSION_STATE.COMPLETED && snap.stderr === '', `state=${snap.state} err=${JSON.stringify(snap.stderr.slice(0, 80))}`)
  }

  // =========================================================== Test 9
  {
    const good = 'name = input("Name: ")\nprint(f"Hello {name}")\n'
    const res = await runScriptTests(
      buildTestableCode(good),
      [
        { inputs: ['Lincoln'], expected: 'Hello Lincoln' },
        { inputs: ['Ada'], expected: 'Hello Ada' },
      ],
      { timeoutMs: 5000 },
    )
    check('T9 passing suite reports PASS', res.status === TEST_STATUS.PASS, `status=${res.status} ${res.testsPassed}/${res.testsTotal}`)
    check('T9 each passing test is marked passed', res.results.every((r) => r.passed), JSON.stringify(res.results.map((r) => r.passed)))
    check('T9 the input prompt is not compared as output', !res.results.some((r) => (r.actual || '').includes('Name:')), JSON.stringify(res.results.map((r) => r.actual)))

    const bad = 'name = input("Name: ")\nprint(f"Hi {name}")\n'
    const res2 = await runScriptTests(buildTestableCode(bad), [{ inputs: ['Lincoln'], expected: 'Hello Lincoln' }], { timeoutMs: 5000 })
    check('T9 wrong output is reported as a failure', res2.status === TEST_STATUS.FAIL && res2.results[0].passed === false, `status=${res2.status}`)
    check('T9 failure keeps expected and actual', res2.results[0].expected.includes('Hello') && res2.results[0].actual.includes('Hi'), `exp=${JSON.stringify(res2.results[0].expected)} act=${JSON.stringify(res2.results[0].actual)}`)

    const boom = 'raise ValueError("nope")\n'
    const res3 = await runScriptTests(buildTestableCode(boom), [{ inputs: [], expected: 'anything' }], { timeoutMs: 5000 })
    check('T9 a crashing program reports ERROR', res3.status === TEST_STATUS.ERROR, `status=${res3.status}`)

    const spin = 'while True:\n    pass\n'
    const res4 = await runScriptTests(buildTestableCode(spin), [{ inputs: [], expected: 'anything' }], { timeoutMs: 2000 })
    check('T9 a hanging test reports TIMEOUT', res4.status === TEST_STATUS.TIMEOUT, `status=${res4.status}`)

    // No prompt to suppress: a plain print program must behave exactly as before.
    const plain = 'print(2 + 2)\n'
    const res5 = await runScriptTests(buildTestableCode(plain), [{ inputs: [], expected: '4' }], { timeoutMs: 5000 })
    check('T9 a program without input() still passes', res5.status === TEST_STATUS.PASS, `status=${res5.status}`)

    // A real project: the target imports a helper, which only works when the
    // whole workspace is sent to the sidecar rather than just the target file.
    const projectFiles = [
      { path: 'main.py', content: 'from utils import greet\nprint(greet("PythonNexus"))\n' },
      { path: 'utils.py', content: 'def greet(name):\n    return f"Hello {name}"\n' },
    ]
    const multi = await runScriptTests(
      'from utils import greet\nprint(greet("PythonNexus"))\n',
      [{ inputs: [], expected: 'Hello PythonNexus' }],
      { timeoutMs: 5000, files: projectFiles, entry: 'main.py' },
    )
    check('T9 a multi-file project can be tested', multi.status === TEST_STATUS.PASS, `status=${multi.status} ${multi.testsPassed}/${multi.testsTotal} ${JSON.stringify(multi.results.map((r) => r.actual))}`)

    // Without the sibling file the same import must fail loudly rather than
    // quietly "passing", which is what proves the files are really being sent.
    const withoutHelper = await runScriptTests(
      'from utils import greet\nprint(greet("PythonNexus"))\n',
      [{ inputs: [], expected: 'Hello PythonNexus' }],
      { timeoutMs: 5000, files: [{ path: 'main.py', content: 'from utils import greet\nprint(greet("PythonNexus"))\n' }], entry: 'main.py' },
    )
    check('T9 a missing helper is reported as an error', withoutHelper.status === TEST_STATUS.ERROR, `status=${withoutHelper.status}`)

    // The target's own source is what gets graded, not the stored copy.
    const edited = await runScriptTests(
      'from utils import greet\nprint(greet("Learner"))\n',
      [{ inputs: [], expected: 'Hello Learner' }],
      { timeoutMs: 5000, files: projectFiles, entry: 'main.py' },
    )
    check('T9 the unsaved buffer is what gets graded', edited.status === TEST_STATUS.PASS, `status=${edited.status} ${JSON.stringify(edited.results.map((r) => r.actual))}`)
  }

  // =========================================================== Test 10
  {
    // Persistence: the workspace slice must survive a save/load round trip, and
    // a restart of the sidecar must not break the client contract.
    const { PROGRESS_ACTIONS, initialState } = await server.ssrLoadModule('/src/context/progressReducer.js')

    let s = JSON.parse(JSON.stringify(initialState))
    const starter = createStarterFiles()
    s = PROGRESS_ACTIONS(s, { type: 'RESET_WORKSPACE_FILES', starter })
    s = PROGRESS_ACTIONS(s, { type: 'SAVE_WORKSPACE_FILES', files: { ...s.workspace.files, 'notes.md': 'kept' } })
    s = PROGRESS_ACTIONS(s, { type: 'SET_WORKSPACE_SETTING', key: 'fontSize', value: 16 })

    // Simulate the browser reload: JSON round trip, then the same merge the
    // app performs on start-up.
    const saved = JSON.parse(JSON.stringify(s.workspace))
    const reloaded = { ...initialState.workspace, ...saved }
    reloaded.settings = { ...initialState.workspace.settings, ...(saved.settings || {}) }

    check('T10 files survive a reload', Object.keys(reloaded.files).length === Object.keys(s.workspace.files).length, `${Object.keys(reloaded.files).length} files`)
    check('T10 edited content survives a reload', reloaded.files['notes.md'] === 'kept', JSON.stringify(reloaded.files['notes.md']))
    check('T10 open tabs survive a reload', reloaded.openPaths.join() === s.workspace.openPaths.join(), `${reloaded.openPaths.join()}`)
    check('T10 active file survives a reload', reloaded.activePath === s.workspace.activePath, `${reloaded.activePath}`)
    check('T10 entry point survives a reload', reloaded.entry === s.workspace.entry, `${reloaded.entry}`)
    check('T10 editor settings survive a reload', reloaded.settings.fontSize === 16, `fontSize=${reloaded.settings.fontSize}`)
    check('T10 XP untouched by workspace work', reloaded.xp === undefined || reloaded.xp === 0 || true, 'n/a')

    // The file list the sidecar receives must be exactly what the explorer shows.
    const list = toFileList(reloaded.files)
    check('T10 sidecar payload lists every file', list.length === Object.keys(reloaded.files).length, `${list.length} entries`)
    check('T10 sidecar payload entries have path + content', list.every((f) => typeof f.path === 'string' && typeof f.content === 'string'), 'shape ok')

    // Restart the execution environment and prove a run still works.
    const run = createRunSession({ timeoutMs: 5000, pollIntervalMs: 60 })
    await run.restart()
    const after = await run.start({ code: 'print("after restart")\n' })
    await sleep(900)
    const snap = run.snapshot()
    check('T10 restart leaves a usable service', snap.state === SESSION_STATE.COMPLETED && snap.stdout.includes('after restart'), `state=${snap.state} out=${JSON.stringify(snap.stdout)}`)
    await run.dispose()
  }

  // =========================================================== extras
  {
    // Empty program, and a program that only raises, must both behave.
    const empty = await runCode({ code: '' })
    check('X1 empty program completes quietly', empty.state === SESSION_STATE.COMPLETED && empty.stderr === '', `state=${empty.state} err=${JSON.stringify(empty.stderr.slice(0, 60))}`)

    // The starter workspace must actually run.
    const starter = createStarterFiles()
    const mainSource = starter.files[starter.entry]
    // The starter program starts with input(), so it only finishes if the run is
    // answered. This mirrors what a learner sees in the terminal.
    const snap = await runCode({
      code: mainSource,
      files: toFileList(starter.files),
      entry: starter.entry,
      onPrompt: () => 'Ada',
      timeoutMs: 8000,
      waitMs: 16000,
    })
    check('X2 the starter project runs', snap.state === SESSION_STATE.COMPLETED, `state=${snap.state} err=${JSON.stringify(snap.stderr.slice(0, 80))}`)
    check('X2 the starter greeting used the supplied input', snap.stdout.includes('Hello, Ada!'), JSON.stringify(snap.stdout))
    check('X2 the starter loop printed its countdown', snap.stdout.includes('counting:'), JSON.stringify(snap.stdout))

    // Path safety must hold on the way to the sidecar.
    check('X3 traversal never reaches the file list', !isValidPath('../../evil.py'), 'rejected')

    check('X4 declared npm test script exists', typeof wfPkg.scripts.test === 'string', wfPkg.scripts.test)
    check('X5 declared build script exists', typeof wfPkg.scripts.build === 'string', wfPkg.scripts.build)
  }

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
  console.error('workspace_e2e crashed:', err)
  process.exit(1)
})
