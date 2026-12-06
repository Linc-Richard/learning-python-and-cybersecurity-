import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { classifyErrorKind } from '../services/errorClassifier'
import { runDebugProgram, checkDebugFix, errorSignature } from '../services/debugRunner'
import { TEST_STATUS } from '../services/testRunner'
import CodeEditor from './CodeEditor'
import OutputPanel from './OutputPanel'
import ErrorPanel from './ErrorPanel'

const WORKFLOW_STEPS = [
  'Read the error message',
  'Identify the error type',
  'Find the failing line',
  'Reproduce the problem',
  'Inspect the variables',
  'Check your assumptions',
  'Make ONE change',
  'Run it again',
  'Test the fix',
  'Confirm the program is fixed',
]

function StepProgress({ reached }) {
  return (
    <details className="dbg-workflow" open>
      <summary>
        Debugging workflow{' '}
        <span className="dbg-workflow-count">{reached.filter(Boolean).length}/{WORKFLOW_STEPS.length}</span>
      </summary>
      <ol className="dbg-workflow-list">
        {WORKFLOW_STEPS.map((label, i) => (
          <li key={label} className={`dbg-workflow-step${reached[i] ? ' dbg-workflow-step--done' : ''}`}>
            <span className="dbg-workflow-num">{i + 1}</span>
            <span className="dbg-workflow-label">{label}</span>
          </li>
        ))}
      </ol>
    </details>
  )
}

/**
 * One Debugging Lab challenge.
 *
 *  - identify / explain (Levels 1–2): run the broken program, read the real
 *    Python error, then answer a multiple-choice question.
 *  - fix / logic / multi / app (Levels 3–6): edit the code and Check it
 *    against the same test runner used by the exercise system.
 */
