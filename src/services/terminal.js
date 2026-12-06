// Simulated terminal for the Cybersecurity Academy.
//
// A tiny, offline, whitelisted shell that runs in the browser. It models a
// small Linux-like machine with a mock file system and a synthetic practice
// log, so learners can drill pwd/ls/cd/cat/head/tail/grep/wc/sort/uniq and
// log analysis safely — no local commands are executed from the browser.
//
// Design guarantees:
//   * Whitelisted commands only; anything else is refused with a hint.
//   * No network activity, no file writes outside the mock tree (mkdir/touch
//     modify the in-memory mock only).
//   * Deterministic output (good for auto-graded drills).
//   * Pipelines (cmd | cmd) are supported for log analysis.
//
// Sessions are plain objects: { cwd, history, files, dirs }.
// Nothing here touches the real file system or network.

export const SESSION_USER = 'analyst'
export const SESSION_HOST = 'lab'

// ---------------------------------------------------------------------------
// Mock file system (synthetic data — nothing real is touched).
// ---------------------------------------------------------------------------

export const DIRS = [
  '/',
  '/home',
  '/home/analyst',
  '/home/analyst/project',
  '/etc',
  '/var',
  '/var/log',
  '/opt',
  '/opt/lab',
  '/tmp',
  '/usr',
  '/usr/bin',
]

export const AUTH_LOG_CONTENT = [
  'Sep 20 08:01:02 lab sshd[1001]: Server listening on 0.0.0.0 port 22.',
  'Sep 20 08:02:11 lab sshd[1002]: Failed password for invalid user root from 203.0.113.5 port 54321 ssh2',
  'Sep 20 08:02:14 lab sshd[1002]: Failed password for invalid user admin from 203.0.113.5 port 54322 ssh2',
  'Sep 20 08:02:17 lab sshd[1002]: Failed password for invalid user oracle from 203.0.113.5 port 54323 ssh2',
  'Sep 20 08:03:01 lab sshd[1003]: Accepted password for analyst from 192.168.1.10 port 51000 ssh2',
  'Sep 20 08:03:02 lab sshd[1003]: session opened for user analyst by (uid=1000)',
  'Sep 20 08:10:33 lab sshd[1004]: Failed password for analyst from 198.51.100.77 port 60901 ssh2',
  'Sep 20 08:10:34 lab sshd[1004]: Failed password for analyst from 198.51.100.77 port 60902 ssh2',
  'Sep 20 08:10:36 lab sshd[1004]: Failed password for analyst from 198.51.100.77 port 60903 ssh2',
  'Sep 20 08:15:00 lab sshd[1005]: Accepted password for analyst from 192.168.1.10 port 51990 ssh2',
].join('\n')

export const SYSLOG_CONTENT = [
  'Sep 20 08:01:04 lab kernel: [  0.001] Booting Linux',
  'Sep 20 08:01:05 lab systemd[1]: Started Network Service',
  'Sep 20 08:11:20 lab cron[1100]: (analyst) CMD (cd /home/analyst && ./backup.sh)',
  'Sep 20 08:11:22 lab backup.sh[1101]: backup completed in 3.2s',
].join('\n')

export const SERVER_LOG_CONTENT = [
  '2026-09-20 08:01:01 INFO 127.0.0.1 GET / 200',
  '2026-09-20 08:01:12 INFO 127.0.0.1 GET /login 200',
  '2026-09-20 08:01:15 WARN 127.0.0.1 GET /admin 403',
  '2026-09-20 08:01:20 INFO 127.0.0.1 POST /login 200',
  '2026-09-20 08:02:00 ERROR 127.0.0.1 POST /api/items 500',
  '2026-09-20 08:02:10 INFO 203.0.113.5 GET /login 200',
  '2026-09-20 08:02:11 INFO 203.0.113.5 POST /login 401',
  '2026-09-20 08:02:12 INFO 203.0.113.5 POST /login 401',
  '2026-09-20 08:02:13 INFO 203.0.113.5 POST /login 401',
  '2026-09-20 08:02:20 INFO 198.51.100.77 GET /search?q=%27+OR+1%3D1 200',
  '2026-09-20 08:03:00 INFO 127.0.0.1 GET /health 200',
  '2026-09-20 08:04:01 ERROR 198.51.100.77 POST /transfer 500',
  '2026-09-20 08:04:02 ERROR 198.51.100.77 POST /transfer 500',
  '2026-09-20 08:04:11 INFO 127.0.0.1 GET /dashboard 200',
].join('\n')

