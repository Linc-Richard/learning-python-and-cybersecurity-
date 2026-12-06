// Project runner — executes a learner's project files through the local
// Python engine and grades milestone/project tests.
//
// Test kinds (see python_service/server.py for the execution contract):
//   * output  — run main.py with stdin and check stdout (CONTAINS or EQUALS)
//   * static  — a given project file must contain a marker (structure check)
//   * steps   — run main.py several times in the SAME temp dir so save/load
//               behavior is really tested; `after` must appear in the last run
//   * check   — manual self-verification (no auto-grading)
//
// Results always include a beginner-friendly `explanation` so the UI can say
// exactly what failed and why it matters for the milestone.

import { python } from './pythonRunner'
import { explainPythonError, isTimeout } from './errorExplanations'
import { normalizeOutput, TEST_STATUS } from './testRunner'

export const PROJECT_TEST_KINDS = ['output', 'static', 'steps', 'check']

function classifyExecution(result) {
  if (result == null) return TEST_STATUS.ERROR
  if (result.status === 'not_available') return TEST_STATUS.NOT_AVAILABLE
  if (result.outputTruncated) return TEST_STATUS.OUTPUT_LIMIT
  const stderr = String(result.stderr || '')
  if (!result.ok) {
    if (isTimeout(stderr)) return TEST_STATUS.TIMEOUT
    return TEST_STATUS.ERROR
  }
  if (isTimeout(stderr)) return TEST_STATUS.TIMEOUT
  return TEST_STATUS.PASS
}

function entryOf(project) {
  const entry = project && project.entry ? project.entry : 'main.py'
  return entry
}

/** Accept a {path: content} map or an array and produce the sidecar's array shape. */
function toFileArray(files) {
  if (Array.isArray(files)) return files
  if (files && typeof files === 'object') {
    return Object.entries(files).map(([path, content]) => ({
      path,
      content: String(content == null ? '' : content),
    }))
  }
  return []
}

function fileContent(files, path) {
  if (!files) return null
  const normalized = String(path || '').replace(/\\/g, '/')
  if (Object.prototype.hasOwnProperty.call(files, normalized)) {
    return { found: true, content: String(files[normalized]) }
  }
  // Fall back to an exact key (the file tree keys files by their given path).
  if (Object.prototype.hasOwnProperty.call(files, path)) {
    return { found: true, content: String(files[path]) }
  }
  return { found: false, content: null }
}

function summarize(project, milestone, test, passed, extra = {}) {
  const label = test.name || milestone.title
  return {
    id: extra.id || test.id || `${project.id}-unknown`,
    name: label,
    kind: test.kind,
    passed,
    explanation: extra.explanation || null,
    error: extra.error || null,
    stderr: extra.stderr || null,
    actual: extra.actual != null ? String(extra.actual) : null,
    expected: extra.expected != null ? String(extra.expected) : null,
    executionMs: extra.executionMs || 0,
  }
}

/**
 * Run a single milestone test against the learner's CURRENT files.
 * @returns a per-test result: { id, name, kind, passed, explanation, ... }
 * For kind 'check' the result is { passed: false, manual: true } — the UI must
 * let the learner confirm completion themselves.
 */
