// Error classification + traceback intelligence.
//
// Turns raw Python stderr into something a beginner can act on:
//   * classify the error into a big-picture category
//   * parse the traceback into clickable frames (file / line / code line)
//   * build a structured "error report" used by TracebackViewer and ErrorPanel
//
// This is deterministic and fully offline: it reads the stderr text plus the
// code/files the learner is currently looking at. It never calls an API and
// never guesses answers — the original traceback is always preserved.

import { isTimeout, isConnectionError, errorKindEntry, extractErrorLine } from './errorExplanations'

export const ERROR_CATEGORIES = {
  SYNTAX: 'syntax',
  RUNTIME: 'runtime',
  LOGICAL: 'logical',
  ENVIRONMENT: 'environment',
}

export const CATEGORY_LABELS = {
  syntax: 'Syntax error',
  runtime: 'Runtime error',
  logical: 'Logical error',
  environment: 'Environment error',
}

export const CATEGORY_ICONS = {
  syntax: '{}',
  runtime: '✕',
  logical: '≈',
  environment: '⊘',
}

// Python errors that mean the code could not be parsed at all.
const SYNTAX_KINDS = new Set(['SyntaxError', 'IndentationError', 'TabError'])

// Errors that come from the machine/resource the program relies on, not from
// the learner's logic itself.
const ENVIRONMENT_KINDS = new Set([
  'FileNotFoundError',
  'PermissionError',
  'OSError',
  'ImportError',
  'ModuleNotFoundError',
  'ConnectionError',
  'Timeout',
])

/**
 * Classify an error kind into syntax / runtime / environment (logical errors
 * do NOT crash, so they never come from stderr — components decide those).
 */
export function classifyErrorKind(kind) {
  if (!kind) return null
  if (SYNTAX_KINDS.has(kind)) return ERROR_CATEGORIES.SYNTAX
  if (ENVIRONMENT_KINDS.has(kind)) return ERROR_CATEGORIES.ENVIRONMENT
  return ERROR_CATEGORIES.RUNTIME
}

/**
 * Extract { kind, message } from a stderr blob. Handles Timeout and
 * connection failures (which have no Python exception line) too.
 */
export function extractError(stderr) {
  const raw = String(stderr || '')
  if (isTimeout(raw)) {
    return { kind: 'Timeout', message: 'The program ran longer than the time limit and was stopped.' }
  }
  const found = extractErrorLine(raw)
  if (found) return { kind: found.kind, message: found.message }
  if (isConnectionError(raw)) {
    return { kind: 'ConnectionError', message: 'Python execution service is not connected, so the program never ran.' }
  }
  return { kind: null, message: raw.trim() || null }
}

/**
 * Parse a Python traceback into frame objects.
 * @param {string} stderr
 * @returns {{ frames: Array<{file:string,line:number,function:string|null,code:string|null,caret:string|null}>, location: {file:string,line:number}|null }}
 */
export function parseTraceback(stderr) {
  const raw = String(stderr || '')
  const lines = raw.split(/\r?\n/)
  const frames = []

  for (let i = 0; i < lines.length; i++) {
    const frameMatch = lines[i].match(/^\s*File "([^"]+)", line (\d+)(?:, in (.+))?$/)
    if (!frameMatch) continue
    const frame = {
      file: frameMatch[1],
      line: parseInt(frameMatch[2], 10),
      function: frameMatch[3] || null,
      code: null,
      caret: null,
    }
    const next = lines[i + 1]
    if (
      next !== undefined &&
      !/^\s*File\s*"/.test(next) &&
      !/^\s*[~^]+\s*$/.test(next) &&
      !/^\s*[A-Za-z_][\w.]*(Error|Exception):/.test(next)
    ) {
      frame.code = next.slice(1) // Python indents the source line by one space
      const caretLine = lines[i + 2]
      if (caretLine && /^\s*[~^]+\s*$/.test(caretLine)) {
        frame.caret = caretLine
      }
    }
    frames.push(frame)
  }

  const location = frames.length > 0 ? { file: frames[frames.length - 1].file, line: frames[frames.length - 1].line } : null
  return { frames, location }
}

/**
 * Look up the source code for a frame using the learner's current code/files.
 * `code` is the currently-visible single-file program; `files` is an optional
 * { path: content } map (multi-file workspace). Temp execution paths are
 * matched by basename so workspace tracebacks jump to the real project file.
 */
export function resolveFrameCode(frame, code = '', files = null) {
  const key = frame.file
  const exact = (fn) => {
    if (!key) return null
    const normalized = String(key).replace(/\\/g, '/')
    if (normalized !== '<string>' && normalized !== '<stdin>' && normalized !== 'stdin') {
      const content = fn(normalized)
      if (typeof content === 'string') {
        const lines = content.split('\n')
        return lines[frame.line - 1] ?? null
      }
      // Fall back to basename matching (temp paths in runFiles).
      const base = normalized.split('/').pop()
      for (const filePath of Object.keys(files || {})) {
        const candidate = String(filePath).replace(/\\/g, '/')
        if (candidate.split('/').pop() === base) {
          const content = fn(candidate)
          if (typeof content === 'string') {
            const lines = content.split('\n')
            return lines[frame.line - 1] ?? null
          }
        }
      }
    }
    return null
  }
  const resolved = exact((p) => (files ? files[p] : undefined))
  if (resolved !== null) return resolved
  if (typeof code === 'string' && code.length > 0) {
    const lines = code.split('\n')
    return lines[frame.line - 1] ?? null
  }
  return null
}

/**
 * Build a complete, beginner-oriented error report from raw stderr.
 *
 * @param {string} stderr raw stderr from the execution service
 * @param {{ code?: string, files?: object }} [options]
 * @returns {{
 *   ok: boolean,
 *   category: string|null,
 *   kind: string|null,
 *   message: string|null,
 *   frames: Array<{file,line,function,code,caret}>,
 *   location: {file,line}|null,
 *   title: string,
 *   text: string,
 *   causes: string[],
 *   tips: string[],
 *   topics: string[],
 *   lessons: string[],
 *   example: string|null,
 *   original: string,
 *   timeout: boolean,
 *   notConnected: boolean,
 * }}
 */
export function buildErrorReport(stderr, options = {}) {
  const raw = String(stderr || '')
  const code = options.code || ''
  const files = options.files || null
  const parsed = parseTraceback(raw)
  const extracted = extractError(raw)
  const kind = extracted?.kind || null
  const category = classifyErrorKind(kind)
  const entry = kind ? errorKindEntry(kind) : null

  const frames = parsed.frames.map((frame) => ({
    ...frame,
    // Prefer the LIVE source line (unlike the traceback's copy it reflects
    // exactly what the learner is looking at now); the stderr copy is the
    // fallback when the source is not available.
    code: resolveFrameCode(frame, code, files) ?? frame.code ?? null,
  }))

  return {
    ok: false,
    category,
    kind,
    message: extracted?.message || raw.trim() || null,
    frames,
    location: parsed.location,
    title: entry ? entry.title : 'The program raised an error',
    text: entry
      ? entry.text
      : 'The program printed an error a beginner-friendly explanation is not written for yet. Read the message carefully and check the line it points at.',
    causes: null,
    tips: null,
    topics: null,
    lessons: null,
    example: null,
    original: raw,
    timeout: isTimeout(raw),
    notConnected: isConnectionError(raw),
  }
}

export default buildErrorReport