export const CONFIG_CONTENT = [
  '# practice lab config (deliberately insecure for training)',
  'server.port = 80',
  'server.banner = off',
  'auth.session.timeout = 36000',
  'auth.max_login_attempts = 1000',
  'database.password = plaintext-password-123',
  'debug.enabled = true',
].join('\n')

export const HOSTS_CONTENT = '127.0.0.1\tlocalhost\n::1\tlocalhost ip6-localhost\n192.168.1.10\t lab.local'

export const NOTES_CONTENT = [
  '# Terminal Lab notes',
  '',
  'Today: practiced grep and wc on /var/log/auth.log.',
  'Remember: only ping machines you own (localhost is always safe).',
].join('\n')

export const MAIN_PY_CONTENT = [
  '# practice project main.py',
  'def main():',
  '    print("Hello from the analyst lab")',
  '',
  "if __name__ == '__main__':",
  '    main()',
  '',
].join('\n')

const FILE_MAP = {
  '/home/analyst/notes.txt': { type: 'file', perms: '-rw-r--r--', owner: 'analyst', size: '112', content: NOTES_CONTENT },
  '/home/analyst/project/main.py': { type: 'file', perms: '-rw-r--r--', owner: 'analyst', size: '84', content: MAIN_PY_CONTENT },
  '/var/log/auth.log': { type: 'file', perms: '-rw-r-----', owner: 'root', size: '740', content: AUTH_LOG_CONTENT },
  '/var/log/syslog': { type: 'file', perms: '-rw-r-----', owner: 'root', size: '284', content: SYSLOG_CONTENT },
  '/var/log/server.log': { type: 'file', perms: '-rw-r--r--', owner: 'analyst', size: '1102', content: SERVER_LOG_CONTENT },
  '/opt/lab/config.ini': { type: 'file', perms: '-rw-r--r--', owner: 'analyst', size: '312', content: CONFIG_CONTENT },
  '/etc/hosts': { type: 'file', perms: '-rw-r--r--', owner: 'root', size: '84', content: HOSTS_CONTENT },
}

function initialFiles() {
  return Object.fromEntries(Object.entries(FILE_MAP).map(([k, v]) => [k, { ...v }]))
}

function initialDirs() {
  return new Set([...DIRS])
}

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

function normPath(cwd, raw, createParent = false) {
  let p = String(raw || '').trim()
  if (p === '~') p = '/home/analyst'
  if (p.startsWith('~')) p = '/home/analyst' + p.slice(1)
  if (!p.startsWith('/')) p = cwd.replace(/\/$/, '') + '/' + p
  const parts = p.split('/').filter((s) => s !== '' && s !== '.')
  const stack = []
  for (const part of parts) {
    if (part === '..') {
      if (stack.length) stack.pop()
    } else {
      stack.push(part)
    }
  }
  return '/' + stack.join('/')
}

function dirOf(path) {
  const idx = path.lastIndexOf('/')
  return idx <= 0 ? '/' : path.slice(0, idx)
}

function baseOf(path) {
  return path.slice(path.lastIndexOf('/') + 1) || '/'
}

function isDir(session, path) {
  return session.dirs.has(path)
}

function listDir(session, path) {
  const entries = []
  for (const d of session.dirs) {
    if (dirOf(d) === path) entries.push({ name: baseOf(d), dir: true })
  }
  for (const f of Object.keys(session.files)) {
    if (dirOf(f) === path) entries.push({ name: baseOf(f), dir: false })
  }
  return entries.sort((a, b) => (a.name < b.name ? -1 : 1))
}

// ---------------------------------------------------------------------------
// Argument splitting (quotes respected; | handled before this)
// ---------------------------------------------------------------------------

function tokenize(line) {
  const tokens = []
  let current = ''
  let quote = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote) quote = null
      else current += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === ' ' || ch === '\t') {
      if (current) {
        tokens.push(current)
        current = ''
      }
    } else {
      current += ch
    }
  }
  if (current) tokens.push(current)
  return tokens
}

