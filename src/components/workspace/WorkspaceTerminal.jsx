// ============================================================
// Workspace terminal.
//
// Shows live output from the streaming run session and is where the learner
// interacts with a running program:
//
//   * stdout and stderr stream in while the program runs
//   * Stop terminates a runaway program
//   * when the program calls input(), an input box appears and answers are
//     queued straight through to the process
//   * files the program created are reported read-only
//
// It never fabricates output. If the execution service is not running, it says
// so and shows the exact command to start it.
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react'
import { SESSION_STATE, stateLabel, detectInputPrompt } from '../../services/pythonSessions'

const STATE_TONE = {
  [SESSION_STATE.RUNNING]: 'run',
  [SESSION_STATE.STOPPING]: 'stop',
  [SESSION_STATE.STOPPED]: 'stop',
  [SESSION_STATE.COMPLETED]: 'ok',
  [SESSION_STATE.FAILED]: 'err',
  [SESSION_STATE.TIMEOUT]: 'warn',
  [SESSION_STATE.OUTPUT_LIMIT]: 'warn',
  [SESSION_STATE.NOT_AVAILABLE]: 'err',
  [SESSION_STATE.ERROR]: 'err',
  [SESSION_STATE.IDLE]: 'idle',
}

/** Colourise Python tracebacks line by line, without pretending to parse them. */
function renderStderr(text) {
  const lines = String(text || '').split('\n')
  return lines.map((line, i) => {
    let tone = ''
    if (/^\s*File "/.test(line)) tone = 'ws-term-frame'
    else if (/^\s*[~^]+\s*$/.test(line)) tone = 'ws-term-caret'
    else if (/^Traceback \(most recent call last\)/.test(line)) tone = 'ws-term-trace'
    else if (/^[A-Za-z_][\w.]*(Error|Exception|Exit|Interrupt)\b/.test(line) || /\bKeyboardInterrupt\b/.test(line)) {
      tone = 'ws-term-kind'
    }
    return (
      <span key={i} className={tone}>
        {line}
        {i < lines.length - 1 ? '\n' : ''}
      </span>
    )
  })
}

/**
 * @param {object} props
 * @param {object} props.session        snapshot from createRunSession
 * @param {(text: string) => void} props.onSendInput
 * @param {() => void} props.onStop
 * @param {() => void} props.onRestart
 * @param {() => void} props.onRun
 * @param {number} [props.timeoutMs]
 * @param {number} [props.fontSize]
 * @param {(size: number) => void} [props.onFontSizeChange] persists the size
 */
export default function WorkspaceTerminal({
  session,
  onSendInput,
  onStop,
  onRestart,
  onRun,
  onOpenSettings,
  onDebugHelp,
  timeoutMs,
  fontSize = 13,
  onFontSizeChange,
}) {
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState([])
  const [autoScroll, setAutoScroll] = useState(true)
  const [fontStep, setFontStep] = useState(fontSize)
  // Changing the size from Settings while the workspace is open should show up
  // straight away rather than only after a reload.
  useEffect(() => {
    setFontStep(fontSize)
  }, [fontSize])
  const [hint, setHint] = useState('')
  // Clear does not destroy the session's output (the program may still be
  // running), so the amount already on screen is remembered and hidden behind
  // a divider. Nothing is lost.
  const [hidden, setHidden] = useState(null)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const lastLength = useRef(0)

  const state = session?.state || SESSION_STATE.IDLE
  const live = state === SESSION_STATE.RUNNING || state === SESSION_STATE.STOPPING
  const stdout = session?.stdout || ''
  const stderr = session?.stderr || ''

  // The prompt heuristic needs the output to have settled, so re-evaluate on a
  // short timer while a program is live rather than only on new output.
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!live) return undefined
    const timer = setInterval(() => setTick((n) => n + 1), 200)
    return () => clearInterval(timer)
  }, [live])

  const prompt = useMemo(() => {
    if (!live) return null
    return detectInputPrompt({
      state,
      stdout,
      stderr,
      elapsedMs: session?.elapsedMs || 0,
    })
    // `tick` intentionally drives re-evaluation so a settled prompt appears even
    // when no new output arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, state, stdout, stderr, session?.elapsedMs, tick])

  // Follow the tail as output arrives, but do not fight the user if they scroll up.
  useEffect(() => {
    const el = scrollRef.current
    if (!el || !autoScroll) return
    if (el.scrollHeight - el.scrollTop - el.clientHeight > 80) return
    el.scrollTop = el.scrollHeight
  }, [stdout, stderr, sent.length, autoScroll])

  // A new run starts a fresh transcript, so nothing should stay hidden.
  useEffect(() => {
    if (live) setHidden(null)
  }, [live])

  useEffect(() => {
    if (lastLength.current > stdout.length) lastLength.current = 0
    lastLength.current = stdout.length
  }, [stdout])

  useEffect(() => {
    if (prompt && live) inputRef.current?.focus()
  }, [prompt, live])

  const submit = (event) => {
    event.preventDefault()
    const value = draft
    if (!value.trim()) return
    setSent((prev) => [...prev, value])
    setDraft('')
    onSendInput(value)
  }

  // ------------------------------------------------------------- controls
  const visibleStdout = hidden ? stdout.slice(hidden.stdoutLen) : stdout
  const visibleStderr = hidden ? stderr.slice(hidden.stderrLen) : stderr
  const transcript = useMemo(() => {
    const parts = []
    if (visibleStdout) parts.push(visibleStdout)
    if (sent.length) parts.push(sent.map((line) => `> ${line}`).join('\n'))
    if (visibleStderr) parts.push(visibleStderr)
    return parts.join('\n')
  }, [visibleStdout, visibleStderr, sent])

  const flash = (message) => {
    setHint(message)
    setTimeout(() => setHint(''), 1800)
  }

  const doCopy = async () => {
    const text = transcript || stdout + stderr
    if (!text.trim()) {
      flash('Nothing to copy yet')
      return
    }
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
      else throw new Error('no clipboard')
      flash('Output copied')
    } catch {
      // Clipboard access can be blocked; select the text so Ctrl+C still works.
      const el = scrollRef.current
      if (el) {
        const range = document.createRange()
        range.selectNodeContents(el)
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
      }
      flash('Selected the output — press Ctrl+C to copy')
    }
  }

  const doSave = () => {
    const text = transcript || stdout + stderr
    if (!text.trim()) {
      flash('Nothing to save yet')
      return
    }
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${(session?.entryName || 'output').replace(/\.[^.]+$/, '')}-output.txt`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      flash('Output saved')
    } catch {
      flash('Could not save the output')
    }
  }

  const doClear = () => {
    if (!stdout && !stderr && !sent.length) return
    setHidden({ stdoutLen: stdout.length, stderrLen: stderr.length })
    setSent([])
  }

  // The stepper writes straight through to the stored setting, so the size
  // follows the learner to the next session instead of resetting on reload.
  const nudgeFont = (delta) => {
    const next = Math.min(22, Math.max(9, fontStep + delta))
    setFontStep(next)
    if (typeof onFontSizeChange === 'function') onFontSizeChange(next)
  }

  const resetFont = () => {
    setFontStep(13)
    if (typeof onFontSizeChange === 'function') onFontSizeChange(13)
    flash('Text size reset')
  }

  const tone = STATE_TONE[state] || 'idle'
  const elapsed = session?.executionMs || 0
  const limitSeconds = Math.round((timeoutMs || 0) / 1000)

  return (
    <section className="ws-term" aria-label="Program output">
      <header className="ws-term-head">
        <span className={`ws-pill ws-pill--${tone}`}>
          <span className="ws-pill-dot" aria-hidden="true" />
          {stateLabel(state)}
        </span>
        {elapsed > 0 && <span className="ws-term-meta mono">{(elapsed / 1000).toFixed(2)}s</span>}
        {session?.exitCode !== null && session?.exitCode !== undefined && (
          <span className="ws-term-meta mono">exit {session.exitCode}</span>
        )}
        {session?.outputTruncated && <span className="ws-term-meta ws-term-meta--warn">output limit reached</span>}
        <span className="ws-term-spacer" />
        {hint && <span className="ws-term-hint">{hint}</span>}

        {/* Long output gets unusable fast, so the view controls come before the
            run controls: clear, copy, save, auto-scroll and text size. */}
        <div className="ws-term-tools" role="group" aria-label="Output controls">
          <button type="button" className="btn btn--ghost btn--sm" onClick={doClear} title="Clear the output view">
            Clear
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={doCopy} title="Copy the output">
            Copy
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={doSave} title="Save the output to a text file">
            Save
          </button>
          <label className="ws-term-toggle" title="Follow new output automatically">
            <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} />
            <span>Auto-scroll</span>
          </label>
          <div className="ws-term-font" role="group" aria-label="Output text size">
            <button type="button" className="ws-icon-btn" onClick={() => nudgeFont(-1)} aria-label="Smaller text" title="Smaller text">
              A-
            </button>
            <button
              type="button"
              className="ws-term-font-value"
              onClick={resetFont}
              title="Reset text size"
            >
              {fontStep}
            </button>
            <button type="button" className="ws-icon-btn" onClick={() => nudgeFont(1)} aria-label="Larger text" title="Larger text">
              A+
            </button>
          </div>
        </div>

        {live ? (
          <button type="button" className="btn btn--danger btn--sm" onClick={onStop}>
            ■ Stop
          </button>
        ) : (
          <>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onRun} title={`Run (Ctrl+Enter) · limit ${limitSeconds}s`}>
              ▶ Run
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onRestart} title="Stop, clear output and re-check the connection">
              Reset
            </button>
          </>
        )}
        {onOpenSettings && (
          <button type="button" className="ws-icon-btn" onClick={onOpenSettings} title="Workspace settings" aria-label="Workspace settings">
            ⚙
          </button>
        )}
      </header>

      {/* §12: after a timeout or failure the learner needs somewhere to go, not
          just a red message. */}
      {!live && (state === SESSION_STATE.TIMEOUT || state === SESSION_STATE.FAILED) && onDebugHelp && (
        <div className="ws-term-help" role="status">
          <span className="muted">
            {state === SESSION_STATE.TIMEOUT ? 'Timed out.' : 'The program raised an error.'}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onDebugHelp}>
            Open debugging help
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={onRun}>
            Run again
          </button>
        </div>
      )}

      <div className="ws-term-body" ref={scrollRef} tabIndex={0} role="log" aria-live="polite" style={{ fontSize: `${fontStep}px` }}>
        {hidden && (
          <p className="ws-term-cleared">— output cleared {hidden.stdoutLen + hidden.stderrLen} characters —</p>
        )}
        {visibleStdout && <pre className="ws-term-pre mono">{visibleStdout}</pre>}
        {sent.length > 0 && (
          <pre className="ws-term-pre ws-term-input mono">
            {sent.map((line, i) => (
              <span key={i} className="ws-term-echo">
                {'> '}
                {line}
                {'\n'}
              </span>
            ))}
          </pre>
        )}
        {visibleStderr && <pre className="ws-term-pre ws-term-pre--err mono">{renderStderr(visibleStderr)}</pre>}
        {!visibleStdout && !visibleStderr && sent.length === 0 && !hidden && (
          <p className="ws-term-empty muted">
            Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> or the Run button to execute {session?.entryName || 'the entry file'}.
          </p>
        )}
      </div>

      {live && prompt !== null && (
        <form className="ws-term-prompt" onSubmit={submit}>
          <label className="ws-term-prompt-label" htmlFor="ws-stdin">
            Program is waiting for input
          </label>
          <div className="ws-term-prompt-row">
            <span className="ws-term-prompt-text mono" aria-hidden="true">
              {prompt}
            </span>
            <input
              id="ws-stdin"
              ref={inputRef}
              className="ws-input ws-input--sm"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your answer and press Enter"
              autoComplete="off"
              spellCheck="false"
            />
            <button type="submit" className="btn btn--primary btn--sm" disabled={!draft.trim()}>
              Send
            </button>
          </div>
        </form>
      )}
    </section>
  )
}