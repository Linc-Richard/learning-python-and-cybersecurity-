import { useCallback, useEffect, useMemo, useState } from 'react'
import { runScriptTests, TEST_STATUS } from '../../services/testRunner'
import { isPythonFile } from '../../services/workspaceFiles'

// Workspace test panel.
//
// Tests are declared in a plain `tests.json` inside the workspace, so a
// project can ship its own expectations without the app inventing a framework:
//
//   {
//     "target": "main.py",
//     "tests": [
//       { "name": "greets Lincoln", "inputs": ["Lincoln"], "expected": "Hello Lincoln" }
//     ]
//   }
//
// `inputs` are fed to the program's stdin, exactly like typing in the terminal.
// This reuses services/testRunner.js - the same execution path the rest of
// PythonNexus uses - so a test can never "pass" without Python really running.

const TEST_FILE = 'tests.json'
const STATUS_ICON = {
  [TEST_STATUS.PASS]: '✓',
  [TEST_STATUS.PARTIAL]: '•',
  [TEST_STATUS.FAIL]: '✕',
  [TEST_STATUS.ERROR]: '!',
  [TEST_STATUS.TIMEOUT]: '⏱',
  [TEST_STATUS.OUTPUT_LIMIT]: '⏱',
  [TEST_STATUS.NOT_AVAILABLE]: '⚠',
}

const STATUS_TONE = {
  [TEST_STATUS.PASS]: 'ok',
  [TEST_STATUS.PARTIAL]: 'warn',
  [TEST_STATUS.FAIL]: 'err',
  [TEST_STATUS.ERROR]: 'err',
  [TEST_STATUS.TIMEOUT]: 'warn',
  [TEST_STATUS.OUTPUT_LIMIT]: 'warn',
  [TEST_STATUS.NOT_AVAILABLE]: 'err',
}

const SAMPLE = `{
  "target": "main.py",
  "tests": [
    { "name": "greets by name", "inputs": ["Lincoln"], "expected": "Hello Lincoln" }
  ]
}`

/**
 * Wrap the learner's program so `input(prompt)` does NOT echo its prompt into
 * stdout.
 *
 * This matters because Python writes an input() prompt to stdout, and stdin is a
 * pipe during a test run (nothing is echoed back). Without this, a program that
 * asks a question would print "Name: " before its real output, and the
 * learner's `expected` could never match what they see in the editor. Suppressing
 * the prompt keeps `expected` equal to the program's own print output.
 *
 * Answers still arrive on stdin, so every test in a suite supplies its own
 * inputs exactly as before.
 */
export function buildTestableCode(code) {
  return [
    '# --- PythonNexus test harness (added automatically) ---',
    'import sys as __pn_sys, builtins as __pn_builtin',
    '',
    'def __pn_input(prompt="", *a, **k):',
    '    return __pn_sys.stdin.readline().rstrip("\\n")',
    '',
    '__pn_builtin.input = __pn_input',
    '# --- end harness ---',
    '',
    code,
    '',
  ].join('\n')
}

/** Parse tests.json defensively - a typo in a test file must not crash the app. */
function parseSpec(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch (err) {
    return { error: `${TEST_FILE} is not valid JSON: ${err.message}`, target: '', tests: [] }
  }
  if (!raw || typeof raw !== 'object') {
    return { error: `${TEST_FILE} must contain a JSON object.`, target: '', tests: [] }
  }
  const target = typeof raw.target === 'string' && raw.target ? raw.target : ''
  if (!Array.isArray(raw.tests) || raw.tests.length === 0) {
    return { error: `${TEST_FILE} needs a non-empty "tests" array.`, target, tests: [] }
  }
  const tests = []
  for (const [index, item] of raw.tests.entries()) {
    if (!item || typeof item !== 'object') {
      tests.push({ name: `test ${index + 1}`, error: 'Each test must be an object.' })
      continue
    }
    const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : `test_${index + 1}`
    if (typeof item.expected !== 'string') {
      tests.push({ name, error: 'Each test needs an "expected" string.' })
      continue
    }
    const inputs = Array.isArray(item.inputs) ? item.inputs.map((v) => String(v)) : []
    tests.push({ name, inputs, expected: item.expected, error: null })
  }
  return { error: null, target, tests }
}