// ---------------------------------------------------------------------------
// Command handlers. Each returns { ok, stdout, stderr, cwd? }.
// `stdout` is an array of lines; `cwd` change is applied by the dispatcher.
// ---------------------------------------------------------------------------

function handlerChangeDir(session, args) {
  if (args.length === 0) return { ok: true, stdout: [], cwd: '/home/analyst' }
  const target = normPath(session.cwd, args[0])
  if (!isDir(session, target)) {
    return { ok: true, stdout: [], stderr: `cd: no such directory: ${args[0]}` }
  }
  return { ok: true, stdout: [], cwd: target }
}

function handlerList(session, args) {
  const showAll = args.includes('-a') || args.includes('-la') || args.includes('-al') || args.includes('-l')
  const long = args.includes('-l') || args.includes('-la') || args.includes('-al') || args.includes('-lah') || args.includes('-lha')
  const human = args.includes('-h') || args.includes('-lah') || args.includes('-lha') || args.includes('-hl')
  const targetArg = args.find((a) => !a.startsWith('-'))
  const target = targetArg ? normPath(session.cwd, targetArg) : session.cwd
  if (!isDir(session, target)) {
    if (session.files[target]) {
      return { ok: true, stdout: [long ? `${session.files[target].perms} 1 ${session.files[target].owner} ${session.files[target].owner} ${session.files[target].size} Sep 20 08:12 ${baseOf(target)}` : baseOf(target)] }
    }
    return { ok: true, stdout: [], stderr: `ls: cannot access '${targetArg}': No such file or directory` }
  }
  const entries = listDir(session, target)
  let lines
  if (long) {
    const shown = showAll ? entries : entries.filter((e) => !e.name.startsWith('.'))
    lines = shown.map((e) =>
      e.dir
        ? `drwxr-xr-x 2 ${session.files[target] ? session.files[target].owner : 'analyst'} ${session.files[target] ? session.files[target].owner : 'analyst'} 4096 Sep 20 08:12 ${e.name}`
        : `${session.files[normPath(target, e.name)].perms} 1 ${session.files[normPath(target, e.name)].owner} ${session.files[normPath(target, e.name)].owner} ${human ? session.files[normPath(target, e.name)].size : session.files[normPath(target, e.name)].size} Sep 20 08:12 ${e.name}`,
    )
    if (showAll && !shown.some((e) => e.name === '.')) {
      lines.unshift('drwxr-xr-x 2 analyst analyst 4096 Sep 20 08:12 .')
    }
  } else {
    const shown = showAll ? entries : entries.filter((e) => !e.name.startsWith('.'))
    lines = shown.map((e) => e.name)
  }
  return { ok: true, stdout: lines.length ? lines : ['(empty)'] }
}

function emptyLine(session, args) {
  return { ok: true, stdout: [], stderr: args && args.length ? `touch: cannot touch '${args[0]}': permission denied in this sandbox` : 'touch requires a file name' }
}

function touchFile(session, args) {
  if (!args.length) return { ok: true, stdout: [], stderr: 'touch: missing file operand' }
  const target = normPath(session.cwd, args[0])
  if (isDir(session, target)) return { ok: true, stdout: [], stderr: `touch: ${args[0]}: is a directory` }
  if (!isDir(session, dirOf(target))) return { ok: true, stdout: [], stderr: `touch: creating ${args[0]}: No such directory` }
  if (!session.files[target]) {
    session.files[target] = { type: 'file', perms: '-rw-r--r--', owner: SESSION_USER, size: '0', content: '' }
  }
  return { ok: true, stdout: [] }
}

function mkdirFile(session, args) {
  const flagP = args.includes('-p')
  const targets = args.filter((a) => !a.startsWith('-'))
  if (!targets.length) return { ok: true, stdout: [], stderr: 'mkdir: missing operand' }
  for (const t of targets) {
    const target = normPath(session.cwd, t)
    if (flagP) {
      let acc = ''
      for (const part of target.split('/').filter(Boolean)) {
        acc += '/' + part
        if (!session.dirs.has(acc)) session.dirs.add(acc)
      }
    } else {
      if (isDir(session, target)) continue
      if (!isDir(session, dirOf(target))) {
        return { ok: true, stdout: [], stderr: `mkdir: cannot create directory '${t}': No such file or directory` }
      }
      session.dirs.add(target)
    }
  }
  return { ok: true, stdout: [] }
}

