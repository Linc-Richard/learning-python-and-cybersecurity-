// Exercise checking architecture.
//
// Responsibilities (kept separate from the UI and the runner):
//   * assemble a runnable program from an exercise + learner answer
//   * decide HOW to judge: real execution, or static text comparison
//   * return a structured result to the UI
//
// Priority for code exercises:
//   1. Real execution (sidecar connected) — compare stdout to the
//      exercise's expectedOutput (with optional stdin/inputs). This is the
//      primary judge and is NOT plain string matching.
//   2. Execution sanity (runnableOnly) — code must run with exit 0.
//   3. Static fallback — normalized text comparison, used when Python is
//      not connected so the app still works fully offline.
//
// Nothing here executes code itself; it talks to src/services/pythonRunner.
// Future test types (required variables, custom validation) plug in here.

import { python } from './pythonRunner'
import { explainPythonError } from './errorExplanations'

// Collapse whitespace so formatting differences don't cause false failures.
export function normalizeCode(code) {
  return String(code || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/;\s+/g, ';')
    .replace(/,\s+/g, ',')
}

/**
 * Assemble the program the learner is actually working on.
 * - fill_in:    splice the answer into the `______` placeholder, or append
 *               it when there is no placeholder.
 * - fix_bug:    the whole answer IS the (fixed) program.
 * - write_code: the whole answer IS the program.
 * This is exported so the editor's "Run Python" button runs the exact same
 * program that the checker judges.
 */
export function buildProgram(exercise, answer) {
  const typed = String(answer || '').trim()

  if (exercise.type === 'fill_in') {
    if (exercise.starter && exercise.starter.includes('______')) {
      // Curriculum starters wrap the blank in backticks ("print(`______`)").
      // Peel the tokens around the placeholder so the assembled program is
      // real Python, then splice the learner's answer in.
      const idx = exercise.starter.indexOf('______')
      let before = exercise.starter.slice(0, idx)
      let after = exercise.starter.slice(idx + 6)
      if (before.endsWith('`') && after.startsWith('`')) {
        before = before.slice(0, -1)
        after = after.slice(1)
      }
      return before + typed + after
    }
    return `${exercise.starter || ''}\n${typed}`.trim()
  }
  return typed
}

function staticCheck(exercise, answer, opts = {}) {
  // Compare the assembled program (splice for fill_in, raw code otherwise)
  // against the expected result. This mirrors exactly what the execution
  // path judges, so offline and online grading stay consistent.
  const expected = normalizeCode(exercise.expected)
  const given = normalizeCode(buildProgram(exercise, answer))
  const passed = expected !== '' && given === expected
  return {
    passed,
    correct: passed,
    message: passed ? null : 'Your answer does not match the expected solution.',
    details: passed
      ? null
      : opts.offlineFallback
        ? 'Python execution is not connected, so this answer was checked against the expected code text. Start the Python service to get output-based checking.'
        : null,
    expected,
    execution: null,
    xpEarned: 0,
    error: null,
  }
}

function stdinFor(exercise, providedStdin) {
  if (providedStdin && String(providedStdin).trim() !== '') return String(providedStdin)
  if (Array.isArray(exercise.inputs)) return exercise.inputs.join('\n')
  return ''
}

async function executionCheck(exercise, answer, stdin) {
  const program = buildProgram(exercise, answer)
  const result = await python.run(program, { stdin })

  if (!result.ok) {
    const explanation = explainPythonError(result.stderr)
    return {
      passed: false,
      correct: false,
      message: explanation
        ? `${explanation.title}.\n${explanation.text}`
        : 'The program ended with an error. See the console below.',
      details: result.stderr.trim() || null,
      expected: exercise.expectedOutput,
      execution: result,
      xpEarned: 0,
      error: explanation,
    }
  }

  // runnableOnly exercises just need to run cleanly.
  if (!exercise.expectedOutput || exercise.expectedOutput.trim() === '') {
    if (exercise.runnableOnly) {
      return {
        passed: true,
        correct: true,
        message: null,
        details: 'The program ran without errors.',
        expected: null,
        execution: result,
        xpEarned: 0,
        error: null,
      }
    }
    return null // caller falls back to static text comparison
  }

  const expected = normalizeCode(exercise.expectedOutput)
  const actual = normalizeCode(result.stdout)
  const passed = expected !== '' && actual === expected
  return {
    passed,
    correct: passed,
    message: passed
      ? null
      : `Your program ran but produced different output.\nExpected: ${exercise.expectedOutput}\nGot: ${result.stdout}`,
    details: result.stderr.trim() || null,
    expected: exercise.expectedOutput,
    execution: result,
    xpEarned: 0,
    error: null,
  }
}

/**
 * Check an exercise answer.
 *
 * @param {object} exercise curriculum exercise object
 * @param {string | number} answer selected option id OR typed code
 * @param {{ stdin?: string }} [options] optional stdin for input() programs
 * @returns {Promise<{
 *   passed: boolean,
 *   correct: boolean,
 *   message: string | null,
 *   details: string | null,
 *   expected: string | null,
 *   execution: object | null,
 *   xpEarned: number,
 *   error: object | null,
 * }>}
 */
export async function checkExercise(exercise, answer, options = {}) {
  const xpEarned = () => (exercise.xp && Number.isFinite(exercise.xp) ? exercise.xp : 0)

  if (typeof answer !== 'string' && typeof answer !== 'number') {
    return {
      passed: false,
      correct: false,
      message: 'No answer provided.',
      details: null,
      expected: null,
      execution: null,
      xpEarned: 0,
      error: null,
    }
  }

  if (exercise.type === 'multiple_choice' || exercise.type === 'predict') {
    const passed = String(answer).trim() === String(exercise.answer).trim()
    return {
      passed,
      correct: passed,
      message: passed ? null : 'That selection is not correct.',
      details: null,
      expected: null,
      execution: null,
      xpEarned: passed ? xpEarned() : 0,
      error: null,
    }
  }

  // Code-based exercises: real execution first, static as fallback.
  if (await python.available()) {
    const stdin = stdinFor(exercise, options.stdin)
    const live = await executionCheck(exercise, answer, stdin)
    if (live) {
      const passed = live.passed
      return { ...live, xpEarned: passed ? xpEarned() : 0 }
    }
  }

  const fallback = staticCheck(exercise, answer, { offlineFallback: true })
  return { ...fallback, xpEarned: fallback.passed ? xpEarned() : 0 }
}