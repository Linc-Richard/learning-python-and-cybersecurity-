// Test runner — executes learner code against exercise tests using the real
// local Python engine (src/services/pythonRunner) and returns structured,
// per-test results.
//
// Two kinds of tests are supported:
//   * Script tests  — a whole program is run once per test case; each test
//     feeds optional stdin and compares the program's stdout to an expected
//     string.  Used for "print X" / "read input, print Y" exercises.
//   * Function tests — the learner defines a named function; a small harness
//     calls it with positional arguments and prints a JSON-encoded result per
//     test case.  Used for "write a function" exercises.  The learner's print
//     statements never interfere because only CASE-row lines are parsed.
//
// Every run is bounded by the sidecar timeout and output cap.  Infinite loops
// come back as TIMEOUT, runaway printing as OUTPUT_LIMIT.  Nothing here talks
// to any external server.

import { python } from './pythonRunner'
import { explainPythonError, isTimeout } from './errorExplanations'

export const TEST_STATUS = {
  PASS: 'pass',
  PARTIAL: 'partial',
  FAIL: 'fail',
  ERROR: 'error',
  TIMEOUT: 'timeout',
  OUTPUT_LIMIT: 'output_limit',
  NOT_AVAILABLE: 'not_available',
}

const OUTPUT_TRUNCATED_MARKERS = [
  '... (output truncated)',
]

// ---------------------------------------------------------------------------
// Comparison helpers (kept intentionally forgiving for beginners)
// ---------------------------------------------------------------------------

/**
 * Normalize program output so tiny formatting differences don't fail a test:
 * CRLF -> LF, trailing whitespace per line removed, trailing blank lines gone.
 * Internal spacing and case are preserved so real mistakes are still caught.
 */
export function normalizeOutput(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .trimEnd()
}

function numericable(value) {
  const trimmed = String(value).trim()
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(trimmed)) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

/**
 * Decide whether an actual (JSON/string) value matches the expected value.
 * Exact match first, then a tolerant numeric comparison (5 vs 5.0, 3.5 vs 3.5).
 */
export function valuesEqual(actual, expected) {
  if (actual === expected) return true
  const a = numericable(actual)
  const b = numericable(expected)
  if (a !== null && b !== null) {
    return Math.abs(a - b) < 1e-9
  }
  return false
}

// ---------------------------------------------------------------------------
// Harness building
// ---------------------------------------------------------------------------