function catFile(session, args) {
  if (!args.length) return { ok: true, stdout: [], stderr: 'cat: missing operand' }
  const lines = []
  for (const a of args) {
    const target = normPath(session.cwd, a)
    if (!session.files[target]) {
      lines.push(`cat: ${a}: No such file or directory`)
      continue
    }
    const content = session.files[target].content || ''
    lines.push(...content.split('\n'))
  }
  return { ok: true, stdout: lines }
}

function flagValue(args, flag) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === flag && args[i + 1] != null) return args[i + 1]
  }
  return null
}

function headTail(session, args, fromEnd) {
  let n = 10
  const nVal = flagValue(args, '-n')
  if (nVal != null) n = Math.max(Number.parseInt(nVal, 10) || 10, 0)
  const skipN = (a, i) => a !== '-n' && !(args[i - 1] === '-n')
  const target = args.find((a, i) => !a.startsWith('-') && skipN(a, i))
  if (!target) return { ok: true, stdout: [], stderr: `${fromEnd ? 'tail' : 'head'}: missing operand` }
  const path = normPath(session.cwd, target)
  if (!session.files[path]) {
    return { ok: true, stdout: [], stderr: `${fromEnd ? 'tail' : 'head'}: cannot open '${target}' for reading: No such file or directory` }
  }
  const content = (session.files[path].content || '').split('\n')
  const lines = fromEnd ? content.slice(Math.max(content.length - n, 0)) : content.slice(0, n)
  return { ok: true, stdout: lines }
}

