// In-app diagnostics logger.
// Buffers recent log lines in localStorage (bounded) so the user can inspect
// or export them from Settings > Diagnostics. Never logs secrets: values that
// look like tokens, keys or passwords are scrubbed before they are stored.
// Falls back to a no-op in environments without localStorage (SSR/tests).

const KEY = 'pythonnexus:logs:v1'
const MAX_ENTRIES = 200

const SCRUB_PATTERN = /(pass(word)?|token|secret|api[_ -]?key|authorization|bearer)=["']?([^&"'\s;]+)/gi
function scrub(text) {
  return String(text || '').replace(SCRUB_PATTERN, '$1=[REDACTED]')
}

const memory = []

// Entries get a monotonic id so the in-memory list and the persisted backlog can
// be merged without losing lines. Timestamps are not usable for this: two log
// calls in the same millisecond share an ISO timestamp, and deduping on that
// silently dropped one of them (including error lines).
let sequence = 0

function readBacklog() {
  try {
    const raw = window.localStorage.getItem(KEY)
    const entries = raw ? JSON.parse(raw) : []
    // Keep issuing ids above anything already persisted, so ids stay unique
    // across a reload.
    for (const entry of entries) {
      const id = Number(entry && entry.id)
      if (Number.isFinite(id) && id > sequence) sequence = id
    }
    return Array.isArray(entries) ? entries : []
  } catch {
    return []
  }
}

function writeBacklog(entries) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)))
  } catch {
    // storage may be full; drop the oldest and retry once
    try {
      window.localStorage.setItem(KEY, JSON.stringify(entries.slice(20, MAX_ENTRIES)))
    } catch {
      // give up silently: logging must never break the app
    }
  }
}

function push(level, message, detail) {
  const entry = {
    id: ++sequence,
    at: new Date().toISOString(),
    level,
    message: scrub(message),
    detail: detail === undefined ? null : scrub(detail),
  }
  memory.push(entry)
  try {
    writeBacklog([...readBacklog(), entry])
  } catch {
    // ignore
  }
}

export const logger = {
  debug: (message, detail) => push('debug', message, detail),
  info: (message, detail) => push('info', message, detail),
  warn: (message, detail) => push('warn', message, detail),
  error: (message, detail) => push('error', message, detail),
  clear() {
    memory.length = 0
    try {
      window.localStorage.removeItem(KEY)
    } catch {
      // ignore
    }
  },
  // Recent in-memory entries plus the persistent backlog. The two overlap (the
  // backlog holds the same records), so they are merged on entry id. Entries
  // written by an older build have no id and fall back to their timestamp.
  all() {
    const seen = new Set()
    const out = []
    for (const e of [...memory, ...readBacklog()]) {
      const id = Number(e && e.id)
      const key = Number.isFinite(id) ? `id:${id}` : `at:${e && e.at}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(e)
    }
    return out.slice(-MAX_ENTRIES)
  },
}

export function exportLogsAsText() {
  return logger
    .all()
    .map((e) => `[${e.at}] ${e.level.toUpperCase()} ${e.message}${e.detail ? '\n  ' + e.detail : ''}`)
    .join('\n')
}