export default function TestsPanel({ files = {}, onOpen }) {
  const [outcome, setOutcome] = useState(null)
  const [running, setRunning] = useState(false)
  const [onlyFailed, setOnlyFailed] = useState(false)

  const specText = files[TEST_FILE]
  const spec = useMemo(() => {
    if (specText === undefined) return { error: null, target: '', tests: [], missing: true }
    return parseSpec(specText)
  }, [specText])

  // Results belong to a given spec revision; a changed test file invalidates
  // them rather than leaving stale green ticks on screen.
  const specKey = useMemo(() => JSON.stringify([spec.target, spec.tests.map((t) => [t.name, t.expected, t.inputs])]), [spec])
  const [runKey, setRunKey] = useState('')
  useEffect(() => {
    setRunKey(specKey)
    setOutcome(null)
  }, [specKey])

const results = outcome?.results || []
  const failedCount = results.filter((r) => !r.passed).length

  // Tests run against the whole workspace, not just the target file, so an
  // `import utils` in the target behaves exactly as it does under Run Project.
  // Unsaved buffers are included, since those are what the learner can see.
  const runFiles = useMemo(() => {
    const list = Object.entries(files || {}).map(([path, content]) => ({ path, content }))
    if (!list.some((f) => f.path === spec.target)) return null
    return list
  }, [files, spec.target])

  const run = useCallback(
    async (filter) => {
      if (running) return
      if (!spec.tests.length) return

      const source = files[spec.target]
      if (source === undefined) {
        setOutcome({
          status: TEST_STATUS.ERROR,
          testsTotal: spec.tests.length,
          testsPassed: 0,
          results: [],
          reason: `Target file "${spec.target}" is not in this workspace.`,
        })
        return
      }

      setRunning(true)
      try {
        const selected = filter === 'failed' ? spec.tests.filter((t) => {
          const prior = results.find((r) => r.name === t.name)
          return prior && !prior.passed
        }) : spec.tests

        if (!selected.length) {
          setOutcome({
            status: TEST_STATUS.PASS,
            testsTotal: results.length,
            testsPassed: results.length,
            results,
            reason: 'No failing tests left.',
          })
          return
        }

const run = await runScriptTests(
          buildTestableCode(source),
          selected.map((t) => ({ inputs: t.inputs, expected: t.expected })),
          { timeoutMs: 5000, files: runFiles, entry: spec.target },
        )

        // runScriptTests does not know the test names, so stitch them back on.
        const named = (run.results || []).map((r, i) => ({
          ...r,
          name: selected[i] ? selected[i].name : `test_${i + 1}`,
          line: selected[i] ? selected[i].line : undefined,
        }))

        // Merge with results we did not just re-run.
        let merged = named
        if (filter === 'failed') {
          const byName = new Map(named.map((r) => [r.name, r]))
          merged = results.map((r) => byName.get(r.name) || r)
        }

        setOutcome({ ...run, results: merged })
      } catch (err) {
        setOutcome({
          status: TEST_STATUS.ERROR,
          testsTotal: spec.tests.length,
          testsPassed: 0,
          results: [],
          reason: (err && err.message) || String(err),
        })
      } finally {
        setRunning(false)
      }
    },
    [running, spec, files, results, runFiles],
  )

  // Run exactly one test. Shares runScriptTests with the full run so a single
  // test is never graded differently than it is in a batch.
  const runSingle = useCallback(
    async (test) => {
      if (running) return
      const source = files[spec.target]
      if (source === undefined) return
      setRunning(true)
      try {
const res = await runScriptTests(
          buildTestableCode(source),
          [{ inputs: test.inputs, expected: test.expected }],
          { timeoutMs: 5000, files: runFiles, entry: spec.target },
        )
        const named = (res.results || []).map((r) => ({ ...r, name: test.name }))
        setOutcome({ ...res, results: named })
      } catch (err) {
        setOutcome({
          status: TEST_STATUS.ERROR,
          testsTotal: 1,
          testsPassed: 0,
          results: [],
          reason: (err && err.message) || String(err),
        })
      } finally {
        setRunning(false)
      }
    },
    [running, spec, files, runFiles],
  )

  // The list is driven by the spec (so unrun tests still show), and "only
  // failed" narrows it to tests that actually have a failing result.
  const failedNames = useMemo(
    () => new Set(results.filter((r) => !r.passed).map((r) => r.name)),
    [results],
  )
  const shownTests = onlyFailed ? spec.tests.filter((t) => failedNames.has(t.name)) : spec.tests

  // ------------------------------------------------------------ empty states
  if (spec.missing) {
    return (
      <div className="ws-tests ws-tests--empty">
        <p>
          This workspace has no <code>{TEST_FILE}</code>, so there is nothing to run yet.
        </p>
        <p className="muted">
          Add one and describe what your program should print. Each <code>inputs</code> entry is fed to
          <code> input()</code>, so programs that ask questions can be tested too:
        </p>
        <pre className="ws-code-sample">{SAMPLE}</pre>
      </div>
    )
  }

  if (spec.error) {
    return (
      <div className="ws-tests ws-tests--empty">
        <p className="ws-tests-error">{spec.error}</p>
        <p className="muted">Fix the file and the panel will pick it up again.</p>
        <pre className="ws-code-sample">{SAMPLE}</pre>
      </div>
    )
  }

  const tone = outcome ? STATUS_TONE[outcome.status] || 'idle' : 'idle'
  const icon = outcome ? STATUS_ICON[outcome.status] || '•' : '•'

  return (
    <div className="ws-tests">
      <div className="ws-tests-bar">
        <button type="button" className="btn btn-primary" onClick={() => run('all')} disabled={running}>
          {running ? 'Running…' : 'Run Tests'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => run('failed')}
          disabled={running || failedCount === 0}
        >
          Run Failed{failedCount > 0 ? ` (${failedCount})` : ''}
        </button>
        <button
          type="button"
          className={`ws-toggle${onlyFailed ? ' ws-toggle--on' : ''}`}
          aria-pressed={onlyFailed}
          onClick={() => setOnlyFailed((v) => !v)}
          disabled={!results.length}
        >
          Only failed
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setOutcome(null)}
          disabled={!outcome}
        >
          Clear Results
        </button>
        <span className="ws-tests-target">
          target: <code>{spec.target || 'not set'}</code>
        </span>
      </div>

      {outcome && (
        <div className={`ws-tests-summary ws-tests-summary--${tone}`} role="status">
          <span className="ws-tests-summary-icon" aria-hidden="true">{icon}</span>
          <span>
            {outcome.testsTotal > 0 ? `${outcome.testsPassed}/${outcome.testsTotal} passed` : 'No tests run'}
            {outcome.status === TEST_STATUS.NOT_AVAILABLE && ' — Python is not connected'}
            {outcome.status === TEST_STATUS.TIMEOUT && ' — a test timed out'}
            {outcome.status === TEST_STATUS.OUTPUT_LIMIT && ' — output limit reached'}
            {outcome.status === TEST_STATUS.ERROR && (outcome.reason ? ` — ${outcome.reason}` : ' — the program raised an error')}
          </span>
        </div>
      )}

      <div className="ws-tests-list">
        {shownTests.length === 0 && (
          <p className="ws-tests-none muted">
            {results.length === 0
              ? 'No results yet. Run the tests to see which ones pass.'
              : 'No failing tests. Everything you have run passes.'}
          </p>
        )}
        {shownTests.map((test) => {
          const result = results.find((r) => r.name === test.name)
          const state = result ? (result.passed ? 'pass' : 'fail') : 'idle'
          return (
            <div key={test.name} className={`ws-test-line ws-test-line--${state}`}>
              <button
                type="button"
                className="ws-test-name"
                onClick={() => result && result.passed === false && onOpen?.(spec.target)}
                title={result && !result.passed ? 'Open the target file' : undefined}
              >
                <span className="ws-test-icon" aria-hidden="true">
                  {result ? (result.passed ? '✓' : '✕') : '•'}
                </span>
                {test.name}
              </button>
              {result && !result.passed && (
                <div className="ws-test-detail">
                  {result.error === 'timeout' && <div>Timed out.</div>}
                  {result.error === 'output_limit' && <div>Produced too much output.</div>}
                  {result.error && result.error !== 'timeout' && result.error !== 'output_limit' && (
                    <div>Raised {result.error}.</div>
                  )}
                  {result.actual !== null && result.actual !== undefined && (
                    <div>
                      <strong>expected</strong> <pre className="ws-test-io">{result.expected}</pre>
                      <strong>actual</strong> <pre className="ws-test-io">{result.actual || '(no output)'}</pre>
                    </div>
                  )}
                  {result.inputs && result.inputs.length > 0 && (
                    <div className="muted">stdin: {result.inputs.join(' | ')}</div>
                  )}
                </div>
              )}
              <button
                type="button"
                className="btn btn-ghost ws-test-run-one"
                onClick={() => runSingle(test)}
                disabled={running}
              >
                Run
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )

}

