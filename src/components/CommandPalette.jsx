import { useEffect, useMemo, useRef, useState } from 'react'

// Lightweight command palette (§22).
//
// Opens on Ctrl+P. Searches the commands it is given plus the project files, so
// one key reaches both "Run Project" and "main.py". Navigation is keyboard-first:
// Up/Down to move, Enter to run, Escape to close.

function score(haystack, needle) {
  const text = String(haystack || '').toLowerCase()
  if (!needle) return 1
  const at = text.indexOf(needle)
  if (at === 0) return 1000
  if (at > 0) return 700 - at
  // Subsequence fallback so "rpj" still finds "Run Project".
  let pos = 0
  for (const ch of needle) {
    pos = text.indexOf(ch, pos)
    if (pos === -1) return 0
    pos += 1
  }
  return 300
}

export default function CommandPalette({ open, commands = [], files = {}, onOpenFile, onClose }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setIndex(0)
    // Focus after paint so the input exists.
    const timer = setTimeout(() => inputRef.current?.focus(), 0)
    return () => clearTimeout(timer)
  }, [open])

  const filePaths = useMemo(() => Object.keys(files).sort((a, b) => a.localeCompare(b)), [files])

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase()

    const commandItems = commands
      .map((command) => ({ kind: 'command', key: command.id, label: command.label, hint: command.hint, run: command.run }))
      .map((item) => ({ ...item, score: score(item.label, needle) }))
      .filter((item) => item.score > 0)

    const fileItems = filePaths
      .map((path) => ({ kind: 'file', key: `file:${path}`, label: path, hint: null, path }))
      .map((item) => ({ ...item, score: score(item.label.split('/').pop(), needle) * 0.9 + score(item.label, needle) * 0.1 }))
      .filter((item) => item.score > 0)

    return [...commandItems, ...fileItems]
      .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
      .slice(0, 60)
  }, [commands, filePaths, query])

  // Keep the highlight in range as the query narrows the list.
  useEffect(() => {
    if (index >= items.length) setIndex(0)
  }, [items.length, index])

  useEffect(() => {
    if (!listRef.current) return
    const active = listRef.current.querySelector('.ws-cmd-item--active')
    active?.scrollIntoView({ block: 'nearest' })
  }, [index])

  if (!open) return null

  function choose(item) {
    if (!item) return
    onClose?.()
    if (item.kind === 'file') onOpenFile?.(item.path)
    else item.run?.()
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose?.()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((i) => (items.length ? (i + 1) % items.length : 0))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0))
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      choose(items[index])
    }
  }

  return (
    <div className="modal-backdrop ws-cmd-backdrop" onClick={onClose}>
      <div className="ws-cmd" role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="ws-cmd-input"
          type="text"
          value={query}
          placeholder="Type a command or a file name"
          aria-label="Command or file name"
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={onKeyDown}
        />
        <div className="ws-cmd-list" ref={listRef} role="listbox">
          {items.length === 0 && <p className="muted ws-cmd-empty">Nothing matches.</p>}
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              role="option"
              aria-selected={i === index}
              className={`ws-cmd-item${i === index ? ' ws-cmd-item--active' : ''}`}
              onMouseEnter={() => setIndex(i)}
              onClick={() => choose(item)}
            >
              <span className="ws-cmd-kind">{item.kind === 'file' ? 'FILE' : 'CMD'}</span>
              <span className="ws-cmd-label">{item.label}</span>
              {item.hint && <span className="ws-cmd-hint">{item.hint}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