/** Serialize a JS value into a Python literal (booleans and None included). */
export function toPythonLiteral(value) {
  if (value === null || value === undefined) return 'None'
  if (value === true) return 'True'
  if (value === false) return 'False'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(toPythonLiteral).join(', ')}]`
  if (typeof value === 'object') {
    const parts = Object.entries(value).map(
      ([key, val]) => `${JSON.stringify(key)}: ${toPythonLiteral(val)}`,
    )
    return `{${parts.join(', ')}}`
  }
  return JSON.stringify(value)
}

/**
 * Build the grader program: learner code + a harness that calls `functionName`
 * with each test's inputs and prints one JSON result row per case. Errors in a
 * case are captured so the learner sees WHICH input broke their function.
 */
export function buildFunctionHarness(code, functionName, tests) {
  const cases = (tests || [])
    .map((t) => toPythonLiteral(t.inputs || []))
    .join(', ')
  const fn = functionName || 'function_to_test'
  return [
    'import json',
    '',
    String(code || ''),
    '',
    '# --- grading harness (added by PythonNexus) ---',
    'def _pnexus_run_tests__():',
    `    _cases = [${cases}]`,
    '    for _i, _args in enumerate(_cases):',
    '        try:',
    `            _r = ${fn}(*_args)`,
    "            print('CASE%d' % _i + json.dumps(_r, ensure_ascii=False))",
    '        except Exception as _e:',
    "            print('CASE%d ERR %s: %s' % (_i, type(_e).__name__, _e))",
    '    _ = True',
    '',
    '_pnexus_run_tests__()',
  ].join('\n')
}

function parseCaseRows(stdout) {
  const rows = new Map()
  for (const line of String(stdout || '').split(/\r?\n/)) {
    const match = line.match(/^CASE(\d+)(.*)$/)
    if (!match) continue
    rows.set(Number(match[1]), match[2].trim())
  }
  return rows
}

// ---------------------------------------------------------------------------
// Fatal-run detection
// ---------------------------------------------------------------------------

function classifyExecution(result, options = {}) {
  if (result && result.outputTruncated) return TEST_STATUS.OUTPUT_LIMIT
  const stderr = String(result && result.stderr || '')
  if (isTimeout(stderr)) return TEST_STATUS.TIMEOUT
  if (
    options.connectionMissing &&
    /(not connected|could not reach)/i.test(stderr)
  ) {
    return TEST_STATUS.NOT_AVAILABLE
  }
  if (!result || result.ok !== true) return TEST_STATUS.ERROR
  if (OUTPUT_TRUNCATED_MARKERS.some((m) => stderr.includes(m))) {
    return TEST_STATUS.OUTPUT_LIMIT
  }
  return TEST_STATUS.PASS
}

function fatalRun(status, result, error = null) {
  return {
    status,
    passed: false,
    testsPassed: 0,
    testsTotal: 0,
    results: null,
    error,
    execution: result || null,
    reason: status,
  }
}

// ---------------------------------------------------------------------------
// Script tests
// ---------------------------------------------------------------------------

/**
 * Run a program against a list of script tests.
 * Each test: { inputs?: string[], expected: string } — expected is the
 * normalized program output for that input set.
 */
export async function runScriptTests(code, tests, options = {}) {
  const timeoutMs = options.timeoutMs || 5000
  const results = []
  const total = (tests || []).length

  // A workspace has more than one file, so tests must run against the whole
  // project or an `import utils` fails for reasons that have nothing to do with
  // the learner's answer. `code` is still the target's source; `files` supplies
  // the rest, and `entry` says what to execute.
  const workspaceFiles = Array.isArray(options.files) && options.files.length ? options.files : null
  const entry = options.entry || 'main.py'

  const execute = (source, stdin) =>
    workspaceFiles
      ? python.runFiles(
          workspaceFiles.map((f) => ({ path: f.path, content: f.path === entry ? source : f.content })),
          { entry, stdin, timeoutMs },
        )
      : python.run(source, { stdin, timeoutMs })

  for (const test of tests || []) {
    const stdin = Array.isArray(test.inputs) ? test.inputs.join('\n') : ''
    const result = await execute(code, stdin)
    const status = classifyExecution(result, { connectionMissing: true })

    if (status === TEST_STATUS.NOT_AVAILABLE) {
      return fatalRun(TEST_STATUS.NOT_AVAILABLE, result)
    }
    if (status === TEST_STATUS.TIMEOUT) {
      results.push({ passed: false, inputs: test.inputs, expected: test.expected, actual: null, error: 'timeout' })
      return { ...fatalRun(TEST_STATUS.TIMEOUT, result), testsTotal: total, results }
    }
    if (status === TEST_STATUS.OUTPUT_LIMIT) {
      results.push({ passed: false, inputs: test.inputs, expected: test.expected, actual: null, error: 'output_limit' })
      return { ...fatalRun(TEST_STATUS.OUTPUT_LIMIT, result), testsTotal: total, results }
    }
    if (status === TEST_STATUS.ERROR) {
      const error = explainPythonError(result.stderr)
      return {
        ...fatalRun(TEST_STATUS.ERROR, result, error),
        testsTotal: total,
        results: [{
          passed: false,
          inputs: test.inputs,
          expected: test.expected,
          actual: null,
          error: error ? error.kind : 'runtime_error',
        }],
      }
    }

    const actual = normalizeOutput(result.stdout)
    const expected = normalizeOutput(test.expected)
    const passed = expected !== '' && actual === expected
    results.push({ passed, inputs: test.inputs, expected, actual, error: null })
  }

  const testsPassed = results.filter((r) => r.passed).length
  const status =
    testsPassed === total && total > 0
      ? TEST_STATUS.PASS
      : testsPassed > 0
        ? TEST_STATUS.PARTIAL
        : TEST_STATUS.FAIL
  return {
    status,
    passed: status === TEST_STATUS.PASS,
    testsPassed,
    testsTotal: total,
    results,
    error: null,
    execution: null,
    reason: null,
  }
}

// ---------------------------------------------------------------------------
// Function tests
// ---------------------------------------------------------------------------

/**
 * Run learner code that defines `functionName` and test it with positional
 * arguments. Each test: { inputs: any[], expected: any }.
 */
export async function runFunctionTests(code, functionName, tests, options = {}) {
  const timeoutMs = options.timeoutMs || 5000
  const program = buildFunctionHarness(code, functionName, tests)
  const result = await python.run(program, { stdin: '', timeoutMs })
  const status = classifyExecution(result, { connectionMissing: true })

  if (status === TEST_STATUS.NOT_AVAILABLE) return fatalRun(TEST_STATUS.NOT_AVAILABLE, result)
  if (status === TEST_STATUS.TIMEOUT) return fatalRun(TEST_STATUS.TIMEOUT, result)
  if (status === TEST_STATUS.OUTPUT_LIMIT) return fatalRun(TEST_STATUS.OUTPUT_LIMIT, result)
  if (status === TEST_STATUS.ERROR) {
    const error = explainPythonError(result.stderr)
    return { ...fatalRun(TEST_STATUS.ERROR, result, error), testsTotal: (tests || []).length }
  }

  const total = (tests || []).length
  const rows = parseCaseRows(result.stdout)
  const results = (tests || []).map((test, i) => {
    const row = rows.get(i)
    if (!row) {
      return { passed: false, inputs: test.inputs, expected: test.expected, actual: null, error: 'no_result' }
    }
    if (row.startsWith('ERR ')) {
      return {
        passed: false,
        inputs: test.inputs,
        expected: test.expected,
        actual: null,
        error: row.slice(4),
      }
    }
    const passed = valuesEqual(row, JSON.stringify(test.expected))
    return { passed, inputs: test.inputs, expected: test.expected, actual: row, error: null }
  })

  const testsPassed = results.filter((r) => r.passed).length
  const finalStatus =
    testsPassed === total && total > 0
      ? TEST_STATUS.PASS
      : testsPassed > 0
        ? TEST_STATUS.PARTIAL
        : TEST_STATUS.FAIL
  return {
    status: finalStatus,
    passed: finalStatus === TEST_STATUS.PASS,
    testsPassed,
    testsTotal: total,
    results,
    error: null,
    execution: result,
    reason: null,
  }
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

/**
 * Run whatever tests an exercise declares against the learner's FINAL program.
 *
 * @param {string} code assembled program (use exerciseChecker.buildProgram)
 * @param {object} exercise exercise object
 * @param {{ timeoutMs?: number }} [options]
 */
export async function runCodeTests(code, exercise, options = {}) {
  const tests = exercise.tests || []
  const timeoutMs = options.timeoutMs || exercise.timeoutMs || 5000

  if (exercise.type === 'function' && exercise.functionName && tests.length) {
    return runFunctionTests(code, exercise.functionName, tests, { timeoutMs })
  }
  if (tests.length) {
    return runScriptTests(code, tests, { timeoutMs })
  }

  // Single script run without an explicit test list (expectedOutput compare).
  const run = await python.run(code, { stdin: exercise.inputs ? exercise.inputs.join('\n') : '', timeoutMs })
  const status = classifyExecution(run, { connectionMissing: true })
  if (status !== TEST_STATUS.PASS) return fatalRun(status, run, status === TEST_STATUS.ERROR ? explainPythonError(run.stderr) : null)

  const expected = normalizeOutput(exercise.expectedOutput)
  const actual = normalizeOutput(run.stdout)
  const passed = expected !== '' && actual === expected
  return {
    status: passed ? TEST_STATUS.PASS : TEST_STATUS.FAIL,
    passed,
    testsPassed: passed ? 1 : 0,
    testsTotal: 1,
    results: [{ passed, inputs: exercise.inputs, expected, actual, error: null }],
    error: null,
    execution: run,
    reason: null,
  }
}

export default runCodeTests