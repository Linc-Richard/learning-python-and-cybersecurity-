// ============================================================
// Workspace file model.
//
// The workspace is a set of virtual files held in app state (and mirrored to
// localStorage), not a real folder on disk. Everything about how those files
// are named, validated, created, renamed and turned into a tree for the
// explorer lives here so the UI components stay presentational.
//
// Why this matters for a coding workspace: file paths are user input, and the
// same path is later written into a temp sandbox by the sidecar and printed in
// tracebacks. So validation happens ONCE, here, and every mutation goes
// through a helper that re-validates. There is exactly one place to audit.
// ============================================================

/** Extensions the workspace can create, edit and persist. */
export const WORKSPACE_EXTENSIONS = [
  '.py',
  '.txt',
  '.md',
  '.json',
  '.csv',
  '.toml',
  '.cfg',
  '.ini',
  '.yaml',
  '.yml',
]

/** Hard limits. Protects localStorage (a few MB) from runaway sessions. */
export const WORKSPACE_LIMITS = {
  maxFiles: 40,
  maxDepth: 6,
  maxNameLength: 64,
  maxPathLength: 180,
  maxFileChars: 200_000,
  maxTotalChars: 1_200_000,
}

/**
 * Characters that are illegal in a portable filename: path separators, the
 * Windows reserved punctuation, and control characters. Spaces and hyphens are
 * deliberately allowed — `my notes.py` and `my-file.py` are perfectly valid.
 */
const ILLEGAL_NAME_CHARS = /[\\/:*?"<>|\u0000-\u001F]/

/** Reserved on Windows, confusing everywhere. */
const RESERVED_NAMES = new Set([
  'con', 'prn', 'aux', 'nul',
  'com1', 'com2', 'com3', 'com4', 'com5', 'com6', 'com7', 'com8', 'com9',
  'lpt1', 'lpt2', 'lpt3', 'lpt4', 'lpt5', 'lpt6', 'lpt7', 'lpt8', 'lpt9',
])

/**
 * Normalize a user-typed path to the canonical form the app stores:
 * forward slashes, no leading/trailing slash, no `.` or `..` segments,
 * no empty segments, no backslashes, no absolute markers.
 *
 * Returns `null` when the path cannot be made safe. Callers must treat null as
 * "reject" — never coerce it into something else.
 *
 * @param {string} raw
 * @returns {string|null}
 */
export function normalizePath(raw) {
  if (typeof raw !== 'string') return null
  let value = raw.trim().replace(/\\/g, '/')
  if (!value) return null
  // Reject absolute paths and Windows drive/UNC prefixes outright rather than
  // trying to "fix" them: a user pasting C:\x is a mistake, not a request.
  if (value.startsWith('/')) return null
  if (/^[a-zA-Z]:/.test(value)) return null
  if (value.length > WORKSPACE_LIMITS.maxPathLength) return null

  const segments = []
  for (const rawSegment of value.split('/')) {
    const segment = rawSegment.trim()
    if (!segment) continue
    if (segment === '.') continue
    if (segment === '..') return null
    if (segment.length > WORKSPACE_LIMITS.maxNameLength) return null
    if (ILLEGAL_NAME_CHARS.test(segment)) return null
    // Windows reserves device names by STEM, not whole filename: `con.py`,
    // `nul.txt` and `COM1.log` are all unwritable. Check the part before the
    // first dot.
    const stem = segment.split('.')[0].toLowerCase()
    if (RESERVED_NAMES.has(stem)) return null
    // Windows silently strips trailing dots and spaces from names. Reject them
    // rather than let `notes.py ` and `notes.py` collide on disk.
    if (/[. ]$/.test(segment)) return null
    segments.push(segment)
  }
  if (!segments.length) return null
  if (segments.length > WORKSPACE_LIMITS.maxDepth) return null
  return segments.join('/')
}

export function isValidPath(raw) {
  return normalizePath(raw) !== null
}

/** Ensure a filename has a supported extension (defaults to .py). */
export function withExtension(name) {
  const value = String(name || '').trim()
  if (!value) return ''
  const dot = value.lastIndexOf('.')
  if (dot > 0 && WORKSPACE_EXTENSIONS.includes(value.slice(dot).toLowerCase())) return value
  return `${value}.py`
}

/** True when the path already exists in a {path: content} map or file list. */
export function pathExists(files, path) {
  return hasPath(files, path)
}

function hasPath(files, path) {
  if (!files) return false
  if (Array.isArray(files)) return files.some((f) => f && f.path === path)
  return Object.prototype.hasOwnProperty.call(files, path)
}

/**
 * Return `desired` if free, otherwise `name_2.py`, `name_3.py`, … Always
 * returns a valid path or null when the desired path is unusable.
 */
export function uniquePath(files, desired) {
  const base = normalizePath(desired)
  if (!base) return null
  if (!hasPath(files, base)) return base

  const slash = base.lastIndexOf('/')
  const dir = slash === -1 ? '' : base.slice(0, slash + 1)
  const name = slash === -1 ? base : base.slice(slash + 1)
  const dot = name.lastIndexOf('.')
  const stem = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot) : ''

  for (let n = 2; n < 500; n += 1) {
    const candidate = `${dir}${stem}_${n}${ext}`
    if (!hasPath(files, candidate)) return candidate
  }
  return null
}