function grepText(session, args) {
  const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
  const positional = args.filter((a, i) => !a.startsWith('-') && !(args[i - 1] === '-A' || args[i - 1] === '-B'))
  const pattern = positional[0]
  const pathArg = positional[1]
  const invert = flags.has('v')
  const ignoreCase = flags.has('i')
  const count = flags.has('c')
  if (!pattern) return { ok: true, stdout: [], stderr: 'grep: missing pattern' }
  if (!pathArg) return { ok: true, stdout: [], stderr: 'grep: missing file operand' }
  const path = normPath(session.cwd, pathArg)
  if (!session.files[path]) {
    return { ok: true, stdout: [], stderr: `grep: ${pathArg}: No such file or directory` }
  }
  let body
  try {
    body = String(pattern).match(/\/(.*)\//) ? String(pattern).match(/\/(.*)\//)[1] : pattern
    const re = new RegExp(body, ignoreCase ? 'i' : '')
    const all = (session.files[path].content || '').split('\n')
    const matched = all.filter((l) => (re.test(l) ? !invert : invert))
    const after = Array.from(args.entries()).find(([i, a]) => a === '-A' || a === '-B')
    if (count) return { ok: true, stdout: [String(matched.length)] }
    let lines = matched
    if (after) {
      const ctxN = Number.parseInt(args[after[0] + 1], 10) || 0
      const withCtx = []
      const allArr = all
      const resultIndices = []
      for (let i = 0; i < allArr.length; i++) {
        const re2 = new RegExp(body, ignoreCase ? 'i' : '')
        if (re2.test(allArr[i]) ? !invert : invert) resultIndices.push(i)
      }
      if (after[1] === '-A') {
        for (const idx of resultIndices) {
          for (let k = idx; k <= Math.min(idx + ctxN, allArr.length - 1); k++) withCtx.push(allArr[k])
        }
      } else {
        for (const idx of resultIndices) {
          for (let k = Math.max(idx - ctxN, 0); k <= idx; k++) withCtx.push(allArr[k])
        }
      }
      lines = withCtx
    }
    return { ok: true, stdout: lines }
  } catch {
    return { ok: true, stdout: [], stderr: `grep: invalid pattern: ${pattern}` }
  }
}

function findFiles(session, args) {
  const startArg = args.find((a) => !a.startsWith('-')) || '.'
  const nameIdx = args.indexOf('-name')
  const start = normPath(session.cwd, startArg)
  if (!isDir(session, start)) return { ok: true, stdout: [], stderr: `find: '${startArg}': No such file or directory` }
  const pattern = nameIdx >= 0 && args[nameIdx + 1] ? args[nameIdx + 1] : null
  const results = []
  const walk = (dir) => {
    for (const d of session.dirs) {
      if (dirOf(d) === dir) {
        if (!pattern || globMatch(baseOf(d), pattern)) results.push(d)
        walk(d)
      }
    }
    for (const f of Object.keys(session.files)) {
      if (dirOf(f) === dir && (!pattern || globMatch(baseOf(f), pattern))) results.push(f)
    }
  }
  walk(start)
  return { ok: true, stdout: results.length ? results : [] }
}

function globMatch(name, pattern) {
  if (!pattern) return true
  if (pattern.startsWith('*') && pattern.endsWith('*')) return name.includes(pattern.slice(1, -1))
  if (pattern.endsWith('*')) return name.startsWith(pattern.slice(0, -1))
  if (pattern.startsWith('*')) return name.endsWith(pattern.slice(1))
  return name === pattern
}

function wcText(session, args) {
  const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
  const targets = args.filter((a) => !a.startsWith('-'))
  const wantLines = flags.has('l')
  const wantWords = flags.has('w')
  const wantBytes = flags.has('c')
  const every = flags.size === 0
  const rows = []
  for (const t of targets.length ? targets : ['.']) {
    const path = t === '.' ? null : normPath(session.cwd, t)
    if (t !== '.' && !session.files[path]) {
      rows.push(`wc: ${t}: No such file or directory`)
      continue
    }
    const content = t === '.' ? '' : session.files[path].content || ''
    const lc = content.split('\n').filter((l) => l !== '').length
    const wc_ = content ? content.split(/\s+/).filter(Boolean).length : 0
    const bc = content.length
    const parts = []
    if (every || wantLines) parts.push(String(lc).padStart(8))
    if (every || wantWords) parts.push(String(wc_).padStart(8))
    if (every || wantBytes) parts.push(String(bc).padStart(8))
    rows.push(`${parts.join(' ')} ${t === '.' ? 'stdin' : t}`)
  }
  return { ok: true, stdout: rows }
}

function sortLines(lines, args) {
  const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
  const reverse = flags.has('r')
  const numeric = flags.has('n')
  const unique = flags.has('u')
  let sorted = [...lines].sort((a, b) => {
    const x = numeric ? Number.parseFloat(a) || 0 : a
    const y = numeric ? Number.parseFloat(b) || 0 : b
    if (x < y) return -1
    if (x > y) return 1
    return 0
  })
  if (reverse) sorted = sorted.reverse()
  if (unique) sorted = [...new Set(sorted)]
  return sorted
}

function uniqLines(lines, args) {
  const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
  const count = flags.has('c')
  const result = []
  let prev = { value: null, count: 0 }
  for (const l of lines) {
    if (prev.value === null) {
      prev = { value: l, count: 1 }
    } else if (prev.value === l) {
      prev.count += 1
    } else {
      result.push(prev)
      prev = { value: l, count: 1 }
    }
  }
  if (prev.value !== null) result.push(prev)
  if (count) return result.map((r) => `${String(r.count).padStart(6)} ${r.value}`)
  return result.map((r) => r.value)
}

function pipelineEval(session, command) {
  // Single pipeline stage: read from `lines` (already provided by caller)
  // and return processed lines. Used after the first non-pipe stage reads a file.
  // Implemented via a small dispatch on the command name.
  const tokens = tokenize(command)
  const cmd = tokens[0]
  const args = tokens.slice(1)
  return { cmd, args }
}

/** Normalize a handler result: handlers return `stdout`, the pipeline deals in `lines`. */
function linesOf(handled) {
  if (!handled) return []
  if (Array.isArray(handled.lines)) return handled.lines
  if (Array.isArray(handled.stdout)) return handled.stdout
  return []
}

function readSourceLines(session, args, baseCmd) {
  // For commands reading a file by name: wc/sort/uniq/grep as the FIRST stage.
  // Returns { lines, err } — err includes the command's own failure message.
  const target = args.find((a) => !a.startsWith('-'))
  if (!target) return { lines: [], err: `${baseCmd}: missing operand` }
  const path = normPath(session.cwd, target)
  if (!session.files[path]) {
    return { lines: [], err: `${baseCmd}: ${target}: No such file or directory` }
  }
  return { lines: (session.files[path].content || '').split('\n'), err: null }
}

// ---------------------------------------------------------------------------
// Main dispatcher
// ---------------------------------------------------------------------------

export const SIMULATED_COMMANDS = [
  'help', 'man', 'pwd', 'ls', 'cd', 'clear', 'cat', 'head', 'tail', 'grep', 'wc', 'sort', 'uniq', 'echo', 'whoami', 'id', 'hostname', 'uname', 'date', 'ps', 'mkdir', 'touch', 'find', 'ip', 'ss', 'ping', 'history', 'who', 'nslookup',
]

export function createSession() {
  return {
    user: SESSION_USER,
    host: SESSION_HOST,
    cwd: '/home/analyst',
    files: initialFiles(),
    dirs: initialDirs(),
    history: [],
  }
}

/**
 * Run one line inside a terminal session.
 * @param {object} session mutable session object
 * @param {string} line
 * @returns {{ lines: string[], stderr: string|null, cwd: string, exitCode: number }}
 */
export function runLine(session, line) {
  const trimmed = String(line || '').trim()
  if (!trimmed) return { lines: [], stderr: null, cwd: session.cwd, exitCode: 0 }
  session.history.push(trimmed)

  // Pipelines: split into stages, feed lines left to right.
  const stages = trimmed.split('|').map((s) => s.trim())
  let working = null
  let stderr = null

  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i]
    if (stage.trim() === '') {
      stderr = 'syntax error near unexpected token `|\''
      break
    }
    const { cmd, args } = pipelineEval(session, stage)
    const handled = handleCommand(session, cmd, args, working)
    working = linesOf(handled)
    if (handled && handled.clear) return { lines: [], stderr: null, cwd: session.cwd, exitCode: 0 }
    if (handled.stderr) stderr = handled.stderr
    if (handled.cwd) session.cwd = handled.cwd
    if (handled.exit !== undefined && handled.exit !== 0) {
      return { lines: working, stderr: handled.stderr || stderr, cwd: session.cwd, exitCode: 1 }
    }
  }

  return { lines: working || [], stderr, cwd: session.cwd, exitCode: 0 }
}