export default function DebugChallenge({ challenge, onBack, onReviewLesson }) {
  const { recordDebugAttempt, recordDebugHint, completeDebugChallenge } = useApp()

  const [code, setCode] = useState(() => challenge.broken)
  const [selected, setSelected] = useState(null)
  const [mcqFeedback, setMcqFeedback] = useState(null)
  const [runResult, setRunResult] = useState(null)
  const [checkResult, setCheckResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [checking, setChecking] = useState(false)
  const [hintsShown, setHintsShown] = useState(0)
  const [done, setDone] = useState(false)
  const [jumpLine, setJumpLine] = useState(null)
  const topRef = useRef(null)

  const isMcq = challenge.mode === 'identify' || challenge.mode === 'explain'
  const phase = challenge.phases && challenge.phases[0]

  const errorMeta = useMemo(() => {
    const fromStderr = (result) => {
      if (!result) return null
      const sig = errorSignature(result)
      return sig && sig.kind ? sig : null
    }
    return (
      fromStderr(runResult) ||
      fromStderr(checkResult && checkResult.execution) ||
      (challenge.errorType && challenge.errorType !== 'None'
        ? { kind: challenge.errorType, category: classifyErrorKind(challenge.errorType) }
        : null)
    )
  }, [runResult, checkResult, challenge.errorType])

  // Deterministic 10-step workflow progress for the visual panel.
  const workflow = useMemo(() => {
    const ran = Boolean(runResult || checkResult)
    const knowType = Boolean(errorMeta) || selected
    const sawDetail =
      (isMcq && runResult && errorMeta) ||
      (checkResult && checkResult.execution && checkResult.execution.stderr)
    const checkedTests = Boolean(checkResult)
    const passed = checkResult && checkResult.status === TEST_STATUS.PASS
    const oneChange = isMcq ? Boolean(selected) : Boolean(code !== challenge.broken)
    const testedFix = passed || (checkResult && checkResult.status === TEST_STATUS.FAIL)
    return [
      ran,
      knowType,
      sawDetail || ran,
      ran,
      ran && Boolean(runResult && runResult.stdout),
      hintsShown >= 1,
      oneChange,
      checkedTests,
      testedFix,
      done,
    ]
  }, [runResult, checkResult, errorMeta, selected, code, challenge.broken, hintsShown, isMcq, done])

  const handleRun = async () => {
    setRunning(true)
    const result = await runDebugProgram(code)
    setRunning(false)
    setRunResult(result)
  }

  const handleCheck = async () => {
    setChecking(true)
    const result = await checkDebugFix(challenge, code)
    setChecking(false)
    setCheckResult(result)
    if (result.status === TEST_STATUS.PASS) {
      finish()
      return
    }
    recordDebugAttempt(challenge.id, errorSignature(result.execution || null))
  }

  const submitMcq = () => {
    if (!selected) return
    const correct =
      challenge.mode === 'identify'
        ? selected === (challenge.phases[0].options.find((o) => o.text === challenge.errorType) || {}).id
        : selected === (phase ? phase.answer : null)
    if (correct) {
      setMcqFeedback('correct')
      finish()
      return
    }
    setMcqFeedback('wrong')
    recordDebugAttempt(challenge.id, errorMeta)
    if (hintsShown < challenge.hints.length) {
      recordDebugHint(challenge.id)
      setHintsShown((n) => n + 1)
    }
  }

  const revealHint = () => {
    if (hintsShown >= challenge.hints.length) return
    recordDebugHint(challenge.id)
    setHintsShown((n) => n + 1)
  }

  const finish = () => {
    setDone(true)
    completeDebugChallenge(challenge, { hintsUsed: hintsShown, error: errorMeta })
    if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToLine = (file, line) => {
    if (file !== '<stdin>' && file !== '<string>' && file !== 'stdin') return
    if (isMcq) return
    setJumpLine(line)
  }

  useEffect(() => {
    if (jumpLine == null) return
    const t = setTimeout(() => setJumpLine(null), 600)
    return () => clearTimeout(t)
  }, [jumpLine])

  if (done) {
    return (
      <section className="dbg dbg--complete" ref={topRef}>
        <div className="dbg-complete">
          <div className="dbg-complete-icon">✓</div>
          <h3>Fixed!</h3>
          <p>
            You solved <strong>{challenge.title}</strong> and earned <strong>+{challenge.xp} XP</strong>.
          </p>
          <div className="dbg-actions">
            <button type="button" className="btn btn--primary" onClick={onBack}>
              Back to Debugging Lab
            </button>
            {challenge.lessonIds && challenge.lessonIds[0] && (
              <button type="button" className="btn btn--ghost" onClick={() => onReviewLesson(challenge.lessonIds[0])}>
                Review related lesson
              </button>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="dbg" ref={topRef}>
      <div className="dbg-head">
        <div className="dbg-head-main">
          <div className="dbg-badges">
            <span className="dbg-badge dbg-badge--level">Level {challenge.level}</span>
            <span className="dbg-badge">{challenge.errorType || 'logical bug'}</span>
            <span className="dbg-badge dbg-badge--mode">{challenge.mode}</span>
          </div>
          <h3 className="dbg-title">{challenge.title}</h3>
          <p className="dbg-summary muted">{challenge.summary}</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
          ← Back
        </button>
      </div>

      <StepProgress reached={workflow} />

      <div className="dbg-behavior">
        <div className="dbg-behavior-block">
          <div className="dbg-behavior-label">What should happen</div>
          <p className="dbg-behavior-text">{challenge.expectedBehavior}</p>
        </div>
        <div className="dbg-behavior-block">
          <div className="dbg-behavior-label dbg-behavior-label--bad">What actually happens</div>
          <p className="dbg-behavior-text">{challenge.actualBehavior}</p>
        </div>
        <div className="dbg-behavior-block">
          <div className="dbg-behavior-label">Your task</div>
          <p className="dbg-behavior-text">{challenge.task}</p>
        </div>
      </div>

      {isMcq ? (
        <div className="dbg-mcq">
          <div className="dbg-mcq-main">
            <div className="dbg-mcq-code">
              <CodeEditor value={challenge.broken} onChange={() => {}} disabled minRows={4} />
            </div>
            <div className="dbg-mcq-tools">
              <button type="button" className="btn btn--primary btn--sm" onClick={handleRun} disabled={running}>
                {running ? 'Running…' : '▶ Run the code'}
              </button>
              <span className="muted dbg-run-tip">Run it to see the real Python error before you answer.</span>
            </div>
            {runResult && (
              <div className="dbg-mcq-output">
                <OutputPanel result={runResult} running={running} onClear={() => setRunResult(null)} />
                {errorMeta && (
                  <ErrorPanel stderr={runResult.stderr} code={challenge.broken} compact onReviewLesson={onReviewLesson} />
                )}
              </div>
            )}
          </div>

          <div className="dbg-mcq-question">
            <div className="err-label">{phase ? phase.question : 'What kind of error is it?'}</div>
            <div className="dbg-options">
              {(phase ? phase.options : []).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`dbg-option${selected === opt.id ? ' dbg-option--selected' : ''}`}
                  onClick={() => {
                    setSelected(opt.id)
                    setMcqFeedback(null)
                  }}
                >
                  {opt.text}
                </button>
              ))}
            </div>
            {mcqFeedback === 'correct' && <p className="dbg-feedback dbg-feedback--ok">Correct! Well spotted.</p>}
            {mcqFeedback === 'wrong' && (
              <p className="dbg-feedback dbg-feedback--bad">Not quite. Read the error above — a hint was revealed below.</p>
            )}
            <div className="dbg-actions">
              <button type="button" className="btn btn--primary" onClick={submitMcq} disabled={!selected}>
                Submit answer
              </button>
              {hintsShown < challenge.hints.length && (
                <button type="button" className="btn btn--ghost" onClick={revealHint}>
                  Show hint ({hintsShown}/{challenge.hints.length})
                </button>
              )}
            </div>
            {hintsShown > 0 && (
              <div className="dbg-hints">
                {challenge.hints.slice(0, hintsShown).map((hint, i) => (
                  <div key={i} className="dbg-hint">
                    <span className="dbg-hint-tag">Hint {i + 1}</span>
                    <p className="dbg-hint-text">{hint}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="dbg-fix">
          <div className="dbg-fix-toolbar">
            <span className="muted">Edit the code to fix the program, then Check it against hidden tests.</span>
            <div className="dbg-fix-buttons">
              <button type="button" className="btn btn--ghost btn--sm" onClick={handleRun} disabled={running || checking}>
                {running ? 'Running…' : '▶ Run'}
              </button>
              <button type="button" className="btn btn--primary btn--sm" onClick={handleCheck} disabled={running || checking}>
                {checking ? 'Checking…' : '✓ Check fix'}
              </button>
            </div>
          </div>
          <CodeEditor value={code} onChange={setCode} minRows={12} jumpLine={jumpLine} key={challenge.id} />

          <div className="dbg-fix-output">
            {runResult && !checkResult && (
              <OutputPanel result={runResult} running={running} onClear={() => setRunResult(null)} />
            )}
            {!checkResult && !runResult && <p className="muted">Run or Check the program to see results here.</p>}

            {checkResult && (
              <div className="dbg-check">
                <div className={`dbg-check-head dbg-check-head--${checkResult.status}`}>
                  <span className="dbg-check-title">
                    {checkResult.status === TEST_STATUS.PASS &&
                      'All tests pass — program fixed!'}
                    {checkResult.status === TEST_STATUS.PARTIAL && 'Some tests pass'}
                    {checkResult.status === TEST_STATUS.FAIL && 'Tests fail'}
                    {checkResult.status === TEST_STATUS.ERROR && 'The program raised an error'}
                    {checkResult.status === TEST_STATUS.TIMEOUT && 'The program timed out'}
                    {checkResult.status === TEST_STATUS.NOT_AVAILABLE && 'Python service is not running'}
                    {checkResult.status === TEST_STATUS.OUTPUT_LIMIT && 'Output limit exceeded'}
                  </span>
                  <span className="dbg-check-meta mono">
                    {checkResult.testsPassed}/{checkResult.testsTotal} passed
                  </span>
                </div>

                {(checkResult.results || []).map((res, i) => (
                  <div key={i} className={`dbg-test dbg-test--${res.passed ? 'pass' : 'fail'}`}>
                    <span className="dbg-test-icon">{res.passed ? '✓' : '✕'}</span>
                    <div className="dbg-test-detail">
                      <div className="dbg-test-inputs mono">
                        {Array.isArray(res.inputs) && res.inputs.length ? `inputs: ${res.inputs.join(' | ')}` : 'no input'}
                      </div>
                      {res.error && <div className="dbg-test-err mono">{res.error}</div>}
                      {res.actual !== null && res.actual !== undefined && !res.passed && (
                        <div className="dbg-test-diff">
                          <span className="muted">expected</span> <span className="mono">{res.expected}</span>
                          <span className="muted">actual</span>{' '}
                          <span className="mono">{String(res.actual).replace(/\n/g, '\\n')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {checkResult.status === TEST_STATUS.NOT_AVAILABLE && (
                  <p className="muted dbg-note">
                    Start the local Python service (python_service\start_python_service.bat) and Check again.
                  </p>
                )}

                {checkResult.execution && checkResult.execution.stderr && (
                  <ErrorPanel
                    stderr={checkResult.execution.stderr}
                    code={code}
                    compact
                    onJumpToLine={jumpToLine}
                    onReviewLesson={onReviewLesson}
                  />
                )}

                {checkResult.status !== TEST_STATUS.PASS && hintsShown < challenge.hints.length && (
                  <div className="dbg-actions">
                    <button type="button" className="btn btn--ghost" onClick={revealHint}>
                      Next hint
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {hintsShown > 0 && (
            <div className="dbg-hints">
              {challenge.hints.slice(0, hintsShown).map((hint, i) => (
                <div key={i} className="dbg-hint">
                  <span className="dbg-hint-tag">Hint {i + 1}</span>
                  <p className="dbg-hint-text">{hint}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}