/** Editor language id for a path, used to pick a syntax mode. */
export function languageForPath(path) {
  const value = String(path || '').toLowerCase()
  if (value.endsWith('.py')) return 'python'
  if (value.endsWith('.json')) return 'json'
  if (value.endsWith('.md')) return 'markdown'
  if (value.endsWith('.csv')) return 'csv'
  if (value.endsWith('.yaml') || value.endsWith('.yml')) return 'yaml'
  if (value.endsWith('.toml')) return 'toml'
  if (value.endsWith('.ini') || value.endsWith('.cfg')) return 'ini'
  return 'text'
}

/** Files the sidecar will happily run. */
export function isPythonFile(path) {
  return String(path || '').toLowerCase().endsWith('.py')
}

/** Map a {path: content} object to the `[{path, content}]` shape the sidecar wants. */
export function toFileList(files) {
  if (Array.isArray(files)) return files.map((f) => ({ path: f.path, content: String(f.content || '') }))
  return Object.entries(files || {}).map(([path, content]) => ({ path, content: String(content || '') }))
}

/** Inverse of toFileList. Later duplicates win, matching last-write-wins edits. */
export function fromFileList(list) {
  const out = {}
  for (const entry of list || []) {
    if (entry && entry.path) out[entry.path] = String(entry.content || '')
  }
  return out
}

// --------------------------------------------------------------- mutations
// Each returns a NEW files object; none of them mutate the input.

/** Add a file. Returns `{ files, path, error }`. */
export function addFile(files, desiredPath, content = '') {
  const current = files || {}
  const path = uniquePath(current, withExtension(desiredPath))
  if (!path) return { files: current, path: null, error: 'That file name is not valid.' }
  if (countFiles(current) >= WORKSPACE_LIMITS.maxFiles) {
    return { files: current, path: null, error: `A workspace can hold ${WORKSPACE_LIMITS.maxFiles} files.` }
  }
  const body = String(content == null ? '' : content)
  if (body.length > WORKSPACE_LIMITS.maxFileChars) {
    return { files: current, path: null, error: 'That file is too large for the workspace.' }
  }
  return { files: { ...current, [path]: body }, path, error: null }
}

/**
 * Rename a file, preserving its content. Rejects if the new path collides.
 * Renaming the active entry point updates the entry too.
 * Returns `{ files, entry, path, error }`.
 */
export function renameFile(files, from, to, entry = '') {
  const current = files || {}
  const source = normalizePath(from)
  const target = uniquePath(current, withExtension(to))
  if (!source || !hasPath(current, source)) {
    return { files: current, entry, path: null, error: 'That file no longer exists.' }
  }
  if (!target) return { files: current, entry, path: null, error: 'That file name is not valid.' }
  if (target === source) return { files: current, entry, path: source, error: null }

  const next = {}
  for (const [key, value] of Object.entries(current)) {
    next[key === source ? target : key] = value
  }
  return { files: next, entry: entry === source ? target : entry, path: target, error: null }
}

/** Delete a file. The entry point falls back to any remaining .py file. */
export function deleteFile(files, path, entry = '') {
  const current = files || {}
  const target = normalizePath(path)
  if (!target || !hasPath(current, target)) return { files: current, entry, error: null }
  const next = { ...current }
  delete next[target]
  let nextEntry = entry === target ? '' : entry
  if (!nextEntry || !hasPath(next, nextEntry)) {
    nextEntry = pythonPaths(next)[0] || ''
  }
  return { files: next, entry: nextEntry, error: null }
}