function transformStage(session, cmd, args, inputLines) {
  // Pipeline stages that take lines on stdin and produce lines on stdout.
  switch (cmd) {
    case 'head': {
      const nVal = flagValue(args, '-n')
      const n = nVal != null ? Math.max(Number.parseInt(nVal, 10) || 10, 0) : 10
      return { lines: (inputLines || []).slice(0, n) }
    }
    case 'tail': {
      const nVal = flagValue(args, '-n')
      const n = nVal != null ? Math.max(Number.parseInt(nVal, 10) || 10, 0) : 10
      return { lines: (inputLines || []).slice(Math.max((inputLines || []).length - n, 0)) }
    }
    case 'grep': {
      const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
      const pattern = args.find((a) => !a.startsWith('-'))
      const invert = flags.has('v')
      const ignoreCase = flags.has('i')
      const count = flags.has('c')
      if (!pattern) return { lines: [], stderr: 'grep: missing pattern' }
      try {
        const re = new RegExp(pattern, ignoreCase ? 'i' : '')
        const matched = (inputLines || []).filter((l) => (re.test(l) ? !invert : invert))
        return { lines: count ? [String(matched.length)] : matched }
      } catch {
        return { lines: [], stderr: `grep: invalid pattern: ${pattern}` }
      }
    }
    case 'sort':
      return { lines: sortLines(inputLines || [], args) }
    case 'uniq':
      return { lines: uniqLines(inputLines || [], args) }
    case 'wc': {
      const flags = new Set(args.filter((a) => a.startsWith('-')).flatMap((a) => a.slice(1).split('')))
      const wantLines = flags.has('l')
      const wantWords = flags.has('w')
      const wantBytes = flags.has('c')
      const every = flags.size === 0
      const content = (inputLines || []).join('\n')
      const lc = (inputLines || []).filter((l) => l !== '').length
      const wCount = content ? content.split(/\s+/).filter(Boolean).length : 0
      const bc = content.length
      const parts = []
      if (every || wantLines) parts.push(String(lc).padStart(8))
      if (every || wantWords) parts.push(String(wCount).padStart(8))
      if (every || wantBytes) parts.push(String(bc).padStart(8))
      return { lines: [parts.join(' ')] }
    }
    case 'cat':
      return { lines: inputLines || [] }
    default:
      return { lines: [], stderr: `${cmd}: not allowed in a pipeline here` }
  }
}

