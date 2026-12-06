import { useState } from 'react'
import CodeBlock from './CodeBlock'
import CodeEditor from './CodeEditor'
import OutputPanel from './OutputPanel'
import { checkExercise, buildProgram } from '../services/exerciseChecker'
import { python } from '../services/pythonRunner'
import { useApp, PAGES } from '../context/AppContext'
import { stageWorkspaceHandoff } from '../services/workspaceHandoff'

const TYPE_LABELS = {
  multiple_choice: 'Multiple choice',
  predict: 'Predict the output',
  fill_in: 'Fill in the code',
  fix_bug: 'Fix the bug',
  write_code: 'Write code',
}

const SECURITY_NOTE = 'Python code runs locally on your computer. Only run code you understand or trust.'

/**
 * Renders any exercise type.
 * - multiple_choice / predict: pick the option (static answer check).
 * - code types: a workbench — question, highlighted editor (preloaded with
 *   starter code where sensible), optional input() panel, Run Python console,
 *   Submit, Reset and Hint. Checking runs real Python through the local
 *   service when it is connected, and falls back to a static check offline.
 *
 * Correct answers earn XP exactly once (handled by the progress reducer).
 */
export default function ExerciseCard({ exercise, topicLabel }) {
  const { actions, navigate, state } = useApp()
  const isChoice = exercise.type === 'multiple_choice' || exercise.type === 'predict'
  const isCode = !isChoice

  const [answer, setAnswer] = useState(() => {
    if (exercise.type === 'fix_bug') return exercise.starter || ''
    return ''
  })
  const [status, setStatus] = useState('idle') // idle | checking | correct | wrong
  const [message, setMessage] = useState('')
  const [details, setDetails] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [runResult, setRunResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [stdin, setStdin] = useState('')
  const [inputOpen, setInputOpen] = useState(() => Boolean(exercise.inputs && exercise.inputs.length))

  const topic = topicLabel || exercise.topic || 'Exercise'
  const needsSelection = isChoice && !answer
  const initialCode = exercise.type === 'fix_bug' ? exercise.starter || '' : ''
  const codeChanged = isCode && exercise.type === 'fix_bug' && String(answer).replace(/\s+$/, '') !== String(initialCode).replace(/\s+$/, '')

  // 29: hand the exercise to the coding workspace. The workspace shows the same
  // exercise context and grades it with this same checker and progress action.
  function openInWorkspace() {
    stageWorkspaceHandoff({
      files: { 'main.py': exercise.starter || '' },
      entry: 'main.py',
      open: 'main.py',
      source: `Exercise: ${exercise.id}`,
      exercise: { ...exercise, file: 'main.py' },
    })
    navigate(PAGES.WORKSPACE)
  }

  async function handleSubmit() {
    if (status === 'checking' || running || needsSelection) return
    if (!isChoice && String(answer || '').trim() === '') {
      setStatus('wrong')
      setMessage('Write some code before checking.')
      setDetails(null)
      return
    }
    setStatus('checking')
    setMessage('')
    setDetails(null)
    const result = await checkExercise(exercise, answer, { stdin })
    actions.submitExercise({ ...exercise, topic }, result.correct)
    setStatus(result.correct ? 'correct' : 'wrong')
    setMessage(result.correct ? '' : result.message || 'Not quite. Review the lesson point and try again.')
    setDetails(result.passed ? null : result.details)
  }

  // --- Run Python ---------------------------------------------------------
  async function runCode() {
    if (running || status === 'checking') return
    if (String(answer || '').trim() === '') {
      setRunResult({
        ok: false,
        status: 'idle',
        stdout: '',
        stderr: 'Write some code before running.',
        exitCode: null,
        executionMs: 0,
      })
      return
    }
    setRunning(true)
    setRunResult(null)
    const result = await python.run(buildProgram(exercise, answer), { stdin })
    setRunResult(result)
    setRunning(false)
  }

  async function handleRetry() {
    await python.probe()
    if (python.available()) await runCode()
  }

  function clearConsole() {
    setRunResult(null)
  }

  function handleReset() {
    if (codeChanged || (answer && answer.trim() !== '')) {
      const proceed = window.confirm('Reset the code to the original? Your changes will be lost.')
      if (!proceed) return
    }
    setAnswer(initialCode)
    setStatus('idle')
    setMessage('')
    setDetails(null)
  }

  function onChangeCode(value) {
    setAnswer(value)
    setStatus('idle')
    setMessage('')
    setDetails(null)
    setRunResult(null)
  }

  const alreadyEarned = !!state.completedExercises[exercise.id]

  // ---------------------------------------------------------------------
  // Option-based (multiple choice / predict output)
  // ---------------------------------------------------------------------
  if (isChoice) {
    return (
      <article className={`exercise-card exercise-card--${status}`}>
        <header className="exercise-head">
          <div className="exercise-meta">
            <span className={`badge badge--${exercise.difficulty}`}>{exercise.difficulty}</span>
            <span className="badge badge--type">{TYPE_LABELS[exercise.type]}</span>
            {exercise.levelNumber && <span className="badge">Level {exercise.levelNumber}</span>}
            <span className="badge badge--xp">+{exercise.xp} XP</span>
          </div>
          {status === 'correct' && <span className="exercise-status exercise-status--ok">Correct</span>}
          {status === 'wrong' && <span className="exercise-status exercise-status--no">Try again</span>}
        </header>

        <h4 className="exercise-question">{exercise.question}</h4>

        {exercise.starter && <CodeBlock code={exercise.starter} />}

        <div className="choice-list" role="radiogroup" aria-label="Answer options">
          {exercise.options.map((option, i) => {
            const selected = answer === option.id
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`choice${selected ? ' choice--selected' : ''}`}
                onClick={() => {
                  if (status === 'correct' || status === 'checking') return
                  setAnswer(option.id)
                  setStatus('idle')
                  setMessage('')
                }}
              >
                <span className="choice-key">{String.fromCharCode(65 + i)}</span>
                <span className="choice-text">{option.text}</span>
              </button>
            )
          })}
        </div>

        <div className="exercise-actions">
          <button
            className="btn btn--primary"
            onClick={handleSubmit}
            disabled={status === 'checking' || status === 'correct' || needsSelection}
          >
            {status === 'correct' ? 'Done' : status === 'checking' ? 'Checking…' : 'Check answer'}
          </button>
          {exercise.hint && (
            <button className="btn btn--ghost" onClick={() => setShowHint((v) => !v)}>
              {showHint ? 'Hide hint' : 'Hint'}
            </button>
          )}
          {status === 'wrong' && exercise.expected && (
            <button className="btn btn--ghost" onClick={() => setShowSolution((v) => !v)}>
              {showSolution ? 'Hide solution' : 'Show solution'}
            </button>
          )}
        </div>

        {showHint && exercise.hint && (
          <div className="callout callout--hint">
            <div className="callout-title">Hint</div>
            <p className="callout-text">{exercise.hint}</p>
          </div>
        )}
        {status === 'wrong' && message && <div className="feedback feedback--wrong">{message}</div>}
        {showSolution && exercise.expected && (
          <div className="solution-box">
            <div className="solution-label">Solution</div>
            <CodeBlock code={exercise.expected} />
          </div>
        )}
        {status === 'correct' && exercise.explanation && (
          <div className="feedback feedback--ok">
            <div className="feedback-title">Explanation</div>
            <p>{exercise.explanation}</p>
            <p className="muted">+{exercise.xp} XP{alreadyEarned ? ' (already earned before)' : ' earned'}.</p>
          </div>
        )}
      </article>
    )
  }

  // ---------------------------------------------------------------------
  // Code workbench
  // ---------------------------------------------------------------------
  const showFullEditor = exercise.type === 'fix_bug' || exercise.type === 'write_code'

  return (
    <article className={`exercise-card exercise-card--${status}`}>
      <header className="exercise-head">
        <div className="exercise-meta">
          <span className={`badge badge--${exercise.difficulty}`}>{exercise.difficulty}</span>
          <span className="badge badge--type">{TYPE_LABELS[exercise.type]}</span>
          {exercise.levelNumber && <span className="badge">Level {exercise.levelNumber}</span>}
          <span className="badge badge--xp">+{exercise.xp} XP</span>
        </div>
        {status === 'correct' && <span className="exercise-status exercise-status--ok">Correct</span>}
        {status === 'wrong' && <span className="exercise-status exercise-status--no">Try again</span>}
      </header>

      <h4 className="exercise-question">{exercise.question}</h4>

      {exercise.type === 'fill_in' && exercise.starter && <CodeBlock code={exercise.starter} title="Starter code" />}

      {showFullEditor ? (
        <CodeEditor
          value={answer}
          onChange={onChangeCode}
          onRun={runCode}
          onClear={() => onChangeCode('')}
          onReset={handleReset}
          runState={running ? 'running' : 'idle'}
          placeholder={exercise.type === 'write_code' ? 'Write your Python program here…' : 'Fix the code here…'}
          minRows={6}
          disabled={status === 'checking'}
        />
      ) : (
        <CodeEditor
          value={answer}
          onChange={onChangeCode}
          onRun={runCode}
          placeholder="Type the missing code here…"
          minRows={3}
          disabled={status === 'checking'}
        />
      )}

      {showFullEditor && (
        <div className="input-panel">
          <button
            type="button"
            className="input-toggle"
            onClick={() => setInputOpen((v) => !v)}
            aria-expanded={inputOpen}
          >
            {inputOpen ? '▾' : '▸'} Program input (input()){exercise.inputs ? ' · recommended' : ''}
          </button>
          {inputOpen && (
            <>
              <textarea
                className="input-textarea mono"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={2}
                placeholder={exercise.inputs ? exercise.inputs.join('\n') : 'Type one line per input() answer…'}
              />
              <p className="muted input-hint">One line per input() call. Send this before running or submitting.</p>
            </>
          )}
        </div>
      )}

      <div className="exercise-actions">
        <button className="btn btn--primary btn--lg" onClick={runCode} disabled={running || status === 'checking'}>
          {running ? 'Running…' : '▶ Run Python'}
        </button>
        <button className="btn btn--secondary" onClick={handleSubmit} disabled={status === 'checking' || status === 'correct' || running}>
          {status === 'correct' ? 'Done' : status === 'checking' ? 'Checking…' : 'Submit answer'}
        </button>
        <button className="btn btn--ghost" onClick={handleReset} disabled={running || status === 'checking'}>
          Reset
        </button>
        {exercise.hint && (
          <button className="btn btn--ghost" onClick={() => setShowHint((v) => !v)}>
            {showHint ? 'Hide hint' : 'Hint'}
          </button>
        )}
        {status === 'wrong' && exercise.expected && (
          <button className="btn btn--ghost" onClick={() => setShowSolution((v) => !v)}>
            {showSolution ? 'Hide solution' : 'Show solution'}
          </button>
        )}
        {/* 29: the same exercise, worked on in the full coding workspace with the
            file explorer, terminal, Problems and Tests panels. Grading still runs
            through this same card and the same progress action. */}
        {isCode && (
          <button className="btn btn--ghost" onClick={openInWorkspace} title="Continue this exercise in the coding workspace">
            Practice in Workspace
          </button>
        )}
      </div>

      <OutputPanel
        result={runResult}
        running={running}
        onClear={clearConsole}
        onRetry={handleRetry}
        onOpenSettings={() => navigate(PAGES.SETTINGS)}
      />

      <p className="muted security-note">{SECURITY_NOTE}</p>

      {showHint && exercise.hint && (
        <div className="callout callout--hint">
          <div className="callout-title">Hint</div>
          <p className="callout-text">{exercise.hint}</p>
        </div>
      )}

      {status === 'wrong' && message && <div className="feedback feedback--wrong">{message}</div>}
      {status === 'wrong' && details && (
        <details className="console-details">
          <summary>Original Python output</summary>
          <pre className="console-pre">{details}</pre>
        </details>
      )}

      {showSolution && exercise.expected && (
        <div className="solution-box">
          <div className="solution-label">Solution</div>
          <CodeBlock code={exercise.expected} />
        </div>
      )}

      {status === 'correct' && (
        <div className="feedback feedback--ok">
          <div className="feedback-title">
            Correct{runResult ? ' — your program matched the expected output' : ''}
            <span className="feedback-xp">+{exercise.xp} XP{alreadyEarned ? ' (already earned before)' : ' earned'}</span>
          </div>
          {exercise.explanation && <p>{exercise.explanation}</p>}
        </div>
      )}
    </article>
  )
}
