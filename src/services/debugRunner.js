// Debugging Lab runner — bridges debugging challenges to the real local
// Python engine and the shared test runner. Nothing here is "fake": the
// learner's code is executed through the same sidecar as every other feature.

import { python } from './pythonRunner'
import { runScriptTests, runFunctionTests } from './testRunner'
import { extractError, classifyErrorKind } from './errorClassifier'

/**
 * Run the learner's current code for the challenge headlessly (used by the
 * "Run and see the error" action in identify/explain challenges and by the
 * editor's Run button).
 */
export async function runDebugProgram(code, options = {}) {
  const stdin = Array.isArray(options.stdin) ? options.stdin.join('\n') : String(options.stdin || '')
  return python.run(String(code || ''), { stdin, timeoutMs: options.timeoutMs || 6000 })
}

/**
 * Grade a fix-mode challenge against its tests.
 * Function-style challenges reuse the function harness; everything else is
 * judged as a whole program (script tests).
 */
export async function checkDebugFix(challenge, code, options = {}) {
  const timeoutMs = options.timeoutMs || 6000
  const fixName = challenge.functionName
  if (fixName && Array.isArray(challenge.functionTests) && challenge.functionTests.length) {
    return runFunctionTests(String(code || ''), fixName, challenge.functionTests, { timeoutMs })
  }
  return runScriptTests(String(code || ''), challenge.tests || [], { timeoutMs })
}

/**
 * Derive the error signature from a failed run/test so the reducer can record
 * the error type and category deterministically.
 */
export function errorSignature(result) {
  if (!result) return null
  const stderr = String(result.stderr || '')
  const extracted = extractError(stderr)
  const kind = extracted && extracted.kind ? extracted.kind : null
  return {
    kind,
    category: classifyErrorKind(kind),
  }
}

export default {
  runDebugProgram,
  checkDebugFix,
  errorSignature,
}