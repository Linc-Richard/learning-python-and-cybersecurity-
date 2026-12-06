// ============================================================
// File explorer for the coding workspace.
//
// Renders the workspace as a real tree (folders included) and owns all file
// creation / rename / delete. Every mutation is delegated to
// services/workspaceFiles so path validation happens in exactly one place.
//
// Files the running program created appear under a separate read-only group,
// because they exist in the sandbox, not in the learner's saved workspace.
// ============================================================

import { useMemo, useState } from 'react'
import { buildFileTree } from '../../services/workspaceFiles'

const FILE_GLYPH = {
  python: 'PY',
  markdown: 'M',
  json: '{}',
  csv: '#',
  text: 'T',
  yaml: 'Y',
  toml: 'T',
  ini: 'I',
}

// How many entries the tree holds. An empty folder counts as one entry, or the
// "no files yet" empty state would hide a folder the learner just created.
function countNodes(node) {
  if (!node) return 0
  if (node.kind === 'file') return 1
  const children = node.children || []
  if (children.length === 0) return 1
  return children.reduce((sum, child) => sum + countNodes(child), 0)
}

function nodeLabel(node) {
  if (node.kind === 'dir') return node.name
  return node.language
}

function TreeNode({ node, depth, activePath, collapsed, onToggleDir, onOpen, onContext }) {
  const isOpen = !collapsed.has(node.path)

  if (node.kind === 'dir') {
    return (
      <li className="ws-tree-item">
        <button
          type="button"
          className="ws-tree-row ws-tree-row--dir"
          style={{ paddingLeft: 8 + depth * 12 }}
          onClick={() => onToggleDir(node.path)}
          aria-expanded={isOpen}
        >
          <span className="ws-tree-caret" aria-hidden="true">
            {isOpen ? '▾' : '▸'}
          </span>
          <span className="ws-tree-name">{nodeLabel(node)}</span>
        </button>
        {isOpen && node.children && node.children.length > 0 && (
          <ul className="ws-tree-list">
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                activePath={activePath}
                collapsed={collapsed}
                onToggleDir={onToggleDir}
                onOpen={onOpen}
                onContext={onContext}
              />
            ))}
          </ul>
        )}
      </li>
    )
  }

  const active = node.path === activePath
  return (
    <li className="ws-tree-item">
      <button
        type="button"
        className={`ws-tree-row ws-tree-row--file${active ? ' ws-tree-row--active' : ''}`}
        style={{ paddingLeft: 8 + depth * 12 + 14 }}
        onClick={() => onOpen(node.path)}
        onContextMenu={(event) => {
          event.preventDefault()
          onContext(node.path)
        }}
        title={node.path}
      >
        <span className={`ws-tree-glyph ws-tree-glyph--${node.language}`} aria-hidden="true">
          {FILE_GLYPH[node.language] || '·'}
        </span>
        <span className="ws-tree-name">{node.name}</span>
        {node.isEntry && <span className="ws-tree-badge" title="Entry point — Run executes this file">▶</span>}
      </button>
    </li>
  )
}

/**
 * @param {object} props
 * @param {Record<string,string>} props.files
 * @param {string} props.activePath
 * @param {string} props.entry
 * @param {Record<string,string>} [props.runtimeFiles] read-only, from the last run
 * @param {(path: string) => void} props.onOpen
 * @param {(name: string) => void} props.onCreate
 * @param {(from: string, to: string) => void} props.onRename
 * @param {(path: string) => void} props.onDelete
 */