export async function runMilestoneTest(project, files, milestone) {
  const test = milestone.test || { kind: 'check' }
  const entry = entryOf(project)
  const timeoutMs = test.timeoutMs || 8000
  const fileList = toFileArray(files)

  if (test.kind === 'check') {
    return { id: test.id || milestone.id, name: milestone.title, kind: 'check', passed: false, manual: true }
  }

  try {
    if (test.kind === 'static') {
      const path = test.path || 'main.py'
      const { found, content } = fileContent(files, path)
      if (!found) {
        return summarize(project, milestone, test, false, {
          explanation: `The expected file ${path} is not in your project yet. Create it and keep working on this milestone.`,
        })
      }
      const expected = normalizeOutput(test.contains)
      const actual = normalizeOutput(content)
      const passed = expected !== '' && actual.includes(expected)
      return summarize(project, milestone, test, passed, {
        actual: passed ? content : content,
        expected: test.contains,
        explanation: passed
          ? null
          : `Your ${path} should include: ${test.contains || '(no marker)'}. Milestone: ${milestone.title}.`,
      })
    }

    if (test.kind === 'steps') {
      const steps = Array.isArray(test.steps) ? test.steps : [[...((test.inputs || [])[0] != null ? test.inputs : [])]]
      const result = await python.runFilesSteps(fileList, entry, steps, { timeoutMs })
      const last = result && result.steps && result.steps.length ? result.steps[result.steps.length - 1] : null
      const stdout = last ? last.stdout : ''
      const after = normalizeOutput(test.after)
      const actual = normalizeOutput(stdout)
      const passed = after !== '' && actual.includes(after)
      const classify = classifyExecution(result)
      if (classify === TEST_STATUS.ERROR || classify === TEST_STATUS.TIMEOUT || classify === TEST_STATUS.OUTPUT_LIMIT || classify === TEST_STATUS.NOT_AVAILABLE) {
        return summarize(project, milestone, test, false, {
          error: classify === TEST_STATUS.TIMEOUT ? 'timeout' : classify,
          stderr: result.stderr || null,
          actual: stdout,
          expected: test.after,
          explanation:
            classify === TEST_STATUS.TIMEOUT
              ? 'The program timed out during the save/load test. Check for loops waiting on input that is never provided.'
              : `The program could not complete the save/load test: ${result.stderr || classify}`,
          executionMs: result.executionMs,
        })
      }
      return summarize(project, milestone, test, passed, {
        actual: stdout,
        expected: test.after,
        explanation: passed
          ? null
          : `The save/load test expected "${test.after}" to appear after the final run. Make sure data is saved to a file (for example with open("data.txt", "w")) and loaded on startup.`,
        executionMs: result.executionMs,
      })
    }

    // kind 'output' (and unknown kinds default to a plain run)
    const stdin = Array.isArray(test.inputs) ? test.inputs.join('\n') : String(test.inputs || '')
    const result = await python.runFiles(fileList, { entry, stdin, timeoutMs })
    const classify = classifyExecution(result)
    if (classify === TEST_STATUS.NOT_AVAILABLE) {
      return summarize(project, milestone, test, false, {
        error: 'not_available',
        explanation: 'Python execution is not connected. Start python_service\\start_python_service.bat first.',
      })
    }
    if (classify === TEST_STATUS.ERROR) {
      const explained = explainPythonError(result.stderr)
      return summarize(project, milestone, test, false, {
        error: explained ? explained.kind : 'error',
        stderr: result.stderr || null,
        actual: result.stdout,
        explanation: explained
          ? `${explained.title}. ${explained.text}`
          : `The program raised an error while this milestone ran: ${(result.stderr || '').slice(0, 300)}`,
        executionMs: result.executionMs,
      })
    }
    if (classify === TEST_STATUS.TIMEOUT) {
      return summarize(project, milestone, test, false, {
        error: 'timeout',
        actual: result.stdout,
        explanation: 'Your program ran too long (timeout). A common cause is input() without input, or an endless loop. Check the logic of this milestone.',
        executionMs: result.executionMs,
      })
    }
    if (classify === TEST_STATUS.OUTPUT_LIMIT) {
      return summarize(project, milestone, test, false, {
        error: 'output_limit',
        actual: result.stdout,
        explanation: 'Your program printed far too much (output limit). This is usually an unbounded loop printing every step.',
        executionMs: result.executionMs,
      })
    }

    const actual = normalizeOutput(result.stdout)
    let passed = false
    if (test.expected !== undefined && test.expected !== null) {
      const expected = normalizeOutput(test.expected)
      passed = expected !== '' && actual === expected
    }
    if (!passed && test.contains !== undefined && test.contains !== null) {
      const needle = normalizeOutput(test.contains)
      passed = needle !== '' && actual.includes(needle)
    }
    return summarize(project, milestone, test, passed, {
      actual: actual || result.stdout,
      expected: test.expected !== undefined && test.expected !== null ? test.expected : test.contains,
      explanation: passed
        ? null
        : test.expected !== undefined && test.expected !== null
          ? `Expected output: "${test.expected}". Your program printed: "${result.stdout || '(nothing)'}". Compare the exact text — a tiny typo fails the test.`
          : `The program should print something containing: "${test.contains}". It printed: "${result.stdout || '(nothing)'}".`,
      executionMs: result.executionMs,
    })
  } catch (err) {
    return summarize(project, milestone, test, false, {
      error: 'error',
      explanation: `Could not run this milestone: ${(err && err.message) || err}`,
    })
  }
}

/**
 * Run a project's full test suite (test.kind output/static/steps/check).
 * Returns a summary object compatible with the exercise test shape:
 * { status, passed, testsPassed, testsTotal, results[] }.
 */
export async function runProjectTests(project, files) {
  const tests = project.tests || []
  const results = []
  let fatal = false

  for (const test of tests) {
    if (fatal) break
    if (test.kind === 'check') {
      results.push({ id: test.id, name: test.name, kind: 'check', passed: false, manual: true })
      continue
    }
    const milestone = test.milestone
      ? (project.milestones || []).find((m) => m.id === test.milestone) || { title: test.name, id: test.milestone }
      : { title: test.name, id: test.id }
    const result = await runMilestoneTest(project, files, { ...milestone, test })
    results.push({ ...result, id: test.id, name: test.name || test.id })
    if (result.error === 'not_available') fatal = true
  }

  const testsPassed = results.filter((r) => r.passed).length
  const manual = results.filter((r) => r.manual).length
  const total = results.length
  let status
  if (fatal) status = TEST_STATUS.NOT_AVAILABLE
  else if (testsPassed === total && total > 0) status = TEST_STATUS.PASS
  else if (testsPassed + manual === total && total > 0) status = TEST_STATUS.PARTIAL
  else if (testsPassed > 0) status = TEST_STATUS.PARTIAL
  else status = TEST_STATUS.FAIL

  return {
    status,
    passed: status === TEST_STATUS.PASS,
    testsPassed,
    testsTotal: total,
    manual,
    results,
  }
}

/**
 * Plain "run the project" — no grading. Convenience wrapper around the engine
 * so the workspace only needs one entry point.
 */
export async function runProjectEntry(project, files, { stdin = '', timeoutMs = 8000 } = {}) {
  return python.runFiles(toFileArray(files), { entry: entryOf(project), stdin, timeoutMs })
}

export { entryOf, fileContent }