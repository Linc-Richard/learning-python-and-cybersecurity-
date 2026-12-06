import { useMemo, useRef, useCallback, useState, useEffect } from 'react'

// ---------------------------------------------------------------------------
// Lightweight Python editor.
//
// A textarea overlaid on top of a syntax-highlighted <pre>. Typing happens in
// the real textarea (caret, selection and paste all work natively); the
// overlay stays perfectly aligned underneath because it is built from the
// same character stream via React text nodes (no HTML entity drift).
//
// Features: line numbers, Python syntax highlighting, Tab = 4 spaces, smart
// indent after ':', bracket-match highlight, Ctrl+Enter to run, Ctrl+Space
// basic completion, and optional Clear / Reset toolbar buttons.
// ---------------------------------------------------------------------------

const KEYWORDS = new Set(
  'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield True False None'.split(
    ' ',
  ),
)
const BUILTINS = new Set(
  'abs all any bool dict dir enumerate float format input int isinstance len list map max min open print range repr round set sorted str sum tuple type zip'.split(
    ' ',
  ),
)

const COMPLETIONS = [
  'print()',
  'input()',
  'int()',
  'float()',
  'str()',
  'len()',
  'range()',
  'if :',
  'elif :',
  'else:',
  'for in range():',
  'while :',
  'def ():',
  'return',
  'import',
  'from import',
  'class :',
  'try:',
  'except :',
  'True',
  'False',
  'None',
  'and',
  'or',
  'not',
]

const OPENERS = { '(': ')', '[': ']', '{': '}' }
const CLOSERS = { ')': '(', ']': '[', '}': '{' }