export default function FileExplorer({
  files,
  dirs = [],
  activePath,
  entry,
  runtimeFiles,
  onOpen,
  onCreate,
  onCreateFolder,
  onRename,
  onDelete,
}) {
  const [collapsed, setCollapsed] = useState(() => new Set())
  const [creating, setCreating] = useState(null) // 'file' | 'dir' | null
  const [newName, setNewName] = useState('')
  const [renaming, setRenaming] = useState(null)
  const [renameValue, setRenameValue] = useState('')
  const [error, setError] = useState('')

  const tree = useMemo(() => buildFileTree(files, dirs), [files, dirs])

  const runtimeEntries = useMemo(() => {
    const keys = Object.keys(runtimeFiles || {}).filter((path) => !(path in files))
    return keys.sort()
  }, [runtimeFiles, files])

  const markEntry = (node) => {
    if (node.kind === 'file') return { ...node, isEntry: node.path === entry }
    return { ...node, children: (node.children || []).map(markEntry) }
  }
  const treeWithEntry = useMemo(() => markEntry(tree), [tree, entry])

  const toggleDir = (path) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const submitCreate = (event) => {
    event.preventDefault()
    const name = newName.trim()
    if (!name) {
      setCreating(false)
      return
    }
    const outcome = onCreate(name)
    if (outcome && outcome.error) {
      setError(outcome.error)
      return
    }
    setError('')
    setNewName('')
    setCreating(false)
  }

  const submitRename = (event) => {
    event.preventDefault()
    if (renaming == null) return
    const next = renameValue.trim()
    if (!next || next === renaming) {
      setRenaming(null)
      return
    }
    const outcome = onRename(renaming, next)
    if (outcome && outcome.error) {
      setError(outcome.error)
      return
    }
    setError('')
    setRenaming(null)
  }

  const fileCount = Object.keys(files || {}).length
  const nodeCount = countNodes(treeWithEntry)
  const pythonCount = Object.keys(files || {}).filter((p) => p.endsWith('.py')).length

  return (
    <div className="ws-explorer">
      <div className="ws-explorer-head">
        <span className="ws-explorer-title">Explorer</span>
        <button
          type="button"
          className="ws-icon-btn"
          onClick={() => {
            setCreating((v) => (v === 'file' ? null : 'file'))
            setRenaming(null)
            setError('')
          }}
          title="New file"
          aria-label="New file"
        >
          +
        </button>
        <button
          type="button"
          className="ws-icon-btn"
          onClick={() => {
            setCreating((v) => (v === 'dir' ? null : 'dir'))
            setRenaming(null)
            setError('')
          }}
          title="New folder"
          aria-label="New folder"
        >
          &#128193;
        </button>
      </div>

      {creating && (
        <form className="ws-explorer-form" onSubmit={submitCreate}>
          <input
            className="ws-input ws-input--sm"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={creating === 'dir' ? 'data' : 'notes.py'}
            autoFocus
            aria-label={creating === 'dir' ? 'New folder name' : 'New file name'}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setCreating(false)
                setNewName('')
              }
            }}
          />
          <div className="ws-explorer-form-actions">
            <button type="submit" className="btn btn--primary btn--sm">
              Create
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setCreating(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="ws-explorer-error" role="alert">
          {error}
        </p>
      )}

      {nodeCount === 0 ? (
        <p className="ws-explorer-empty muted">No files yet. Use + to create one.</p>
      ) : (
        <ul className="ws-tree-list ws-tree-list--root">
          {treeWithEntry.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={0}
              activePath={activePath}
              collapsed={collapsed}
              onToggleDir={toggleDir}
              onOpen={onOpen}
              onContext={setRenaming}
            />
          ))}
        </ul>
      )}

      {renaming != null && (
        <form className="ws-explorer-form" onSubmit={submitRename}>
          <label className="ws-explorer-form-label" htmlFor="ws-rename-input">
            Rename {renaming}
          </label>
          <input
            id="ws-rename-input"
            className="ws-input ws-input--sm"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            aria-label="New name"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setRenaming(null)
            }}
          />
          <div className="ws-explorer-form-actions">
            <button type="submit" className="btn btn--primary btn--sm">
              Rename
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => {
                onDelete(renaming)
                setRenaming(null)
              }}
            >
              Delete
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRenaming(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {runtimeEntries.length > 0 && (
        <div className="ws-explorer-runtime">
          <p className="ws-explorer-runtime-head">
            Created by your last run
            <span className="muted"> read-only</span>
          </p>
          <ul className="ws-tree-list">
            {runtimeEntries.map((path) => (
              <li className="ws-tree-item" key={path}>
                <button
                  type="button"
                  className="ws-tree-row ws-tree-row--file ws-tree-row--readonly"
                  style={{ paddingLeft: 22 }}
                  onClick={() => onOpen(path, { readOnly: true })}
                  title={`${path} — created by the program, shown read-only`}
                >
                  <span className="ws-tree-glyph ws-tree-glyph--text" aria-hidden="true">
                    ·
                  </span>
                  <span className="ws-tree-name">{path.split('/').pop()}</span>
                  <span className="ws-tree-path">{path}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="ws-explorer-foot muted">
        {fileCount} file{fileCount === 1 ? '' : 's'} · {pythonCount} Python
      </p>
    </div>
  )
}