export function countFiles(files) {
  return Array.isArray(files) ? files.length : Object.keys(files || {}).length
}

export function totalChars(files) {
  return Object.values(files || {}).reduce((sum, text) => sum + String(text || '').length, 0)
}

export function pythonPaths(files) {
  return Object.keys(files || {})
    .filter(isPythonFile)
    .sort((a, b) => a.localeCompare(b))
}

export function isOverBudget(files) {
  return countFiles(files) > WORKSPACE_LIMITS.maxFiles || totalChars(files) > WORKSPACE_LIMITS.maxTotalChars
}

// ------------------------------------------------------------------- folders

/** Normalize a folder path, returning '' when it cannot be used. */
export function normalizeDir(raw) {
  const segments = String(raw || '')
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .filter((s) => s && s !== '.')
  if (!segments.length) return ''
  if (segments.some((s) => s === '..')) return ''
  return segments.join('/')
}

/**
 * Add a folder. Nested folders are implied by the parent, so only the deepest
 * path needs storing.
 */
/**
 * A folder is allowed a dot in its name ("assets.v2", "release-1.0"); what it may
 * not end with is an extension the explorer would show as a file, because the
 * tree shows both by name and "notes.md" as a folder is a trap.
 */
const FILE_LIKE_SUFFIX =
  /\.(py|pyi|md|txt|json|jsonc|js|jsx|ts|tsx|css|html|htm|yml|yaml|toml|ini|cfg|conf|log|csv|txt|tf|tfvars|sh|bat|ps1|pyc|whl)$/i

function looksLikeFileName(path) {
  return FILE_LIKE_SUFFIX.test(path)
}

export function addDir(dirs, desired) {
  const list = Array.isArray(dirs) ? dirs : []
  const path = normalizeDir(desired)
  if (!path) return { dirs: list, error: 'Enter a folder name.' }
  if (looksLikeFileName(path)) return { dirs: list, error: 'Folder names cannot contain a file extension.' }
  if (list.includes(path)) return { dirs: list, error: `A folder called "${path}" already exists.` }
  if (list.some((d) => d.startsWith(`${path}/`))) {
    return { dirs: list, error: `"${path}" already contains that folder.` }
  }
  return { dirs: [...list, path].sort(), error: null }
}

/** Rename or move a folder, dragging any file inside it along. */
export function renameDir(dirs, files, from, desired) {
  const fromPath = normalizeDir(from)
  const toPath = normalizeDir(desired)
  if (!fromPath || !toPath) return { dirs, files, error: 'Enter a folder name.' }
  if (looksLikeFileName(toPath)) return { dirs, files, error: 'Folder names cannot contain a file extension.' }
  if (fromPath === toPath) return { dirs, files, error: null }
  if ((dirs || []).includes(toPath)) return { dirs, files, error: `A folder called "${toPath}" already exists.` }
  // A file sitting exactly where the folder would go would otherwise end up
  // shadowed by the folder's contents.
  if (Object.prototype.hasOwnProperty.call(files || {}, toPath)) {
    return { dirs, files, error: `A file called "${toPath}" already exists.` }
  }
  // Moving a folder inside itself would nest it forever.
  if (toPath.startsWith(`${fromPath}/`)) {
    return { dirs, files, error: 'A folder cannot be moved inside itself.' }
  }

  const under = (p) => p === fromPath || p.startsWith(`${fromPath}/`)
  const nextFiles = {}
  for (const [path, content] of Object.entries(files || {})) {
    nextFiles[under(path) ? `${toPath}${path.slice(fromPath.length)}` : path] = content
  }
  const nextDirs = (dirs || [])
    .filter((d) => !under(d))
    .concat((dirs || []).filter(under).map((d) => `${toPath}${d.slice(fromPath.length)}`))
    .sort()
  return { dirs: nextDirs, files: nextFiles, error: null }
}

/** Delete a folder. Refuses while it still holds files, so nothing is lost. */
export function deleteDir(dirs, files, dir) {
  const path = normalizeDir(dir)
  if (!path) return { dirs, files, error: 'That folder cannot be deleted.' }
  const inside = Object.keys(files || {}).filter((p) => p.startsWith(`${path}/`))
  if (inside.length) {
    return {
      dirs,
      files,
      error: `"${path}" still has ${inside.length} file${inside.length === 1 ? '' : 's'}. Delete ${inside.length === 1 ? 'it' : 'them'} first.`,
    }
  }
  return { dirs: (dirs || []).filter((d) => d !== path && !d.startsWith(`${path}/`)), files, error: null }
}

