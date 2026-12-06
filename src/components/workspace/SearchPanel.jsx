import { useEffect, useMemo, useRef, useState } from 'react'

// Workspace search: find text in the current file or across every project
// file. Results are computed locally against the in-memory files map, so search
// stays instant and works with no network (§33).
//
// Highlighting is done by splitting the matched line into plain strings and
// <mark> elements - never by injecting HTML, so a search for "<script>" cannot
// become markup.

const MAX_RESULTS = 300
const MAX_LINE_SCAN = 2000

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Split one line into plain text and <mark> segments for every match. */
function highlight(line, needle, matchCase) {
  if (!needle) return [line]
  const flags = matchCase ? 'g' : 'gi'
  const re = new RegExp(escapeRegExp(needle), flags)
  const out = []
  let last = 0
  let found = re.exec(line)
  while (found && out.length < 200) {
    if (found.index > last) out.push(line.slice(last, found.index))
    out.push(
      <mark key={`${found.index}-${found[0].length}`} className="ws-hit">
        {found[0]}
      </mark>,
    )
    last = found.index + found[0].length
    if (found[0].length === 0) re.lastIndex += 1
    found = re.exec(line)
  }
  if (last < line.length) out.push(line.slice(last))
  return out.length ? out : [line]
}

function snippet(line, index, needle) {
  const trimmed = line.length > 160 ? line.slice(0, 160) : line
  if (!needle) return trimmed
  const at = trimmed.toLowerCase().indexOf(needle.toLowerCase())
  if (at <= 24 || trimmed.length <= 160) return trimmed
  return `…${trimmed.slice(Math.max(0, at - 24), at + 120)}…`
}

export default function SearchPanel({ files = {}, activePath = '', onOpen, onJump, onReplaceFiles }) {
  const [query, setQuery] = useState('')
  const [replaceWith, setReplaceWith] = useState('')
  const [scope, setScope] = useState('project') // 'project' | 'file'
  const [matchCase, setMatchCase] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)
  const [useRegex, setUseRegex] = useState(false)
  const [replaceMode, setReplaceMode] = useState(false)
  const [cursor, setCursor] = useState(0)
  const [message, setMessage] = useState('')
  const inputRef = useRef(null)

  const paths = useMemo(() => Object.keys(files).sort((a, b) => a.localeCompare(b)), [files])

  // "Search current file" must mean the file in the editor, not whichever file
  // happens to sort first. If the learner picks a different file from the list
  // their choice sticks until the editor moves somewhere else.
  const [pickedPath, setPickedPath] = useState('')
  useEffect(() => {
    setPickedPath('')
  }, [activePath])
  const scopePath = pickedPath || (paths.includes(activePath) ? activePath : paths[0] || '')

  // The workspace dispatches this so Ctrl+Shift+F can focus the box.
