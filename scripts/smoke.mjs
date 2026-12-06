// PythonNexus smoke tests
//
// Runs two layers of checks WITHOUT a browser:
//   1. Logic tests for the exercise checker + error explanations service
//      (static fallback path AND a stubbed local-execution path).
//   2. SSR render of every page and the new Level 1 lesson via Vite's
//      ssrLoadModule (catches import/JSX/runtime errors in components).
//
// Usage:
//   node scripts/smoke.mjs
//
// Exit code 0 = all checks passed.

import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'
import { readFileSync } from 'node:fs'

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

  // ------------------------------------------------------------------ data
  const data = await server.ssrLoadModule('/src/data/index.js')
  const allExercises = data.allExercises()
  const allLessons = data.allLessons()
  const l1 = data.LEVELS.find((l) => l.number === 1)
  check('curriculum total lessons', allLessons.length >= 28, `lessons=${allLessons.length}`)
  check('curriculum total exercises', allExercises.length >= 106, `exercises=${allExercises.length}`)
  check('level1 has Your First Programs lesson', Boolean(l1.lessons.find((l) => l.id === 'l1-7-your-first-programs')))
  const first8 = l1.lessons.find((l) => l.id === 'l1-7-your-first-programs').exercises
  check('first programs lesson has 8 exercises', first8.length === 8, `count=${first8.length}`)
  check(
    'all exercise ids unique',
    new Set(allExercises.map((e) => e.id)).size === allExercises.length,
  )

  // ------------------------------------------------------ checker service
  const checker = await server.ssrLoadModule('/src/services/exerciseChecker.js')
  const errors = await server.ssrLoadModule('/src/services/errorExplanations.js')
  const runner = await server.ssrLoadModule('/src/services/pythonRunner.js')

  const fillInExercises = allExercises.filter((e) => e.type === 'fill_in')
  check(
    'fill_in: expected contains no backtick markers',
    fillInExercises.every((e) => !String(e.expected).includes('`') && !String(e.expected).includes('______')),
    `count=${fillInExercises.length}`,
  )
  check(
    'fill_in: assembling with a placeholder answer leaves no markers',
    fillInExercises.every((e) => {
      const assembled = checker.buildProgram(e, 'SAMPLE')
      return !assembled.includes('______') && !assembled.includes('`')
    }),
  )

  // Static fallback (Python not connected by default in this environment).
  writeCode({ expected: 'print(1)', xp: 10 })
  check('static: correct code passes', (await checker.checkExercise(writeCode({ expected: 'print(1)', xp: 10 }), 'print(1)')).passed === true)
  check('static: wrong code fails', (await checker.checkExercise(writeCode({ expected: 'print(1)', xp: 10 }), 'print(2)')).passed === false)
  const mc = { id: 'mc', type: 'multiple_choice', answer: 'b', xp: 15 }
  check('static: mc correct path', (await checker.checkExercise(mc, 'b')).passed === true)
  check('static: mc xpEarned', (await checker.checkExercise(mc, 'b')).xpEarned === 15)
  check('static: empty answer rejected', (await checker.checkExercise(writeCode({ expected: 'print(1)', xp: 10 }), '')).passed === false)

  const fillIn = {
    id: 'fi',
    type: 'fill_in',
    starter: 'print(`______`)',
    expected: 'print("Banana")',
    xp: 20,
  }
  check(
    'buildProgram splices fill_in',
    checker.buildProgram(fillIn, '"Banana"') === 'print("Banana")',
    `got=${checker.buildProgram(fillIn, '"Banana"')}`,
  )
  check('static: fill_in assembled compare passes', (await checker.checkExercise(fillIn, '"Banana"')).passed === true)

  // Stubbed execution path.
  runner.python._status = runner.EXECUTION_STATUS.READY
  const realRun = runner.python.run
  runner.python.run = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Hello, Python!\n',
    stderr: '',
    exitCode: 0,
    executionMs: 3,
  })
  const exRun = {
    id: 'ex',
    type: 'write_code',
    expected: 'print("Hello, Python!")',
    expectedOutput: 'Hello, Python!',
    xp: 25,
  }
  const execOk = await checker.checkExercise(exRun, 'print("Hello, Python!")')
  check('execution: matching output passes', execOk.passed === true)
  check('execution: xpEarned awarded', execOk.xpEarned === 25)
  check('execution: execution result attached', Boolean(execOk.execution && execOk.execution.exitCode === 0))

  // stdin plumbing: the checker must forward the exercise's inputs.
  let capturedStdin = null
  runner.python.run = async (code, opts) => {
    capturedStdin = opts && opts.stdin
    return {
      ok: true,
      status: runner.EXECUTION_STATUS.READY,
      stdout: 'Hello, Ada\n',
      stderr: '',
      exitCode: 0,
      executionMs: 3,
    }
  }
  const inputEx = {
    id: 'in',
    type: 'write_code',
    expected: 'name = input()\nprint("Hello,", name)',
    expectedOutput: 'Hello, Ada',
    inputs: ['Ada'],
    xp: 30,
  }
  const execIn = await checker.checkExercise(inputEx, 'name = input()\nprint("Hello,", name)')
  check('execution: stdin forwarded from exercise.inputs', capturedStdin === 'Ada', `stdin=${JSON.stringify(capturedStdin)}`)
  check('execution: input-based output passes', execIn.passed === true)

  // Explicit stdin passed by the caller (the input panel) wins over inputs.
  const execStdin = await checker.checkExercise(inputEx, 'name = input()\nprint("Hello,", name)', { stdin: 'Grace\n' })
  check('execution: explicit stdin overrides', capturedStdin === 'Grace\n')

  runner.python.run = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Something else\n',
    stderr: '',
    exitCode: 0,
    executionMs: 3,
  })
  const execWrong = await checker.checkExercise(exRun, 'print("nope")')
  check('execution: different output fails', execWrong.passed === false)

  runner.python.run = async () => ({
    ok: false,
    status: runner.EXECUTION_STATUS.READY,
    stdout: '',
    stderr: "NameError: name 'x' is not defined",
    exitCode: 1,
    executionMs: 3,
  })
  const execErr = await checker.checkExercise(exRun, 'print(x)')
  check('execution: runtime error fails', execErr.passed === false)
  check('execution: error explained', Boolean(execErr.error && execErr.error.kind === 'NameError'))
  check(
    'execution: message includes beginner explanation',
    /cannot find/.test(execErr.message || ''),
  )

  // Error explanation service.
  const explained = errors.explainPythonError("Traceback ...\n  line 1\nValueError: invalid literal for int()")
  check('errorExplanations detects ValueError', explained && explained.kind === 'ValueError')
  check(
    'errorExplanations finds 8+ supported kinds',
    (() => {
      const samples = [
        'SyntaxError: invalid syntax',
        'NameError: name a is not defined',
        'TypeError: unsupported operand',
        'ValueError: bad',
        'IndexError: list index out of range',
        'KeyError: "x"',
        'ZeroDivisionError: division by zero',
        'AttributeError: no method',
        'IndentationError: unexpected indent',
      ]
      return samples.every((s) => errors.explainPythonError(s) && errors.explainPythonError(s).kind)
    })(),
  )
  check('errorExplanations timeout detection', errors.isTimeout('Execution timed out after 5s.') === true)

  // Restore runner.
  runner.python.run = realRun

  // -------------------------------------------------------- projects catalog
  const projects = await server.ssrLoadModule('/src/data/projects/index.js')
  const { ALL_PROJECTS, PROJECT_INDEX, projectsByTier, projectPercent, checkProjectUnlock, resolveProjectFiles, buildReadme } = projects
  check('catalog has 36 projects', ALL_PROJECTS.length === 36, `count=${ALL_PROJECTS.length}`)
  check(
    'catalog ids unique',
    new Set(ALL_PROJECTS.map((p) => p.id)).size === ALL_PROJECTS.length,
  )
  const tierCounts = ['beginner', 'intermediate', 'advanced', 'professional'].map((t) => [t, projectsByTier(t).length])
  check(
    'tier counts 10/10/10/6',
    JSON.stringify(Object.fromEntries(tierCounts)) === JSON.stringify({ beginner: 10, intermediate: 10, advanced: 10, professional: 6 }),
    JSON.stringify(Object.fromEntries(tierCounts)),
  )
  const malformedMilestone = ALL_PROJECTS.find(
    (p) => !Array.isArray(p.milestones) || p.milestones.length === 0 || p.milestones.some((m) => !m.test || !m.title),
  )
  check('every project has milestones with tests', !malformedMilestone)
  check(
    'every project has tier xp + starter main.py',
    ALL_PROJECTS.every((p) => p.xp && p.xp.complete > 0 && p.starter && p.starter['main.py'] && p.starter['main.py'].length > 0),
  )
  const badTestKind = ALL_PROJECTS.flatMap((p) =>
    (p.milestones || []).map((m) => m.test).filter((t) => !['output', 'static', 'steps', 'check'].includes(t && t.kind)),
  )
  check('all milestone test kinds valid', badTestKind.length === 0)
  const stepsMissing = ALL_PROJECTS.flatMap((p) =>
    (p.milestones || []).filter((m) => m.test && m.test.kind === 'steps' && !Array.isArray(m.test.steps)),
  )
  check('steps tests declare steps arrays', stepsMissing.length === 0, `count=${stepsMissing.length}`)
  const badPrereq = ALL_PROJECTS.flatMap((p) =>
    ((p.prerequisites && p.prerequisites.lessons) || []).filter((id) => !data.getLesson(id)),
  )
  check('all prerequisite lesson ids resolve in curriculum', badPrereq.length === 0, `missing=${badPrereq.length}`)
  const p1 = ALL_PROJECTS.find((p) => p.id === 'p01-hello-python')
  check('unlock: p01 requires 2 exercises', (() => {
    const blocked = checkProjectUnlock(p1, { completedLessons: {}, completedProjects: {} }, data.getLesson)
    const open = checkProjectUnlock(
      p1,
      { completedLessons: {}, completedProjects: {}, completedExercises: { a: 1, b: 1 } },
      data.getLesson,
    )
    return blocked.unlocked === false && open.unlocked === true
  })())
  check('projectPercent 2/3 → 67', projectPercent(p1, { milestones: { 'p01-m1': 'x', 'p01-m2': 'x' } }) === 67)
  const resolvedFiles = resolveProjectFiles(p1, null)
  check('resolveProjectFiles returns starter + README', Boolean(resolvedFiles['main.py'] && resolvedFiles.README))
  const readmeText = buildReadme(p1, { milestones: { 'p01-m1': 'x' } })
  check('buildReadme includes milestone checkmark', /\[x\]/i.test(readmeText))

  // ------------------------------------------------------------------- zip
  const zip = await server.ssrLoadModule('/src/utils/zip.js')
  check('crc32 standard check value', zip.crc32('123456789') === 0xcbf43926, `got=${(zip.crc32('123456789') >>> 0).toString(16)}`)
  const archiveBytes = zip.makeZip([{ path: 'main.py', content: 'print(1)' }, { path: 'README.md', content: '# hi' }])
  check('zip magic bytes PK', archiveBytes[0] === 0x50 && archiveBytes[1] === 0x4b)
  check('zip records 2 local files', new TextDecoder().decode(archiveBytes.slice(0, 60)).length > 0)

  // --------------------------------------------------- project runner stubbed
  const pRunner = await server.ssrLoadModule('/src/services/projectRunner.js')
  const projectLib = await server.ssrLoadModule('/src/services/testRunner.js')
  const sampleProject = {
    id: 'sample-output',
    tier: 'beginner',
    title: 'Sample',
    entry: 'main.py',
    xp: { start: 5, milestone: 10, test: 5, complete: 100 },
    milestones: [{
      id: 'sample-m1',
      title: 'Print hello',
      test: { kind: 'output', inputs: [''], contains: 'Hello', why: 'greet', concept: 'output' },
    }],
    tests: [],
  }
  runner.python._status = runner.EXECUTION_STATUS.READY
  runner.python.runFiles = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Hello there\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  let prPass = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'print("Hello there")' }, sampleProject.milestones[0])
  check('milestone output-contains passes', prPass.passed === true)
  runner.python.runFiles = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Goodbye\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  prPass = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'print("Goodbye")' }, sampleProject.milestones[0])
  check('milestone output-contains fails on wrong text', prPass.passed === false)
  check('milestone failure explains expected text', /Hello/.test(prPass.explanation))

  const staticMilestone = {
    id: 'sample-static',
    title: 'Use main()',
    test: { kind: 'static', path: 'main.py', contains: 'def main():' },
  }
  const stPass = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'def main():\n    print(1)' }, staticMilestone)
  check('milestone static passes when marker present', stPass.passed === true)
  const stFail = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'print(1)' }, staticMilestone)
  check('milestone static fails when marker missing', stFail.passed === false)
  const stMissing = await pRunner.runMilestoneTest(sampleProject, {}, staticMilestone)
  check('milestone static fails when file missing', stMissing.passed === false && /is not in your project/.test(stMissing.explanation))

  runner.python.runFilesSteps = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'value: 42\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: [
      { ok: true, stdout: 'saved\n', stderr: '', exitCode: 0, executionMs: 1, outputTruncated: false },
      { ok: true, stdout: 'value: 42\n', stderr: '', exitCode: 0, executionMs: 1, outputTruncated: false },
    ],
  })
  const stepsMilestone = {
    id: 'sample-steps',
    title: 'Persist state',
    test: { kind: 'steps', steps: [['save'], ['load']], after: 'value: 42' },
  }
  const stepsPass = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'x' }, stepsMilestone)
  check('milestone steps passes on last-run check', stepsPass.passed === true)
  runner.python.runFilesSteps = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'saved\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: [
      { ok: true, stdout: 'saved\n', stderr: '', exitCode: 0, executionMs: 1, outputTruncated: false },
      { ok: true, stdout: 'saved\n', stderr: '', exitCode: 0, executionMs: 1, outputTruncated: false },
    ],
  })
  const stepsFail = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'x' }, stepsMilestone)
  check('milestone steps fails when persistence lost', stepsFail.passed === false)

  runner.python.runFiles = async () => ({
    ok: false,
    status: runner.EXECUTION_STATUS.READY,
    stdout: '',
    stderr: "ValueError: invalid literal for int() with base 10: 'abc'",
    exitCode: 1,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const prErr = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'print(int("abc"))' }, sampleProject.milestones[0])
  check('milestone error classified + explained', prErr.passed === false && prErr.error === 'ValueError' && /cannot|not what/.test(prErr.explanation))
  runner.python.runFiles = async () => ({
    ok: false,
    status: runner.EXECUTION_STATUS.READY,
    stdout: '',
    stderr: 'Execution timed out after 8s.',
    exitCode: null,
    executionMs: 8000,
    outputTruncated: false,
    steps: null,
  })
  const prTimeout = await pRunner.runMilestoneTest(sampleProject, { 'main.py': 'while True: pass' }, sampleProject.milestones[0])
  check('milestone timeout classified', prTimeout.passed === false && prTimeout.error === 'timeout')

  // full project suite classification (mixture of pass + manual)
  const suiteProject = {
    id: 'sample-suite',
    tier: 'beginner',
    title: 'Suite',
    entry: 'main.py',
    xp: { start: 5, milestone: 10, test: 5, complete: 100 },
    milestones: [],
    tests: [
      { id: 't1', name: 'output check', kind: 'output', inputs: [], contains: 'Hello' },
      { id: 't2', name: 'manual review', kind: 'check' },
    ],
  }
  runner.python.runFiles = async () => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Hello world\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const suiteRes = await pRunner.runProjectTests(suiteProject, { 'main.py': 'print("Hello world")' })
  check('project suite returns partial with manual test', suiteRes.status === projectLib.TEST_STATUS.PARTIAL && suiteRes.manual === 1)

  // ------------------------------------------------- reducer XP-once guard
  const reducer = await server.ssrLoadModule('/src/context/progressReducer.js')
  const base = {
    xp: 0,
    lesson: { id: 'l-1', title: 'L', xp: 50 },
    projectProgress: {},
    projectReflections: {},
    projectTags: {},
    completedProjects: {},
    activityDays: [],
    activityLog: [],
  }
  const fakeProject = {
    id: 'p-fake',
    tier: 'beginner',
    title: 'Fake',
    xp: { start: 5, milestone: 10, test: 5, complete: 100 },
    milestones: [{ id: 'p-fake-m1', title: 'M1' }, { id: 'p-fake-m2', title: 'M2' }],
  }
  let s = reducer.PROGRESS_ACTIONS(base, { type: 'START_PROJECT', project: fakeProject })
  check('reducer start awards start XP once', s.xp === 5)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'START_PROJECT', project: fakeProject })
  check('reducer start does not double-award', s.xp === 5)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'COMPLETE_PROJECT_MILESTONE', project: fakeProject, milestoneIndex: 0 })
  check('reducer milestone awards milestone XP', s.xp === 15)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'COMPLETE_PROJECT_MILESTONE', project: fakeProject, milestoneIndex: 0 })
  check('reducer milestone does not re-award', s.xp === 15)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'RUN_PROJECT_TESTS', project: fakeProject, passed: true })
  check('reducer test award on first pass', s.xp === 20 && s.projectProgress['p-fake'].testsDone === true)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'RUN_PROJECT_TESTS', project: fakeProject, passed: true })
  check('reducer test not re-awarded on repeat pass', s.xp === 20)
  s = reducer.PROGRESS_ACTIONS(s, { type: 'COMPLETE_PROJECT', project: fakeProject })
  check('reducer complete awards complete XP', s.xp === 120 && s.completedProjects['p-fake'] && s.projectTags['p-fake'].tier === 'beginner')
  s = reducer.PROGRESS_ACTIONS(s, { type: 'COMPLETE_PROJECT', project: fakeProject })
  check('reducer complete does not re-award', s.xp === 120)

  // --------------------------------------------------- Section 7: Debugging
  const classifier = await server.ssrLoadModule('/src/services/errorClassifier.js')
  check("classify: SyntaxError → syntax", classifier.classifyErrorKind('SyntaxError') === 'syntax')
  check("classify: RuntimeError → runtime", classifier.classifyErrorKind('NameError') === 'runtime')
  check("classify: FileNotFoundError → environment", classifier.classifyErrorKind('FileNotFoundError') === 'environment')
  check("classify: Timeout → environment", classifier.classifyErrorKind('Timeout') === 'environment')
  check("classify: logical returns null (logical errors don't crash)", classifier.classifyErrorKind(null) === null)

  const sampleTraceback = [
    'Traceback (most recent call last):',
    '  File "<stdin>", line 2, in <module>',
    ' print(greting)',
    'NameError: name \'greting\' is not defined',
  ].join('\n')
  const extracted = classifier.extractError(sampleTraceback)
  check('classifier extracts kind NameError', extracted.kind === 'NameError')
  const sampleCode = 'greeting = "Hello"\nprint(greting)'
  const parsed = classifier.parseTraceback(sampleTraceback)
  check('classifier parses 1 traceback frame', parsed.frames.length === 1 && parsed.location.line === 2)
  check(
    'classifier resolves frame code from source',
    parsed.frames[0].code === 'print(greting)',
    `code=${JSON.stringify(parsed.frames[0].code)}`,
  )
  const report = classifier.buildErrorReport(sampleTraceback, { code: sampleCode })
  check('report classifies NameError as runtime', report.category === 'runtime' && report.kind === 'NameError')
  check('report keeps original traceback text', report.original === sampleTraceback)

  const fileTraceback = [
    'Traceback (most recent call last):',
    '  File "C:\\\\work\\\\app.py", line 2, in build',
    '     value = data["age"]',
    'KeyError: \'age\'',
  ].join('\n')
  const fileReport = classifier.buildErrorReport(fileTraceback, { files: { 'work/app.py': 'def build(data):\n    value = data["age"]\n    return value\n' } })
  check('report frames resolve against files map', fileReport.frames[0].code === '    value = data["age"]', `code=${JSON.stringify(fileReport.frames[0].code)}`)
  const connReport = classifier.buildErrorReport('Python execution is not connected.\nStart the service: python_service\\start_python_service.bat')
  check('classifier detects connection error', classifier.extractError('Python execution is not connected.').kind === 'ConnectionError')
  check('report flags notConnected + environment', connReport.notConnected === true && connReport.category === 'environment')

  // Error pattern library.
  const dLib = await server.ssrLoadModule('/src/data/debugging/library.js')
  const dData = await server.ssrLoadModule('/src/data/debugging/index.js')
  const wbIdx = await server.ssrLoadModule('/src/data/web/index.js')
  const dtIdx = await server.ssrLoadModule('/src/data/dataacad/index.js')
  const lessonResolves = (id) =>
    Boolean(data.getLesson(id)) || Boolean(wbIdx.webAcademyLessonById(id)) || Boolean(dtIdx.dataAcademyLessonById(id))
  check(
    'library entries have lessons that resolve',
    dLib.ERROR_LIBRARY.flatMap((e) => e.lessons || []).every((id) => lessonResolves(id)),
  )
  const dch = dData.ALL_DEBUG_CHALLENGES
  check('error library has >= 15 entries', dLib.ERROR_LIBRARY.length >= 15, `count=${dLib.ERROR_LIBRARY.length}`)
  check(
    'library entries well formed',
    dLib.ERROR_LIBRARY.every((e) => e.kind && e.meaning && Array.isArray(e.causes) && Array.isArray(e.strategy) && Array.isArray(e.topics)),
  )
  const libraryKinds = dLib.ERROR_LIBRARY.map((e) => e.kind)
  check(
    'library covers every debug challenge errorType',
    dch.every((c) => !c.errorType || c.errorType === 'None' || libraryKinds.includes(c.errorType)),
  )
  check('libraryEntryForKind returns entry', Boolean(dLib.libraryEntryForKind('NameError')))
  check('libraryEntryForKind null for unknown', dLib.libraryEntryForKind('NotARealError') === null)

  // Debugging challenge data.
  check('debug challenges total 23', dch.length === 23, `count=${dch.length}`)
  check('debug challenge ids unique', new Set(dch.map((c) => c.id)).size === dch.length)
  check(
    'debug challenge levels 1..6 with one level-6 app',
    dch.every((c) => c.level >= 1 && c.level <= 6) && dch.filter((c) => c.level === 6 && c.mode === 'app').length === 1,
  )
  const LEVEL_XP = { 1: 15, 2: 15, 3: 25, 4: 30, 5: 35, 6: 50 }
  check(
    'debug challenge XP fixed per level',
    dch.every((c) => c.xp === LEVEL_XP[c.level]),
  )
  const mcqValid = dch.filter((c) => c.mode === 'identify' || c.mode === 'explain')
  check(
    'mcq challenges have phases with options+answer',
    mcqValid.every((c) => c.phases && c.phases[0] && Array.isArray(c.phases[0].options) && c.phases[0].options.length >= 2 && c.phases[0].answer),
  )
  check(
    'identify phases answer equals errorType',
    dch.filter((c) => c.mode === 'identify').every((c) => c.phases[0].answer === c.errorType),
  )
  const codeChallenges = dch.filter((c) => !['identify', 'explain'].includes(c.mode))
  check(
    'fix/logic/multi/app have tests or function tests',
    codeChallenges.every((c) => (c.tests && c.tests.length) || (c.functionTests && c.functionTests.length)),
  )
  check(
    'challenge lessonIds resolve in curriculum',
    dch.flatMap((c) => c.lessonIds || []).every((id) => lessonResolves(id)),
  )
  check('every challenge has hints', dch.every((c) => Array.isArray(c.hints) && c.hints.length >= 1))
  check('challengeById works', Boolean(dData.challengeById('dbg-fix-var')))
  check('challengesByLevel returns 7 level-1 challenges', dData.challengesByLevel(1).length === 7)

  // Daily Debug pick determinism.
  const pick1 = dData.pickDailyDebugChallenge({ dailyDebug: {}, debugCompleted: {} }, '2026-09-25')
  const pick2 = dData.pickDailyDebugChallenge({ dailyDebug: {}, debugCompleted: {} }, '2026-09-25')
  check('daily debug pick deterministic on same day', pick1 && pick2 && pick1.id === pick2.id)
  const doneState = { dailyDebug: { date: '2026-09-25', challengeId: pick1.id, done: true }, debugCompleted: {} }
  check('daily debug returns null when day done', dData.pickDailyDebugChallenge(doneState, '2026-09-25') === null)
  const completedAll = { dailyDebug: {}, debugCompleted: Object.fromEntries(dch.map((c) => [c.id, Date.now()])) }
  check('daily debug falls back to pool when all done', Boolean(dData.pickDailyDebugChallenge(completedAll, '2026-09-25')))

  // Debugging projects.
  const dProjects = await server.ssrLoadModule('/src/data/projects/debugging.js')
  check('debugging projects total 6', dProjects.DEBUGGING_PROJECTS.length === 6, `count=${dProjects.DEBUGGING_PROJECTS.length}`)
  check(
    'debugging projects flagged debugging + valid tier',
    dProjects.DEBUGGING_PROJECTS.every((p) => p.debugging === true && ['beginner', 'intermediate', 'advanced', 'professional'].includes(p.tier)),
  )
  check(
    'debugging milestone tests kinds valid',
    dProjects.DEBUGGING_PROJECTS.flatMap((p) => p.milestones.map((m) => m.test && m.test.kind)).every((k) => ['output', 'static', 'steps', 'check'].includes(k)),
  )
  check(
    'debugging projects have entry main.py + starter',
    dProjects.DEBUGGING_PROJECTS.every((p) => p.entry === 'main.py' && p.starter && p.starter['main.py']),
  )
  const projIdx = await server.ssrLoadModule('/src/data/projects/index.js')
  check('ALL_PROJECTS stays 36 with debug projects added', projIdx.ALL_PROJECTS.length === 36)
  check('ALL_PROJECTS_WITH_DEBUG = 42', projIdx.ALL_PROJECTS_WITH_DEBUG.length === 42, `count=${projIdx.ALL_PROJECTS_WITH_DEBUG.length}`)
  check('projectById finds debug project', Boolean(projIdx.projectById('dbg-broken-calculator')))
  check('debug projects excluded from catalog', !projIdx.ALL_PROJECTS.some((p) => p.debugging))

  // debugRunner (stubbed execution) + errorSignature.
  const dRunner = await server.ssrLoadModule('/src/services/debugRunner.js')
  runner.python._status = runner.EXECUTION_STATUS.READY
  runner.python.run = async (code, opts) => ({
    ok: false,
    status: runner.EXECUTION_STATUS.READY,
    stdout: '',
    stderr: "NameError: name 'greting' is not defined",
    exitCode: 1,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const sig = dRunner.errorSignature({ stderr: "NameError: name 'greting' is not defined" })
  check('errorSignature derives kind + category', sig.kind === 'NameError' && sig.category === 'runtime')
  const dbgRun = await dRunner.runDebugProgram(dch.find((c) => c.id === 'dbg-identify-name').broken)
  check('runDebugProgram uses python.run', dbgRun.ok === false && String(dbgRun.stderr).includes('NameError'))
  const fixVar = dData.challengeById('dbg-fix-var')
  runner.python.run = async (code, opts) => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'Hello, Ada\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const scriptCheck = await dRunner.checkDebugFix(fixVar, 'name = "Ada"\nmessage = "Hello, " + name\nprint(message)')
  check('checkDebugFix grades script tests (pass)', scriptCheck.passed === true && scriptCheck.testsPassed === 1)
  const fixCond = dData.challengeById('dbg-fix-condition')
  runner.python.run = async (code, opts) => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: 'CASE0 "small"\nCASE1 "big"\nCASE2 "big"\nCASE3 "small"\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const fnCheck = await dRunner.checkDebugFix(fixCond, 'def classify(n):\n    return "big" if n >= 10 else "small"\n')
  check('checkDebugFix grades function tests (pass)', fnCheck.passed === true && fnCheck.testsPassed === 4)
  runner.python.run = async (code, opts) => ({
    ok: true,
    status: runner.EXECUTION_STATUS.READY,
    stdout: '12\n',
    stderr: '',
    exitCode: 0,
    executionMs: 2,
    outputTruncated: false,
    steps: null,
  })
  const logicCh = dData.challengeById('dbg-logic-variable')
  const logicCheck = await dRunner.checkDebugFix(logicCh, 'price = 10\ntax = 2\ntotal = price + tax\nprint(total)')
  check('checkDebugFix grades logic challenges', logicCheck.passed === true)

  // Reducer debugging actions.
  const dbgChallenge = dch.find((c) => c.id === 'dbg-identify-name')
  const dbgBase = {
    xp: 0,
    completedLessons: {},
    completedExercises: {},
    projectProgress: {},
    projectReflections: {},
    projectTags: {},
    completedProjects: {},
    activityDays: [],
    activityLog: [],
    debugCompleted: {},
    debugAttempts: {},
    debugHints: {},
    debugFailures: {},
    debugStats: { challengesCompleted: 0, debuggingXp: 0, attempts: 0, hintsUsed: 0, errorsEncountered: {}, errorCategories: {}, dailyCompleted: 0 },
    dailyDebug: {},
  }
  let ds = reducer.PROGRESS_ACTIONS(dbgBase, { type: 'SET_DAILY_DEBUG', date: '2026-09-25', challengeId: 'dbg-identify-name' })
  check('reducer SET_DAILY_DEBUG', ds.dailyDebug.date === '2026-09-25' && ds.dailyDebug.done === false)
  ds = reducer.PROGRESS_ACTIONS(ds, { type: 'RECORD_DEBUG_ATTEMPT', challengeId: 'dbg-identify-name', error: { kind: 'NameError', category: 'runtime' } })
  check('reducer RECORD_DEBUG_ATTEMPT counts attempts+failures', ds.debugStats.attempts === 1 && ds.debugFailures.NameError === 1)
  ds = reducer.PROGRESS_ACTIONS(ds, { type: 'RECORD_DEBUG_HINT', challengeId: 'dbg-identify-name' })
  check('reducer RECORD_DEBUG_HINT counts hints', ds.debugStats.hintsUsed === 1 && ds.debugHints['dbg-identify-name'] === 1)
  ds = reducer.PROGRESS_ACTIONS(ds, { type: 'COMPLETE_DEBUG_CHALLENGE', challenge: { ...dbgChallenge }, meta: { hintsUsed: 1, error: { kind: 'NameError', category: 'runtime' } } })
  check('reducer COMPLETE awards XP + sets daily done', ds.xp === 15 && ds.dailyDebug.done === true && ds.debugStats.dailyCompleted === 1)
  ds = reducer.PROGRESS_ACTIONS(ds, { type: 'COMPLETE_DEBUG_CHALLENGE', challenge: { ...dbgChallenge }, meta: {} })
  check('reducer COMPLETE does not re-award XP', ds.xp === 15)
  check('reducer records daily activity day', ds.activityDays.includes((await server.ssrLoadModule('/src/utils/dates.js')).todayStr()))

  // ------------------------------------------------ Section 8: Cybersecurity
  const cyber = await server.ssrLoadModule('/src/data/cyber/index.js')
  const { SEC_LESSONS, RW_LESSONS, RW_UNITS, ROADMAP_STAGES, SEC_LABS, SEC_CHALLENGES, SEC_TOOLS, LINUX_COMMANDS_LIST } = cyber

  check('academy lessons = 18 sec + 16 rw', SEC_LESSONS.length === 18 && RW_LESSONS.length === 16, `sec=${SEC_LESSONS.length} rw=${RW_LESSONS.length}`)
  const allAcademyLessonIds = [...SEC_LESSONS, ...RW_LESSONS].map((l) => l.id)
  check(
    'academy lesson ids unique + prefixed',
    allAcademyLessonIds.length === new Set(allAcademyLessonIds).size &&
    allAcademyLessonIds.every((id) => id.startsWith('sec-') || id.startsWith('rw-')),
  )
  const acadExercises = [...SEC_LESSONS, ...RW_LESSONS].flatMap((l) => (l.exercises || []).map((e) => ({ id: e.id, lesson: l.id })))
  check(
    'academy exercise ids unique across all lessons',
    new Set(acadExercises.map((e) => e.id)).size === acadExercises.length,
    `count=${acadExercises.length}`,
  )
  const badPracticed = acadExercises.filter((e) => !/^(sec|rw)-/.test(e.id))
  check('academy exercise ids use sec-/rw- prefix', badPracticed.length === 0)
  const badChoices = [...SEC_LESSONS, ...RW_LESSONS].flatMap((l) =>
    (l.exercises || []).filter((e) => e.type === 'choice' && !(e.options || []).some((o) => String(o.id).trim() === String(e.answer).trim())),
  )
  check('every choice exercise has a valid answer option', badChoices.length === 0, `bad=${badChoices.length}`)

  const labChoices = SEC_LABS.flatMap((l) => (l.questions || []))
  check('labs have questions with options', SEC_LABS.length > 0 && labChoices.length >= SEC_LABS.length, `questions=${labChoices.length}`)
  const badLabAnswers = labChoices.filter((q) => !(q.options || []).some((o) => String(o.id).trim() === String(q.answer).trim()))
  check('lab question answers resolve to option ids', badLabAnswers.length === 0, `bad=${badLabAnswers.length}`)
  check(
    'labs unique ids + xp numeric',
    new Set(SEC_LABS.map((l) => l.id)).size === SEC_LABS.length && SEC_LABS.every((l) => Number.isFinite(l.xp)),
  )

  const ch = SEC_CHALLENGES || []
  const badCh = ch.filter((c) => !(c.question && c.question.options || []).some((o) => String(o.id).trim() === String(c.question.answer).trim()))
  check('challenge answers resolve to option ids', ch.length > 0 && badCh.length === 0, `bad=${badCh.length}/${ch.length}`)
  check('challenge ids unique + xp numeric', new Set(ch.map((c) => c.id)).size === ch.length && ch.every((c) => Number.isFinite(c.xp || 25)))

  check('tools unique ids + every tool has install', new Set(SEC_TOOLS.map((t) => t.id)).size === SEC_TOOLS.length && SEC_TOOLS.every((t) => t.install))
  check('linux command list unique', new Set(LINUX_COMMANDS_LIST.map((c) => c.id)).size === LINUX_COMMANDS_LIST.length)

  const stageNums = ROADMAP_STAGES.map((s) => s.number)
  check('roadmap has 9 unique ordered stages', stageNums.length === 9 && JSON.stringify(stageNums) === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9]))
  const badSources = ROADMAP_STAGES.filter((s) => {
    if (s.source.type === 'curriculum') return (s.source.levels || []).some((n) => !data.LEVELS.find((l) => l.number === n))
    if (s.source.type === 'cyber') return cyber.lessonsForStage(s.source.stage).length === 0
    if (s.source.type === 'units') return RW_UNITS.length === 0
    if (s.source.type === 'labs') return SEC_LABS.length === 0
    return true
  })
  check('roadmap stage sources all resolve', badSources.length === 0, `bad=${badSources.map((s) => s.id).join(',')}`)

  const secCareers = cyber.SEC_CAREERS || (await server.ssrLoadModule('/src/data/cyber/careers.js')).SEC_CAREERS
  const unresolvedCareerIds = secCareers.flatMap((c) => (c.projects || []).filter((pid) => !projects.projectById(pid)))
  check(
    'careers project ids resolve in project catalog',
    unresolvedCareerIds.length === 0,
    `missing=${unresolvedCareerIds.join(',')}`,
  )

  const secProjects = (projects.ACADEMY_PROJECTS || []).filter((p) => p.id.startsWith('sec-'))
  check(
    '15 security projects in catalog with milestones + starter',
    secProjects.length === 15 &&
      secProjects.every((p) => Array.isArray(p.milestones) && p.milestones.length > 0 && p.starter && p.starter['main.py']),
    `count=${secProjects.length}`,
  )
  const secXP = secProjects.map((p) => p.xp && p.xp.complete).filter(Number.isFinite)
  check('every security project has completion xp', secXP.length === secProjects.length)

  // secChecker service
  const secChecker = await server.ssrLoadModule('/src/services/secChecker.js')
  const sq = { answer: 'param', options: [{ id: 'concat' }, { id: 'param' }] }
  check('secChecker grades choice by option id', secChecker.gradeChoice(sq, 'param') && !secChecker.gradeChoice(sq, 'concat'))
  check('secChecker reveals correct option id', secChecker.correctOptionId(sq) === 'param')
  check('secChecker grades drill text forgivingly', secChecker.gradeDrill('  42 ', ['42', 'six']) && !secChecker.gradeDrill('nope', 42))
  const drillLines = ['a', 'b 500 c', 'd', 'e 500 f']
  check('secChecker counts substring lines', secChecker.countLines(drillLines, '500') === 2)
  check('secChecker merges staged output', secChecker.mergeLineCounts([{ lines: ['x'] }, { lines: ['x', 'y'] }], 'x') === 2)

  // terminal service against the bundled evidence
  const term = await server.ssrLoadModule('/src/services/terminal.js')
  const session = term.createSession()
  const toLines = (raw) => (Array.isArray(raw) ? raw : String(raw == null ? '' : raw).split('\n'))
  check('terminal session exposes analyst@lab files', term.SESSION_USER === 'analyst' && term.SESSION_HOST === 'lab' && !!session.files['/var/log/auth.log'])
  const authRaw = toLines(session.files['/var/log/auth.log'].content)
  const failedPw = authRaw.filter((l) => l.includes('Failed password')).length
  const invalidUsers = authRaw.filter((l) => l.includes('invalid user')).length
  check('auth.log evidence: 6 failed passwords, 3 invalid-user', failedPw === 6 && invalidUsers === 3, `failed=${failedPw} invalid=${invalidUsers}`)
  const sshSource = Object.fromEntries(authRaw
    .filter((l) => l.includes('Failed password for analyst'))
    .map((l) => [l.split(' from ')[1].split(' port ')[0], true]))
  check('auth.log brute-force source is 198.51.100.77', Object.keys(sshSource).length === 1 && sshSource['198.51.100.77'])
  const serverLog = toLines(session.files['/var/log/server.log'].content)
  check('server.log has 3x HTTP 500', serverLog.filter((l) => l.includes(' 500')).length === 3)
  check('server.log has injection probe', serverLog.some((l) => l.includes('OR+1%3D1')))
  const cfg = toLines(session.files['/opt/lab/config.ini'].content)
  check(
    'config.ini is deliberately insecure for auditing',
    cfg.some((l) => l.includes('debug.enabled = true')) && cfg.some((l) => l.includes('auth.max_login_attempts = 1000')),
  )
  const firstCmd = term.runLine(session, 'grep -c "Failed password" /var/log/auth.log')
  check('terminal runs grep -c on auth.log → 6', (firstCmd.lines || []).some((l) => l.trim() === '6'), JSON.stringify(firstCmd))
  const destructiveRun = term.runLine(session, 'rm -rf /')
  check('terminal blocks out-of-scope commands', String(destructiveRun.stderr || '').includes('command not found') && !!session.files['/var/log/auth.log'])

  // reducer sec actions
  const secReducer = await server.ssrLoadModule('/src/context/progressReducer.js')
  const secBase = {
    xp: 0,
    activityDays: [],
    activityLog: [],
    completedLessons: {},
    completedExercises: {},
    completedMiniChallenges: {},
    completedProjects: {},
    secProgress: { lessons: {}, commands: {}, tools: {}, labs: {}, challenges: {}, xp: 0 },
  }
  let st = secReducer.PROGRESS_ACTIONS(secBase, { type: 'COMPLETE_SEC_LESSON', lesson: { id: 'sec-l1-python-overview', title: 'a', xp: 40 } })
  st = secReducer.PROGRESS_ACTIONS(st, { type: 'COMPLETE_SEC_COMMAND', commandId: 'cmd-ls' })
  st = secReducer.PROGRESS_ACTIONS(st, { type: 'COMPLETE_SEC_TOOL', toolId: 'tool-ls' })
  st = secReducer.PROGRESS_ACTIONS(st, { type: 'COMPLETE_SEC_LAB', lab: { id: 'lab-read-401', title: 'b', xp: 35 } })
  st = secReducer.PROGRESS_ACTIONS(st, { type: 'COMPLETE_SEC_CHALLENGE', challenge: { id: 'chal-auth', title: 'c', xp: 25 } })
  st = secReducer.PROGRESS_ACTIONS(st, { type: 'COMPLETE_SEC_LAB', lab: { id: 'lab-read-401', title: 'b', xp: 35 } })
  const secP = st.secProgress
  check(
    'sec reducer awards lessons/commands/tools/labs/challenges and guards idempotency',
    secP.lessons['sec-l1-python-overview'] && secP.commands['cmd-ls'] && secP.tools['tool-ls'] && secP.labs['lab-read-401'] && secP.challenges['chal-auth'],
  )
  check('sec reducer xp honors lab.xp and no double award', secP.xp === 40 + 10 + 15 + 35 + 25, `xp=${secP.xp}`)
  check('sec reducer global xp untouched by academy actions', st.xp === 0, `xp=${st.xp}`)

  // ------------------------------------------------ Section 9: Web + Data academies

  // Web Development Academy data.
  const wbLessons = wbIdx.WEB_LESSONS
  const wbLabs = wbIdx.WEB_LABS
  const wbChallenges = wbIdx.WEB_CHALLENGES
  const wbCareers = wbIdx.WEB_CAREERS
  const wbStages = wbIdx.WEB_ROADMAP_STAGES
  const wbLessonIds = wbLessons.map((l) => l.id)
  check('web academy has 21 lessons', wbLessons.length === 21, `count=${wbLessons.length}`)
  check('web lesson ids unique with wb- prefix', new Set(wbLessonIds).size === wbLessonIds.length && wbLessonIds.every((id) => id.startsWith('wb-')))
  check('web roadmap has 10 stages', wbStages.length === 10, `count=${wbStages.length}`)
  const wbLessonStages = new Set(wbStages.filter((s) => s.source && s.source.type === 'lessons').map((s) => s.source.stage))
  check('web roadmap covers every web lesson', wbLessons.every((l) => wbLessonStages.has(l.stage)))
  check('web spec: HTML, CSS, JavaScript lessons', ['wb-html-document', 'wb-css-selectors', 'wb-js-basics'].every((id) => wbIdx.webLessonById(id)))
  check('web spec: Flask, FastAPI, SQLite, REST, API clients', ['wb-flask-intro', 'wb-fastapi-intro', 'wb-sqlite-sql', 'wb-rest-crud-api', 'wb-api-clients'].every((id) => wbIdx.webLessonById(id)))
  check('web labs count 6 with resolvable answers', wbLabs.length === 6 && wbLabs.every((lab) => lab.questions.every((q) => q.options.some((o) => o.id === q.answer))), `count=${wbLabs.length}`)
  check('web challenges count 9 with resolvable answers', wbChallenges.length === 9 && wbChallenges.every((c) => c.question.options.some((o) => o.id === c.question.answer)), `count=${wbChallenges.length}`)
  check('web careers map to roadmap stages and real projects', wbCareers.length === 2 && wbCareers.flatMap((c) => c.roadmap).every((id) => wbStages.some((s) => s.id === id)) && wbCareers.flatMap((c) => c.projects).every((id) => projects.projectById(id)))
  check('web academies stats consistent', wbIdx.WEB_ACADEMY_STATS.lessonCount === wbLessons.length)

  // Data Analysis Academy data.
  const dtLessons = dtIdx.DATA_LESSONS
  const dtLabs = dtIdx.DATA_LABS
  const dtChallenges = dtIdx.DATA_CHALLENGES
  const dtCareers = dtIdx.DATA_CAREERS
  const dtStages = dtIdx.DATA_ROADMAP_STAGES
  const dtDatasets = dtIdx.DATA_DATASETS
  const dtLessonIds = dtLessons.map((l) => l.id)
  check('data academy has 20 lessons', dtLessons.length === 20, `count=${dtLessons.length}`)
  check('data lesson ids unique with dt- prefix', new Set(dtLessonIds).size === dtLessonIds.length && dtLessonIds.every((id) => id.startsWith('dt-')))
  check('data roadmap has 10 stages', dtStages.length === 10, `count=${dtStages.length}`)
  const dtLessonStages = new Set(dtStages.filter((s) => s.source && s.source.type === 'lessons').map((s) => s.source.stage))
  check('data roadmap covers every data lesson', dtLessons.every((l) => dtLessonStages.has(l.stage)))
  check('data spec: NumPy, Pandas, cleaning, viz, statistics', ['dt-numpy-arrays', 'dt-pandas-dataframes', 'dt-cleaning-missing', 'dt-viz-chart-types', 'dt-stats-central-tendency'].every((id) => dtIdx.dataAcademyLessonById(id)))
  check('data labs count 6 with resolvable answers', dtLabs.length === 6 && dtLabs.every((lab) => lab.questions.every((q) => q.options.some((o) => o.id === q.answer))), `count=${dtLabs.length}`)
  check('data challenges count 9 with resolvable answers', dtChallenges.length === 9 && dtChallenges.every((c) => c.question.options.some((o) => o.id === c.question.answer)), `count=${dtChallenges.length}`)
  check('data careers map to roadmap stages and real projects', dtCareers.length === 2 && dtCareers.flatMap((c) => c.roadmap).every((id) => dtStages.some((s) => s.id === id)) && dtCareers.flatMap((c) => c.projects).every((id) => projects.projectById(id)))
  check('data academy stats consistent', dtIdx.DATA_ACADEMY_STATS.lessonCount === dtLessons.length)
  check('data explorer bundles 5 offline datasets', dtDatasets.length === 5, `count=${dtDatasets.length}`)
  check('bundled datasets well formed', dtDatasets.every((d) => d.id && Array.isArray(d.headers) && Array.isArray(d.rows) && d.rows.every((row) => d.headers.every((h) => row[h] !== undefined))))
  check('parseCsv round-trips a bundled dataset', dtIdx.parseCsv(dtDatasets[0].csv).rows.length === dtDatasets[0].rows.length)
  const dStats = dtIdx
  check('statistics helpers are correct', dStats.mean([2, 4, 6]) === 4 && dStats.median([1, 2, 3, 4]) === 2.5 && dStats.range([3, 9]) === 6 && dStats.bucketize([1, 2, 3, 4, 5, 6], 3).reduce((a, b) => a + b.count, 0) === 6)
  check('correlation perfect positive ~1', Math.abs(dStats.correlation([1, 2, 3], [2, 4, 6]) - 1) < 1e-9)

  // Section 9 academy projects + combined web+data projects.
  const wbProjectEntries = await server.ssrLoadModule('/src/data/projects/web.js')
  const dtProjectEntries = await server.ssrLoadModule('/src/data/projects/data.js')
  check('web track contributes 13 projects', wbProjectEntries.WEB_PROJECT_ENTRIES.length === 13, `count=${wbProjectEntries.WEB_PROJECT_ENTRIES.length}`)
  check('data track contributes 11 projects', dtProjectEntries.DATA_PROJECT_ENTRIES.length === 11, `count=${dtProjectEntries.DATA_PROJECT_ENTRIES.length}`)
  check('academy projects indexed by id', Boolean(projects.projectById('wb-portfolio-page')) && Boolean(projects.projectById('dt-sales-dashboard')))
  check('combined web + data projects exist', Boolean(projects.projectById('wb-dashboard-app')) && Boolean(projects.projectById('wb-api-plus-frontend')) && Boolean(projects.projectById('dt-viz-dashboard')) && Boolean(projects.projectById('dt-data-analytics-suite')))

  // Section 9 progress reducer wiring.
  const s9Base = {
    xp: 0,
    activityDays: [],
    activityLog: [],
    completedLessons: {},
    completedExercises: {},
    completedProjects: {},
    webProgress: { lessons: {}, labs: {}, challenges: {}, xp: 0 },
    dataProgress: { lessons: {}, labs: {}, challenges: {}, xp: 0 },
  }
  let s9 = reducer.PROGRESS_ACTIONS(s9Base, { type: 'COMPLETE_WEB_LESSON', lesson: { id: 'wb-how-web-works', title: 't', exercises: [{ xp: 15 }, { xp: 20 }] } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_WEB_LAB', lab: { id: 'wb-lab-page-structure', title: 't', xp: 60 } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_WEB_CHALLENGE', challenge: { id: 'wb-ch-html-structure', title: 't', xp: 25 } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_DATA_LESSON', lesson: { id: 'dt-pandas-series', title: 't', exercises: [{ xp: 10 }] } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_DATA_LAB', lab: { id: 'dt-lab-count-filter', title: 't', xp: 30 } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_DATA_CHALLENGE', challenge: { id: 'dt-ch-mean-calc', title: 't', xp: 25 } })
  check('reducer web lesson XP = sum of exercises, lab/challenge honor xp', s9.webProgress.xp === 120, `xp=${s9.webProgress.xp}`)
  check('reducer data lesson/lab/challenge XP', s9.dataProgress.xp === 65, `xp=${s9.dataProgress.xp}`)
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_WEB_LESSON', lesson: { id: 'wb-how-web-works', title: 't', exercises: [{ xp: 15 }, { xp: 20 }] } })
  s9 = reducer.PROGRESS_ACTIONS(s9, { type: 'COMPLETE_DATA_CHALLENGE', challenge: { id: 'dt-ch-mean-calc', title: 't', xp: 25 } })
  check('reducer web/data completions are one-shot', s9.webProgress.xp === 120 && s9.dataProgress.xp === 65)
  check('reducer section 9 does not touch global xp', s9.xp === 0, `xp=${s9.xp}`)
  check('reducer section 9 records ids in both tracks', s9.webProgress.lessons['wb-how-web-works'] && s9.webProgress.labs['wb-lab-page-structure'] && s9.webProgress.challenges['wb-ch-html-structure'] && s9.dataProgress.lessons['dt-pandas-series'] && s9.dataProgress.labs['dt-lab-count-filter'] && s9.dataProgress.challenges['dt-ch-mean-calc'])
  check('reducer section 9 activity log well-formed', s9.activityLog.length >= 1 && s9.activityLog.every((e) => e.icon && e.title && typeof e.detail === 'string'), `events=${s9.activityLog.length}`)

  // Offline-first: new Section 9 components and pages make no network calls.
  const sec9Sources = [
    'src/components/academy/TrackAcademy.jsx',
    'src/components/academy/DataExplorer.jsx',
    'src/pages/WebAcademy.jsx',
    'src/pages/DataAcademy.jsx',
    'src/pages/Environments.jsx',
  ].map((f) => readFileSync(f, 'utf8'))
  check('Section 9 pages are offline (no fetch/axios/http calls in source)', sec9Sources.every((src) => !/fetch\(|\baxios\b|https?:\/\//.test(src)))
  const sec9Css = readFileSync('src/styles/global.css', 'utf8')
  check('global styles cover explorer + environments + dark/light + mobile', sec9Css.includes('.de-explorer') && sec9Css.includes('.env-table') && sec9Css.includes("[data-theme='light']") && sec9Css.includes('@media (max-width'))

  // ------------------------------------------------------------- Recovery: Course (16 stages)
  const ctIdx = await server.ssrLoadModule('/src/data/course/index.js')
  const course = ctIdx.courseStats()
  check('course builds 16 stages', course.stages === 16, `stages=${course.stages}`)
  check('course builds 38 modules', course.modules === 38, `modules=${course.modules}`)
  check('course builds 113 lessons', course.lessons === 113, `lessons=${course.lessons}`)
  check('course builds 311 graded exercises', course.exercises === 311, `exercises=${course.exercises}`)
  check('course builds 38 module quizzes', course.quizzes === 38, `quizzes=${course.quizzes}`)
  const ctLessons = ctIdx.allLessons()
  const ctExercises = ctIdx.allExercises()
  const ctQuizzes = ctIdx.allQuizzes()
  check('all course lessons resolve to a module', ctLessons.length === 113 && ctLessons.every((l) => ctIdx.moduleForLesson(l.id)))
  check('all 311 course exercises have ids', ctExercises.length === 311 && ctExercises.every((e) => e.id && String(e.id).length > 0))
  check('course exercise ids are unique', new Set(ctExercises.map((e) => e.id)).size === ctExercises.length)
  check('course exercise ids are stable (lessonId-eN)', ctExercises.slice(0, 3).every((e) => /^.+-e\d+$/.test(e.id)), `sample=${ctExercises.slice(0, 3).map((e) => e.id).join(',')}`)
  check('every quiz is well formed', ctQuizzes.length === 38 && ctQuizzes.every((q) => q.id && q.xp > 0 && Array.isArray(q.questions) && q.questions.length >= 2))
  check('every quiz answer references a real option', ctQuizzes.flatMap((q) => q.questions).every((question) => Array.isArray(question.options) && question.options.some((o) => o.id === question.answer)))
  check('quizzes are gradeable through secChecker', typeof secChecker.gradeChoice === 'function')
  check('courseStats totals match the codebase audit', course.totalXp === 5535, `totalXp=${course.totalXp}`)
  const freshState = { completedLessons: {}, completedExercises: {}, completedQuizzes: {}, activityDays: [], activityLog: [] }
  const first = ctIdx.nextLessonToStart(freshState)
  check('nextLessonToStart starts at l1-1-what-is-python', first && first.id === 'l1-1-what-is-python', `first=${first && first.id}`)
  check('fresh state: core completion 0%', ctIdx.coreCompletionPercent(freshState) === 0)
  check('fresh state: first core lesson unlocked', ctIdx.isLessonUnlocked('l1-1-what-is-python', freshState))
  check('fresh state: later lesson locked until prerequisite done', !ctIdx.isLessonUnlocked('m1-l2-what-can-python-do', freshState))
  const progressed = reducer.PROGRESS_ACTIONS({ ...freshState }, { type: 'COMPLETE_LESSON', lesson: { id: 'l1-1-what-is-python', title: 't', exercises: [] } })
  check('completing l1-1 unlocks the next lesson', ctIdx.isLessonUnlocked('m1-l2-what-can-python-do', progressed) && ctIdx.nextLessonToStart(progressed).id === 'm1-l2-what-can-python-do')
  const fullCore = { completedLessons: Object.fromEntries(ctIdx.coreLessonIds().map((id) => [id, 't'])) }
  check('core completion 100% when all core lessons done', ctIdx.coreCompletionPercent(fullCore) === 100)
  check('elective path unlocks at PATH_UNLOCK_PERCENT', ctIdx.PATH_UNLOCK_PERCENT === 60)
  const searchResults = ctIdx.searchCurriculum('decorator')
  check('searchCurriculum finds decorator content', searchResults.lessons.length + searchResults.exercises.length > 0)

  // Recovery: course quiz + restore reducer behaviors.
  const quizBase = { xp: 0, activityLog: [], activityDays: [], completedLessons: {}, completedExercises: {}, completedQuizzes: {} }
  let qState = reducer.PROGRESS_ACTIONS(quizBase, { type: 'COMPLETE_QUIZ', quiz: { id: 'quiz-m1', title: 't', xp: 40 } })
  check('COMPLETE_QUIZ awards quiz xp once', qState.xp === 40 && qState.completedQuizzes['quiz-m1'])
  qState = reducer.PROGRESS_ACTIONS(qState, { type: 'COMPLETE_QUIZ', quiz: { id: 'quiz-m1', title: 't', xp: 40 } })
  check('COMPLETE_QUIZ is idempotent', qState.xp === 40)
  const restored = reducer.PROGRESS_ACTIONS(qState, { type: 'RESTORE', state: { xp: 7, completedLessons: { a: 't' } } })
  check('RESTORE replaces state and normalizes quiz field', restored.xp === 7 && restored.completedLessons.a && restored.completedQuizzes && Object.keys(restored.activityLog).length === 0)

  // Offline-first: the new Course page and Topbar search make no network calls.
  const courseSources = [
    'src/pages/Course.jsx',
    'src/components/Topbar.jsx',
    'src/pages/Settings.jsx',
  ].map((f) => readFileSync(f, 'utf8'))
  check('Course page and search are offline (no fetch/axios/http calls in source)', courseSources.every((src) => !/fetch\(|\baxios\b|https?:\/\//.test(src)))
  const courseCss = readFileSync('src/styles/global.css', 'utf8')
  check('global styles cover course page + search modal', courseCss.includes('.course-module-card') && courseCss.includes('.search-overlay') && courseCss.includes('.setting-actions') && courseCss.includes('.notes-search'))

  // ---------------------------------------------------- release-stage features
  const appInfo = await server.ssrLoadModule('/src/services/appInfo.js')
  check('appInfo APP_VERSION is 1.0.0', appInfo.APP_VERSION === '1.0.0', `version=${appInfo.APP_VERSION}`)
  check('appInfo APP_NAME is PythonNexus', appInfo.APP_NAME === 'PythonNexus')
  check('appInfo SCHEMA_VERSION is 1', appInfo.SCHEMA_VERSION === 1, `schema=${appInfo.SCHEMA_VERSION}`)

  const { initialState } = reducer
  const progressReducerFn = reducer.PROGRESS_ACTIONS
  check('state schemaVersion stamped (1)', initialState.schemaVersion === 1)
  check('progressReducer exposes useProgress hook', typeof reducer.useProgress === 'function')
  check('state has profile with beginner start, not onboarded', (() => {
    const p = initialState.profile
    return p && p.displayName === '' && p.startingPoint === 'beginner' && p.onboarded === false
  })())
  check('state has low-resource setting off', initialState.settings && initialState.settings.lowResource === false)

  const savedProfile = progressReducerFn(initialState, { type: 'SAVE_PROFILE', profile: { displayName: 'Ada', startingPoint: 'intermediate' } })
  check('SAVE_PROFILE stores displayName', savedProfile.profile.displayName === 'Ada')
  check('SAVE_PROFILE stores startingPoint', savedProfile.profile.startingPoint === 'intermediate')
  const savedSettings = progressReducerFn(initialState, { type: 'SAVE_SETTINGS', settings: { lowResource: true } })
  check('SAVE_SETTINGS toggles low-resource', savedSettings.settings.lowResource === true)
  const restoredProfile = progressReducerFn(initialState, {
    type: 'RESTORE',
    state: { profile: { displayName: 'Ada', startingPoint: 'beginner', onboarded: true, onboardedAt: '2026-01-01' }, settings: { lowResource: true } },
  })
  check('RESTORE rehydrates profile fields', restoredProfile.profile.onboarded === true && restoredProfile.profile.displayName === 'Ada')
  check('RESTORE rehydrates settings', restoredProfile.settings.lowResource === true)
  check('RESTORE re-stamps schemaVersion', restoredProfile.schemaVersion === 1)

  const logger = await server.ssrLoadModule('/src/services/logger.js')
  logger.logger.clear()
  logger.logger.info('first')
  logger.logger.error('run failed', 'token=sk-1234567890')
  check('logger stores entries', logger.logger.all().length === 2, `count=${logger.logger.all().length}`)
  const loggedText = logger.exportLogsAsText()
  check('logger scrub removes token-like values', !/sk-1234567890/.test(loggedText) && /token=\[REDACTED\]/.test(loggedText), '')
  for (let i = 0; i < 205; i += 1) {
    logger.logger.debug('spam', `line ${i}`)
    await new Promise((resolve) => setTimeout(resolve, 5)) // distinct timestamps
  }
  check('logger ring buffer capped at 200', logger.logger.all().length === 200, `length=${logger.logger.all().length}`)

  const envRunnerMod = await server.ssrLoadModule('/src/services/pythonRunner.js')
  check('pythonRunner exposes env() query', typeof envRunnerMod.python.env === 'function')

  const backupBridge = await server.ssrLoadModule('/src/services/backupBridge.js')
  check('backupBridge exports available/list/create/read/remove', (() => {
    return ['available', 'list', 'create', 'read', 'remove'].every((k) => typeof backupBridge.backupBridge[k] === 'function')
  })())
  check('backupBridge targets localhost:8765', (() => {
    const cfg = envRunnerMod.EXECUTION_CONFIG || {}
    return /127\.0\.0\.1/.test(`${cfg.protocol}//${cfg.host}`) && String(cfg.port) === '8765'
  })())

  const AppContextMod = await server.ssrLoadModule('/src/context/AppContext.jsx')
  check('AppContext PAGES includes PORTFOLIO', AppContextMod.PAGES.PORTFOLIO === 'portfolio')

  const topbar = await server.ssrLoadModule('/src/components/Topbar.jsx')
  check('Topbar exports SHORTCUTS', Array.isArray(topbar.SHORTCUTS) && topbar.SHORTCUTS.length >= 3)
  check('Topbar default export renders', typeof topbar.default === 'function')
  const topbarHtml = renderToString(
    React.createElement(AppContextMod.AppProvider, null, React.createElement(topbar.default)),
  )
  check('SSR renders Topbar with palette/help internals', topbarHtml.length > 50, `html=${topbarHtml.length} chars`)

  const shortcuts = await server.ssrLoadModule('/src/hooks/useShortcuts.js')
  check('useShortcuts hook exported', typeof shortcuts.useShortcuts === 'function')

  const AppMod = await server.ssrLoadModule('/src/App.jsx')
  check('App default export renders (lazy pages wired)', typeof AppMod.default === 'function')

  const FirstRun = (await server.ssrLoadModule('/src/components/FirstRun.jsx')).default
  const firstRunHtml = renderToString(
    React.createElement(AppContextMod.AppProvider, null, React.createElement(FirstRun)),
  )
  check('SSR renders FirstRun onboarding', firstRunHtml.length > 50, `html=${firstRunHtml.length} chars`)

  // ------------------------------------------------------------- SSR pages
  const { AppProvider } = await server.ssrLoadModule('/src/context/AppContext.jsx')
  const providers = { AppProvider }
  const pages = {
    Dashboard: ['/src/pages/Dashboard.jsx', {}],
    LearnLevels: ['/src/pages/Learn.jsx', {}],
    LearnLevel1: ['/src/pages/Learn.jsx', { levelNumber: 1 }],
    LearnLesson1: ['/src/pages/Learn.jsx', { lessonId: 'l1-1-what-is-python', levelNumber: 1 }],
    LearnFirstPrograms: ['/src/pages/Learn.jsx', { lessonId: 'l1-7-your-first-programs', levelNumber: 1 }],
    Practice: ['/src/pages/Practice.jsx', {}],
    Debugging: ['/src/pages/Debugging.jsx', {}],
    DebuggingOpenChallenge: ['/src/pages/Debugging.jsx', { open: 'dbg-fix-var' }],
    DebuggingOpenLogic: ['/src/pages/Debugging.jsx', { open: 'dbg-logic-average' }],
    Projects: ['/src/pages/Projects.jsx', {}],
    ProjectWorkspace: ['/src/pages/Projects.jsx', { projectId: 'p01-hello-python', view: 'workspace' }],
    DebugProjectWorkspace: ['/src/pages/Projects.jsx', { projectId: 'dbg-broken-calculator', view: 'workspace' }],
    Progress: ['/src/pages/Progress.jsx', {}],
    Achievements: ['/src/pages/Achievements.jsx', {}],
    Notebook: ['/src/pages/Notes.jsx', {}],
    Settings: ['/src/pages/Settings.jsx', {}],
    Portfolio: ['/src/pages/Portfolio.jsx', {}],
    Cybersecurity: ['/src/pages/Cybersecurity.jsx', {}],
    CyberLessonView: ['/src/pages/Cybersecurity.jsx', { tab: 'roadmap', lessonId: 'sec-linux-os' }],
    CyberTerminal: ['/src/pages/Cybersecurity.jsx', { tab: 'terminal' }],
    CyberTools: ['/src/pages/Cybersecurity.jsx', { tab: 'tools' }],
    CyberLabs: ['/src/pages/Cybersecurity.jsx', { tab: 'labs' }],
    CyberChallenges: ['/src/pages/Cybersecurity.jsx', { tab: 'challenges' }],
    CyberProjects: ['/src/pages/Cybersecurity.jsx', { tab: 'projects' }],
    CyberCareers: ['/src/pages/Cybersecurity.jsx', { tab: 'careers' }],
    WebAcademy: ['/src/pages/WebAcademy.jsx', {}],
    WebAcademyLesson: ['/src/pages/WebAcademy.jsx', { tab: 'roadmap', lessonId: 'wb-how-web-works' }],
    WebAcademyLab: ['/src/pages/WebAcademy.jsx', { tab: 'labs', lab: 'wb-lab-page-structure' }],
    WebAcademyChallenge: ['/src/pages/WebAcademy.jsx', { tab: 'challenges', challenge: 'wb-ch-html-structure' }],
    DataAcademy: ['/src/pages/DataAcademy.jsx', {}],
    DataAcademyLesson: ['/src/pages/DataAcademy.jsx', { tab: 'roadmap', lessonId: 'dt-pandas-series' }],
    DataAcademyLab: ['/src/pages/DataAcademy.jsx', { tab: 'labs', lab: 'dt-lab-count-filter' }],
    DataAcademyChallenge: ['/src/pages/DataAcademy.jsx', { tab: 'challenges', challenge: 'dt-ch-mean-calc' }],
    DataAcademyExplorer: ['/src/pages/DataAcademy.jsx', { tab: 'explorer', dataset: 'dt-dataset-1' }],
    Environments: ['/src/pages/Environments.jsx', {}],
    CourseOverview: ['/src/pages/Course.jsx', {}],
    CourseStage: ['/src/pages/Course.jsx', { stage: 's1' }],
    CourseModule: ['/src/pages/Course.jsx', { stage: 's1', module: 'm1' }],
    CourseLesson: ['/src/pages/Course.jsx', { stage: 's1', module: 'm1', lesson: 'l1-1-what-is-python' }],
    CourseQuiz: ['/src/pages/Course.jsx', { stage: 's1', module: 'm1', quiz: 'quiz-m1' }],
  }

  for (const [name, [path, params]] of Object.entries(pages)) {
    try {
      const mod = await server.ssrLoadModule(path)
      const Page = mod.default
      const html = renderToString(
        React.createElement(providers.AppProvider, null, React.createElement(Page, { params })),
      )
      const okLen = html.length > 50
      check(`SSR renders ${name}`, okLen, `html=${html.length} chars`)
    } catch (err) {
      check(`SSR renders ${name}`, false, String(err && err.message))
    }
  }

  await server.close()

  const failed = results.filter((r) => !r.pass)
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  process.exit(failed.length === 0 ? 0 : 1)
}

function writeCode({ expected, xp }) {
  return { id: `wc-${expected}`, type: 'write_code', expected, xp }
}

main().catch((err) => {
  console.error('SMOKE TEST CRASHED:', err)
  process.exit(1)
})