const TOKEN_RE =
  /([ \t\r\n]+)|(#.*)|("""[\s\S]*?"""|'''[\s\S]*?''')|(f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|([+\-*/%=<>!&|^~:,\[\](){}.@;]+)/g

function tokenize(code) {
  const tokens = []
  TOKEN_RE.lastIndex = 0
  let index = 0
  const len = code.length
  while (index < len) {
    TOKEN_RE.lastIndex = index
    const match = TOKEN_RE.exec(code)
    if (!match || match.index !== index) {
      // Unmatched character (e.g. a lone backslash). Consume one char so we
      // can never get stuck.
      tokens.push({ start: index, end: index + 1, text: code[index], cls: null })
      index += 1
      continue
    }
    let cls = null
    if (match[2]) cls = 'tok-comment'
    else if (match[3]) cls = 'tok-string'
    else if (match[4]) cls = 'tok-string'
    else if (match[5]) cls = 'tok-number'
    else if (match[6]) {
      if (KEYWORDS.has(match[6])) cls = 'tok-keyword'
      else if (BUILTINS.has(match[6])) cls = 'tok-builtin'
    } else if (match[7]) cls = 'tok-operator'
    tokens.push({ start: match.index, end: match.index + match[0].length, text: match[0], cls })
    index = match.index + match[0].length
  }
  return tokens
}

function findMatchingBracket(code, pos) {
  const activeIdx = code[pos - 1] && code[pos - 1] in OPENERS ? pos - 1 : pos
  const ch = code[activeIdx]
  if (!ch) return null
  if (ch in OPENERS) {
    let depth = 1
    for (let i = activeIdx + 1; i < code.length; i++) {
      const c = code[i]
      if (c === ch) depth += 1
      else if (c === OPENERS[ch]) {
        depth -= 1
        if (depth === 0) return { open: activeIdx, close: i }
      }
    }
  } else if (ch in CLOSERS) {
    const open = CLOSERS[ch]
    let depth = 1
    for (let i = activeIdx - 1; i >= 0; i--) {
      const c = code[i]
      if (c === ch) depth += 1
      else if (c === open) {
        depth -= 1
        if (depth === 0) return { open: i, close: activeIdx }
      }
    }
  }
  return null
}


// The caret index, as a 0-based line number.
function caretLineOf(code, caret) {
  let line = 0
  const end = Math.min(caret, code.length)
  for (let i = 0; i < end; i++) if (code.charCodeAt(i) === 10) line += 1
  return line
}

/**
 * Tokens are laid out one `<div>` per source line rather than one continuous
 * run of spans, so the caret's line can be shaded and the highlight stays in
 * step with the gutter. Empty lines carry a zero-width space; without it the
 * block would collapse to zero height and every line under it would drift
 * against the textarea.
 */
function renderHighlighted(code, match, caretLine) {
  const tokens = tokenize(code)
  const lines = [[]]

  for (const token of tokens) {
    const parts = token.text.split('\n')
    for (let p = 0; p < parts.length; p++) {
      if (p > 0) lines.push([])
      if (parts[p]) lines[lines.length - 1].push({ ...token, text: parts[p], start: token.start, end: token.end })
    }
  }

  return lines.map((lineTokens, lineIndex) => {
    const current = lineIndex === caretLine
    const body =
      lineTokens.length === 0
        ? '\u200b'
        : lineTokens.map((t, i) => {
            if (!t.cls) return t.text
            const isMatch =
              match && ((t.start <= match.open && match.open < t.end) || (t.start <= match.close && match.close < t.end))
            return (
              <span key={i} className={isMatch ? `${t.cls} tok-match` : t.cls}>
                {t.text}
              </span>
            )
          })
    return (
      <div key={lineIndex} className={current ? 'code-line code-line--current' : 'code-line'}>
        {body}
      </div>
    )
  })
}

/**
 * @param {object} props
 * @param {string} props.value
 * @param {(v: string) => void} props.onChange
 * @param {string} [props.placeholder]
 * @param {number} [props.minRows]
 * @param {boolean} [props.disabled]
 * @param {() => void} [props.onRun]  triggered by Ctrl+Enter
 * @param {() => void} [props.onClear] shows a Clear button in the toolbar
 * @param {() => void} [props.onReset] shows a Reset button in the toolbar
 * @param {('idle'|'running')} [props.runState]
 * @param {number} [props.jumpLine] scroll to and select this 1-based line
 * @param {number} [props.maxHeight=420] tallest the frame may grow to, in px.
 *        Pass a large number (or the string '100%') for a full-height editor
 *        pane. The default preserves the original behaviour everywhere else.
 * @param {boolean} [props.autoFocus] focus the textarea on mount
 * @param {string} [props.label] accessible name for the textarea
 * @param {number} [props.fontSize=13.5] editor font size in px
 * @param {string} [props.indentUnit='    '] what Tab inserts (spaces or a tab)
 * @param {boolean} [props.showLineNumbers=true] show the line-number gutter
 * @param {boolean} [props.wrap=false] soft-wrap long lines
 * @param {(cursor:number, selectionEnd:number)=>void} [props.onCaretChange]
 *        reports the caret so a status bar can show Ln/Col
 */
export default function CodeEditor({
  value = '',
  onChange,
  placeholder,
  minRows = 4,
  disabled,
  onRun,
  onClear,
  onReset,
  runState = 'idle',
  jumpLine,
  maxHeight = 420,
  autoFocus = false,
  label,
  fontSize = 13.5,
  indentUnit = '    ',
  showLineNumbers = true,
  wrap = false,
  onCaretChange,
}) {
  const textareaRef = useRef(null)
  const overlayRef = useRef(null)
  const gutterRef = useRef(null)
  const valueRef = useRef(value)
  valueRef.current = value

  const [caret, setCaret] = useState(0)
  const [comp, setComp] = useState(null) // { prefix, items, index }

  const lineCount = value.split('\n').length
  const rows = Math.max(minRows, lineCount)
  // Grow with the content up to `maxHeight`. A full-height editor pane passes a
  // large maxHeight (or '100%'), so a long file can scroll in the whole pane
  // instead of being clipped at 420px.
  const editorFontSize = Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 13.5
  // The CSS baseline is 13.5px / 22px. Scale both together so caret maths and
  // scrolling stay correct at any font size.
  const lineHeightPx = Math.round((editorFontSize * 22) / 13.5)
  const textStyle = {
    fontSize: `${editorFontSize}px`,
    lineHeight: `${lineHeightPx}px`,
    // Match CSS `tab-size` to the configured indent so Tab stops line up in
    // both the highlight overlay and the real textarea.
    ...(indentUnit === '\t' ? { tabSize: 1 } : { tabSize: Math.max(1, indentUnit.length) }),
  }
  // Applied identically to the overlay and the textarea: if these ever diverge
  // the syntax highlight stops lining up with the characters.
  const wrapStyle = wrap
    ? { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }
    : { whiteSpace: 'pre', overflowWrap: 'normal' }
  const naturalHeight = rows * lineHeightPx + 10
  const frameHeight =
    maxHeight === '100%' ? '100%' : Math.min(naturalHeight, Number(maxHeight) || 420)

  // Keep the cursor index fresh for bracket matching.
const captureCaret = useCallback((el) => {
      try {
        const start = el.selectionStart ?? 0
        const end = el.selectionEnd ?? start
        setCaret(start)
        if (onCaretChange) onCaretChange(start, end)
      } catch {
        /* ignore */
      }
    }, [onCaretChange])

  const match = useMemo(() => findMatchingBracket(value, caret), [value, caret])
  const caretLine = useMemo(() => caretLineOf(value, caret), [value, caret])
  const highlighted = useMemo(() => renderHighlighted(value, match, caretLine), [value, match, caretLine])

  const lineNumbers = useMemo(() => {
    const out = []
    for (let i = 1; i <= lineCount; i++) out.push(i)
    return out
  }, [lineCount])

  const syncScroll = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    if (overlayRef.current) {
      overlayRef.current.scrollTop = el.scrollTop
      overlayRef.current.scrollLeft = el.scrollLeft
    }
    if (gutterRef.current) gutterRef.current.scrollTop = el.scrollTop
  }, [])

  const insertAt = useCallback(
    (replacement, adjust) => {
      const el = textareaRef.current
      if (!el) return
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = value.slice(0, start) + replacement + value.slice(end)
      onChange(next)
      requestAnimationFrame(() => {
        const pos = adjust ? start + replacement.length : start + replacement.length
        el.setSelectionRange(pos, pos)
        el.focus()
        captureCaret(el)
      })
    },
    [value, onChange, captureCaret],
  )

  const currentWord = useCallback(
    (el) => {
      const pos = el.selectionStart
      const before = value.slice(0, pos)
      const m = before.match(/[\w]+$/)
      const prefix = m ? m[0].toLowerCase() : ''
      const start = m ? pos - m[0].length : pos
      return { prefix, start }
    },
    [value],
  )

  const openCompletion = useCallback(
    (e) => {
      const el = textareaRef.current
      if (!el) return
      const { prefix, start } = currentWord(el)
      const items = COMPLETIONS.filter((c) => c.toLowerCase().startsWith(prefix)).slice(0, 8)
      if (items.length === 0) return
      setComp({ prefix, start, items, index: 0 })
      e.preventDefault()
    },
    [currentWord],
  )

  const acceptCompletion = useCallback(
    (overrideIndex) => {
      if (!comp) return
      const index = overrideIndex === undefined ? comp.index : overrideIndex
      const el = textareaRef.current
      const next = value.slice(0, comp.start) + comp.items[index] + value.slice(comp.start + comp.prefix.length)
      onChange(next)
      const caretPos = comp.start + comp.items[index].length
      requestAnimationFrame(() => {
        el.setSelectionRange(caretPos, caretPos)
        captureCaret(el)
      })
      setComp(null)
    },
    [comp, value, onChange, captureCaret],
  )

  useEffect(() => {
    if (!comp) return
    const close = (e) => {
      if (e.key === 'Escape') setComp(null)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [comp])

  // Jump to an editor line (traceback navigation). Scrolls the caret to the
  // start of that line and focuses the editor so the learner can fix it.
  useEffect(() => {
    if (!jumpLine || !Number.isFinite(jumpLine)) return
    const el = textareaRef.current
    if (!el) return
    const lines = String(valueRef.current || '').split('\n')
    const lineIndex = Math.max(0, Math.min(jumpLine - 1, lines.length - 1))
    let offset = 0
    for (let i = 0; i < lineIndex; i++) offset += lines[i].length + 1
    const lineHeight = lineHeightPx
    el.focus()
    try {
      el.setSelectionRange(offset, offset)
    } catch {
      /* ignore */
    }
    setCaret(offset)
    if (onCaretChange) onCaretChange(offset, offset)
    el.scrollTop = Math.max(0, lineIndex * lineHeight - el.clientHeight / 2)
    syncScroll()
    if (overlayRef.current) overlayRef.current.scrollTop = el.scrollTop
    if (gutterRef.current) gutterRef.current.scrollTop = el.scrollTop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpLine])

  const handleKeyDown = (e) => {
    const el = textareaRef.current
    if (!el) return

    // Ctrl+Enter → Run.
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      if (onRun) onRun()
      return
    }

    // Completion navigation.
    if (comp) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setComp((c) => ({ ...c, index: (c.index + 1) % c.items.length }))
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setComp((c) => ({ ...c, index: (c.index - 1 + c.items.length) % c.items.length }))
        return
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        acceptCompletion()
        return
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      insertAt(indentUnit, false)
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      const start = el.selectionStart
      const before = value.slice(0, start)
      const line = before.split('\n').pop() ?? ''
      let indent = (line.match(/^[ \t]*/) || [''])[0]
      if (indent.includes('\t')) indent = indent.replace(/\t/g, '    ')
      const stripped = line.trimEnd()
      const continuation = /[:(\[{]\s*$/.test(stripped)
      const tail = continuation ? '\n' + indent + '    ' : '\n' + indent
      insertAt(tail, true)
      return
    }

    if ((e.ctrlKey || e.metaKey) && e.key === ' ') {
      openCompletion(e)
      return
    }

    // Auto-close brackets & quotes by mirroring the previous insert.
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
      const formControl = e.target.closest('button, input, select')
      if (!formControl && !e.shiftKey) {
        const close = OPENERS[e.key]
        if (close) {
          e.preventDefault()
          const start = el.selectionStart
          const next = value.slice(0, start) + e.key + close + value.slice(el.selectionEnd)
          onChange(next)
          requestAnimationFrame(() => {
            el.setSelectionRange(start + 1, start + 1)
            captureCaret(el)
          })
          return
        }
      }
    }
  }

  const handleBlur = () => setComp(null)

  const completionStyle = useMemo(() => {
    if (!comp) return null
    const rect = textareaRef.current
    if (!rect) return null
    const charW = 8
    const lineH = lineHeightPx
    const pos = comp.start
    const upTo = value.slice(0, pos)
    const lines = upTo.split('\n')
    const col = lines[lines.length - 1].length
    return { left: col * charW, top: (lines.length - 1) * lineH + lineH }
  }, [comp, value])

  return (
    <div className="code-shell">
      {(onClear || onReset || onRun) && (
        <div className="code-toolbar">
          <span className="code-toolbar-hint">
            {runState === 'running' ? 'Running…' : 'Ctrl+Enter to run'}
          </span>
          <div className="code-toolbar-actions">
            {onRun && (
              <button type="button" className="btn btn--primary btn--sm" onClick={onRun} disabled={disabled || runState === 'running'}>
                ▶ Run Python
              </button>
            )}
            {onClear && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
                Clear
              </button>
            )}
            {onReset && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
                Reset
              </button>
            )}
          </div>
        </div>
      )}
      <div
        className="code-editor-frame"
        style={{
          height: frameHeight,
          // The gutter is the first grid column; drop it when line numbers are
          // off so the editor keeps the full width instead of reserving a hole.
          gridTemplateColumns: showLineNumbers ? 'auto 1fr' : '1fr',
        }}
      >
        {showLineNumbers && (
          <div className="code-gutter" ref={gutterRef} aria-hidden="true">
            {lineNumbers.map((n) => (
              <span key={n} style={textStyle}>{n}</span>
            ))}
          </div>
        )}
        <pre className="code-highlight" ref={overlayRef} aria-hidden="true" style={{ ...textStyle, ...wrapStyle }}>
          {highlighted.length === 0 ? (
            <>
              {value}
              {value === '' ? '\u00A0' : null}
            </>
          ) : (
            highlighted
          )}
        </pre>
        <textarea
          ref={textareaRef}
          className="code-textarea"
          wrap={wrap ? 'soft' : 'off'}
          style={{ ...textStyle, ...wrapStyle }}
          value={value}
          onChange={(e) => {
            captureCaret(e.target)
            onChange(e.target.value)
          }}
          onClick={captureCaret}
          onKeyUp={captureCaret}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          onBlur={handleBlur}
          onSelect={captureCaret}
          placeholder={placeholder}
          spellCheck="false"
          autoCapitalize="off"
          autoCorrect="off"
          disabled={disabled}
          autoFocus={autoFocus}
          aria-label={label}
        />
        {comp && (
          <div className="code-complete" style={completionStyle} role="listbox">
            {comp.items.map((item, i) => (
              <button
                key={item}
                type="button"
                role="option"
                aria-selected={i === comp.index}
                className={`code-complete-item${i === comp.index ? ' code-complete-item--active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  acceptCompletion(i)
                }}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export { tokenize, findMatchingBracket }