function handleCommand(session, cmd, args, inputLines) {
  // Commands that read from a file (first in a pipeline).
  if (inputLines === null) {
    switch (cmd) {
      case 'pwd':
        return { ok: true, lines: [session.cwd] }
      case 'ls':
        return { ok: true, ...handlerList(session, args) }
      case 'cd':
        return handlerChangeDir(session, args)
      case 'cat':
        if (args.length && session.files[normPath(session.cwd, args[0])]) return { ok: true, ...catFile(session, args) }
        return { ok: true, lines: [], stderr: 'cat: use a path — or pipe something into cat' }
      case 'head':
        return { ok: true, ...headTail(session, args, false) }
      case 'tail':
        return { ok: true, ...headTail(session, args, true) }
      case 'grep': {
        const positional = args.filter((a, i) => !a.startsWith('-') && !(args[i - 1] === '-A' || args[i - 1] === '-B'))
        if (positional.length >= 2) return { ok: true, ...grepText(session, args) }
        return { ok: true, lines: [], stderr: 'grep: missing pattern or file operand (hint: grep PATTERN /path/to/file)' }
      }
      case 'wc':
      case 'sort':
      case 'uniq': {
        if (cmd === 'wc' && args.some((a) => !a.startsWith('-'))) {
          return { ok: true, ...wcText(session, args) }
        }
        if (cmd === 'sort' && args.some((a) => !a.startsWith('-'))) {
          const { lines, err } = readSourceLines(session, args, 'sort')
          if (err) return { ok: true, lines: [], stderr: err }
          return { ok: true, lines: sortLines(lines, args) }
        }
        if (cmd === 'uniq' && args.some((a) => !a.startsWith('-'))) {
          const { lines, err } = readSourceLines(session, args, 'uniq')
          if (err) return { ok: true, lines: [], stderr: err }
          return { ok: true, lines: uniqLines(lines, args) }
        }
        return { ok: true, lines: [], stderr: `${cmd}: missing file operand` }
      }
      case 'echo':
        return { ok: true, lines: [args.join(' ')] }
      case 'whoami':
        return { ok: true, lines: [SESSION_USER] }
      case 'id':
        return { ok: true, lines: [`uid=1000(${SESSION_USER}) gid=1000(${SESSION_USER}) groups=1000(${SESSION_USER}),27(sudo)`] }
      case 'hostname':
        return { ok: true, lines: [SESSION_HOST] }
      case 'uname':
        if (args.includes('-a') || args.includes('--all')) return { ok: true, lines: [`Linux ${SESSION_HOST} 6.1.0-20-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`] }
        return { ok: true, lines: ['Linux'] }
      case 'date':
        return { ok: true, lines: ['Sun Sep 20 08:15:00 UTC 2026'] }
      case 'ps':
        return {
          ok: true,
          lines: [
            '    PID TTY          TIME CMD',
            '   1020 pts/0    00:00:00 bash',
            '   1024 pts/0    00:00:00 ps',
            '   8823 pts/1    00:00:12 top',
          ],
        }
      case 'who':
        return { ok: true, lines: [`${SESSION_USER}   pts/0        Sep 20 08:01 (192.168.1.10)`] }
      case 'touch':
        return { ok: true, ...touchFile(session, args) }
      case 'mkdir':
        return { ok: true, ...mkdirFile(session, args) }
      case 'find':
        return { ok: true, ...findFiles(session, args) }
      case 'clear':
        return { ok: true, lines: [], clear: true }
      case 'history':
        return { ok: true, lines: session.history.slice(-20).map((h, i) => `  ${i + 1}  ${h}`) }
      case 'help':
        return {
          ok: true,
          lines: [
            'Available commands in this simulated terminal:',
            ...SIMULATED_COMMANDS.map((c) => `  ${c}`),
            '',
            'Tip: combine with pipes, e.g.  grep 403 /var/log/server.log | wc -l',
          ],
        }
      case 'man': {
        const topic = args[0]
        if (!topic) return { ok: true, lines: ['man: what manual page do you want? Try `man ls`.'] }
        const known = {
          ls: 'LS(1) — list directory contents.\n\nSYNOPSIS\n    ls [OPTION]... [FILE]...\n\nOPTIONS\n    -l  long format\n    -a  show hidden files',
          grep: 'GREP(1) — print lines that match patterns.\n\nSYNOPSIS\n    grep [OPTION]... PATTERN [FILE]...\n\nOPTIONS\n    -i  ignore case\n    -c  print a count of matches\n    -v  invert match',
          cd: 'CD(1) — change the working directory.',
          whoami: 'WHOAMI(1) — print the effective user name.',
        }
        return { ok: true, lines: (known[topic] || `No manual entry for ${topic} in this sandbox.`).split('\n') }
      }
      case 'ip': {
        const sub = args[0] || 'addr'
        if (sub === 'addr' || sub === 'address') {
          return {
            ok: true,
            lines: [
              '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN',
              '    inet 127.0.0.1/8 scope host lo',
              '    inet6 ::1/128 scope host',
              '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP',
              '    inet 192.168.1.10/24 brd 192.168.1.255 scope global eth0',
            ],
          }
        }
        if (sub === 'route') {
          return {
            ok: true,
            lines: ['default via 192.168.1.1 dev eth0', '192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.10'],
          }
        }
        if (sub === 'link') {
          return { ok: true, lines: ['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN', '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP'] }
        }
        return { ok: true, lines: [], stderr: `ip: unknown object "${sub}" (try addr, route, link)` }
      }
      case 'ss': {
        return {
          ok: true,
          lines: [
            'State    Recv-Q Send-Q  Local Address:Port   Peer Address:Port Process',
            'LISTEN   0      128    0.0.0.0:22           0.0.0.0:*        users:(("sshd",pid=1001))',
            'LISTEN   0      128    0.0.0.0:8000         0.0.0.0:*        users:(("python3",pid=2203))',
            'LISTEN   0      128    0.0.0.0:3306         0.0.0.0:*        users:(("mysqld",pid=1999))',
            'ESTAB    0      0      192.168.1.10:51000   192.168.1.10:22 users:(("ssh",pid=1024))',
          ],
        }
      }
      case 'ping': {
        const cVal = flagValue(args, '-c')
        const count = cVal != null ? Math.max(Number.parseInt(cVal, 10) || 4, 1) : 4
        const skipFlagValues = (a, i) => !a.startsWith('-') && !(args[i - 1] === '-c')
        const host = args.find((a, i) => skipFlagValues(a, i)) || 'localhost'
        const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1'
        const target = isLocal ? '127.0.0.1' : '192.168.1.1'
        const lines = [`PING ${host} (${target}) 56(84) bytes of data.`]
        for (let i = 1; i <= count; i++) {
          lines.push(`64 bytes from ${target}: icmp_seq=${i} ttl=64 time=${isLocal ? '0.03' : '1.2'} ms`)
        }
        lines.push('', `--- ${host} ping statistics ---`, `${count} packets transmitted, ${count} received, 0% packet loss`)
        return { ok: true, lines }
      }
      case 'nslookup': {
        const host = args[0]
        if (!host) return { ok: true, lines: [], stderr: 'nslookup: name required' }
        if (host === 'localhost' || host === '127.0.0.1') {
          return { ok: true, lines: ['Server: 127.0.0.53', 'Name: localhost', 'Address: 127.0.0.1'] }
        }
        return { ok: true, lines: [`Server: 127.0.0.53`, `Name: ${host}`, 'Address: 93.184.216.34 (synthetic — do NOT trust external lookups from this sandbox)'] }
      }
      default:
        return {
          ok: true,
          lines: [],
          stderr: `${cmd}: command not found (this sandbox simulates: ${SIMULATED_COMMANDS.filter((c) => c !== cmd).slice(0, 8).join(', ')}…) — try \`help\``,
        }
    }
  }

  // Pipeline continuation stages (stdin lines already produced).
  return transformStage(session, cmd, args, inputLines === undefined ? [] : inputLines)
}

export default {
  createSession,
  runLine,
  SIMULATED_COMMANDS,
  AUTH_LOG_CONTENT,
  SERVER_LOG_CONTENT,
}