/** True when `dir` is a stored folder or an ancestor of one. */
export function isDir(dirs, files, dir) {
  const path = normalizeDir(dir)
  if (!path) return false
  const under = (p) => p === path || p.startsWith(`${path}/`)
  return (dirs || []).some(under) || Object.keys(files || {}).some(under)
}

// ------------------------------------------------------------ explorer tree

/**
 * Build a nested explorer tree from a flat {path: content} map.
 * Nodes: `{ name, path, kind: 'file'|'dir', children? }`.
 * Directories always come before files; both sorted case-insensitively.
 */
export function buildFileTree(files, dirs) {
  const root = { name: '', path: '', kind: 'dir', children: new Map() }

  // Create stored folders first so an empty folder still appears, then let the
  // files below add their own ancestors.
  for (const dir of Array.isArray(dirs) ? dirs : []) {
    if (typeof dir !== 'string' || !dir.trim()) continue
    let cursor = root
    let prefix = ''
    for (const segment of dir.split('/')) {
      if (!segment) continue
      prefix = prefix ? `${prefix}/${segment}` : segment
      let child = cursor.children.get(prefix)
      if (!child) {
        child = { name: segment, path: prefix, kind: 'dir', children: new Map() }
        cursor.children.set(prefix, child)
      }
      if (child.kind === 'file') break
      cursor = child
    }
  }

  for (const path of Object.keys(files || {}).sort()) {
    const segments = path.split('/')
    let cursor = root
    let prefix = ''
    segments.forEach((segment, index) => {
      prefix = prefix ? `${prefix}/${segment}` : segment
      const isFile = index === segments.length - 1
      let child = cursor.children.get(prefix)
      if (!child) {
        child = isFile
          ? { name: segment, path: prefix, kind: 'file', content: files[path] }
          : { name: segment, path: prefix, kind: 'dir', children: new Map() }
        cursor.children.set(prefix, child)
      }
      if (!isFile) cursor = child
    })
  }

  return toNode(root)
}

function toNode(node) {
  if (node.kind === 'file') {
    return { name: node.name, path: node.path, kind: 'file', language: languageForPath(node.path) }
  }
  const children = Array.from(node.children.values()).map(toNode)
  children.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'dir' ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  })
  return { name: node.name, path: node.path, kind: 'dir', children }
}

/** Depth-first list of every file path in a tree (explorer order). */
export function treeFilePaths(tree) {
  const out = []
  const walk = (node) => {
    if (!node) return
    if (node.kind === 'file') {
      out.push(node.path)
      return
    }
    ;(node.children || []).forEach(walk)
  }
  walk(tree)
  return out
}

// ------------------------------------------------------------ starter files

export const STARTER_MAIN = `# PythonNexus Workspace
# Press Ctrl+Enter (or the Run button) to execute this file.
# Ask for input with input() — the terminal will offer you an input box.

name = input("What is your name? ")
print(f"Hello, {name}!")

for i in range(1, 4):
    print(f"counting: {i}")
`

export const STARTER_HELPERS = `# A second file, so multi-file projects work out of the box.
# The Run button executes main.py; import anything from this module.


def shout(text):
    return text.upper()


def add(a, b):
    return a + b
`

/** Fresh workspace contents plus the default entry point. */
export function createStarterFiles() {
  return {
    files: {
      'main.py': STARTER_MAIN,
      'helpers.py': STARTER_HELPERS,
      'notes.md': '# Notes\n\nScratch space for this workspace.\n',
    },
    entry: 'main.py',
  }
}

/** True when the workspace has nothing meaningful to run. */
export function isWorkspaceEmpty(files) {
  return countFiles(files) === 0
}

export default {
  addDir,
  deleteDir,
  isDir,
  normalizeDir,
  renameDir,
  normalizePath,
  isValidPath,
  withExtension,
  uniquePath,
  addFile,
  renameFile,
  deleteFile,
  buildFileTree,
  treeFilePaths,
  toFileList,
  fromFileList,
  createStarterFiles,
  languageForPath,
  isPythonFile,
  pythonPaths,
  countFiles,
  totalChars,
  isOverBudget,
  WORKSPACE_LIMITS,
  WORKSPACE_EXTENSIONS,
}