useEffect(() => {
      function onFocus() {
        inputRef.current?.focus()
        inputRef.current?.select()
      }
      // Ctrl+F narrows to the file in the editor; Ctrl+Shift+F searches the
      // whole project. Same box, different starting scope.
      function onFileFocus() {
        setScope('file')
        onFocus()
      }
      window.addEventListener('pythonnexus:focus-project-search', onFocus)
      window.addEventListener('pythonnexus:focus-file-search', onFileFocus)
      return () => {
        window.removeEventListener('pythonnexus:focus-project-search', onFocus)
        window.removeEventListener('pythonnexus:focus-file-search', onFileFocus)
      }
    }, [])

  const needle = query.trim()

  // A bad regex must not throw out of a keystroke, so fall back to plain text.
  const searcher = useMemo(() => {
    if (!needle) return null
    try {
      const pattern = useRegex ? needle : escapeRegExp(needle)
      const body = wholeWord ? `\\b(?:${pattern})\\b` : pattern
      return new RegExp(body, matchCase ? 'g' : 'gi')
    } catch {
      return null
    }
  }, [needle, useRegex, matchCase, wholeWord])

  const invalidPattern = useRegex && needle !== '' && searcher === null

  const results = useMemo(() => {
    if (!searcher || invalidPattern) return []
    const targets = scope === 'file' && files[scopePath] !== undefined ? [scopePath] : paths
    const out = []
    for (const path of targets) {
      const lines = String(files[path] ?? '').split('\n')
      const limit = Math.min(lines.length, MAX_LINE_SCAN)
      for (let i = 0; i < limit; i += 1) {
        searcher.lastIndex = 0
        if (!searcher.test(lines[i])) continue
        searcher.lastIndex = 0
        out.push({ path, line: i + 1, text: lines[i], column: Math.max(0, lines[i].toLowerCase().indexOf(needle.toLowerCase())) })
        if (out.length >= MAX_RESULTS) return out
      }
    }
    return out
  }, [searcher, invalidPattern, files, scope, scopePath, paths, needle])

  // Group by file for display, keeping result order stable.
  const grouped = useMemo(() => {
    const map = new Map()
    for (const hit of results) {
      if (!map.has(hit.path)) map.set(hit.path, [])
      map.get(hit.path).push(hit)
    }
    return [...map.entries()]
  }, [results])

  const totalMatches = results.length
  const truncated = results.length >= MAX_RESULTS

  function step(delta) {
    if (!totalMatches) return
    setCursor((prev) => (prev + delta + totalMatches) % totalMatches)
  }

  // Replace operates on a copy and hands the new files back to the workspace.
  function doReplaceAll(newText) {
    if (!searcher || invalidPattern) return
    const next = { ...files }
    let changed = 0
    for (const path of paths) {
      const text = String(files[path] ?? '')
      searcher.lastIndex = 0
      const replaced = text.replace(searcher, newText)
      if (replaced !== text) {
        next[path] = replaced
        changed += 1
      }
    }
    if (!changed) {
      setMessage('No matches to replace.')
      return
    }
    // The workspace owns persistence; hand it the whole new file set so a
    // replace-all is one undoable save rather than N dispatches.
    if (onReplaceFiles) onReplaceFiles(next)
    setMessage(`Replaced in ${changed} file${changed === 1 ? '' : 's'}.`)
  }

  function replaceOne() {
    if (!results.length) return
    const hit = results[cursor % results.length]
    const lines = String(files[hit.path] ?? '').split('\n')
    searcher.lastIndex = 0
    lines[hit.line - 1] = lines[hit.line - 1].replace(searcher, replaceWith)
    const next = { ...files, [hit.path]: lines.join('\n') }
    if (onReplaceFiles) onReplaceFiles(next)
    setMessage(`Replaced one match in ${hit.path}.`)
  }

  function jump(hit) {
    onJump?.(hit.path, hit.line)
    onOpen?.(hit.path)
  }

  const summary = !needle
    ? 'Type something to search.'
    : invalidPattern
      ? 'That regular expression is not valid.'
      : totalMatches === 0
        ? 'No matches.'
        : `${totalMatches}${truncated ? '+' : ''} match${totalMatches === 1 ? '' : 'es'} in ${grouped.length} file${grouped.length === 1 ? '' : 's'}`

  return (
    <div className="ws-search">
      <div className="ws-search-bar">
        <input
          ref={inputRef}
          className="ws-input"
          type="text"
          value={query}
          placeholder="Search"
          aria-label="Search text"
          onChange={(e) => {
            setQuery(e.target.value)
            setCursor(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (e.shiftKey) step(-1)
              else step(1)
            }
            if (e.key === 'Escape') {
              setQuery('')
              setCursor(0)
            }
          }}
        />

        <select
          className="ws-select"
          value={scope}
          aria-label="Search scope"
          onChange={(e) => setScope(e.target.value)}
        >
          <option value="project">All files</option>
          <option value="file">Current file</option>
        </select>

        {scope === 'file' && (
          <select
            className="ws-select"
            value={scopePath}
            aria-label="File to search in"
            onChange={(e) => setPickedPath(e.target.value)}
          >
            {paths.map((path) => (
              <option key={path} value={path}>
                {path}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          className={`ws-toggle${matchCase ? ' ws-toggle--on' : ''}`}
          aria-pressed={matchCase}
          title="Match case"
          onClick={() => setMatchCase((v) => !v)}
        >
          Aa
        </button>
        <button
          type="button"
          className={`ws-toggle${wholeWord ? ' ws-toggle--on' : ''}`}
          aria-pressed={wholeWord}
          title="Whole word"
          onClick={() => setWholeWord((v) => !v)}
        >
          ab
        </button>
        <button
          type="button"
          className={`ws-toggle${useRegex ? ' ws-toggle--on' : ''}`}
          aria-pressed={useRegex}
          title="Regular expression"
          onClick={() => setUseRegex((v) => !v)}
        >
          .*
        </button>
        <button
          type="button"
          className={`ws-toggle${replaceMode ? ' ws-toggle--on' : ''}`}
          aria-pressed={replaceMode}
          title="Replace"
          onClick={() => setReplaceMode((v) => !v)}
        >
          ⇄
        </button>
      </div>

      {replaceMode && (
        <div className="ws-search-bar">
          <input
            className="ws-input"
            type="text"
            value={replaceWith}
            placeholder="Replace with"
            aria-label="Replace with"
            onChange={(e) => setReplaceWith(e.target.value)}
          />
          <button type="button" className="btn" onClick={replaceOne} disabled={!totalMatches}>
            Replace
          </button>
          <button type="button" className="btn" onClick={() => doReplaceAll(replaceWith)} disabled={!totalMatches}>
            Replace All
          </button>
        </div>
      )}

      <div className="ws-search-meta">
        <span className="muted">{summary}</span>
        <span className="ws-search-nav">
          <button type="button" className="btn btn-ghost" onClick={() => step(-1)} disabled={!totalMatches} aria-label="Previous match">
            ↑
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => step(1)} disabled={!totalMatches} aria-label="Next match">
            ↓
          </button>
        </span>
      </div>

      {message && <div className="ws-search-message">{message}</div>}

      <div className="ws-search-results">
        {grouped.map(([path, hits]) => (
          <div key={path} className="ws-search-file">
            <div className="ws-search-file-head">
              <span className="ws-search-path">{path}</span>
              <span className="ws-count">{hits.length}</span>
            </div>
            {hits.map((hit) => {
              const absolute = results.indexOf(hit)
              const active = absolute === cursor
              return (
                <button
                  key={`${hit.path}:${hit.line}`}
                  type="button"
                  className={`ws-search-hit${active ? ' ws-search-hit--active' : ''}`}
                  onClick={() => jump(hit)}
                >
                  <span className="ws-hit-line">{hit.line}</span>
                  <span className="ws-hit-text">{highlight(snippet(hit.text, hit.column, needle), needle, matchCase)}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
