// ============================================================
// Lightweight Python diagnostics for the coding workspace.
//
// This is deliberately NOT a Python parser and does not pretend to be one.
// It is a fast, dependency-free set of regular checks that catch the mistakes
// beginners actually make, so the Problems panel has something useful while
// typing — before you press Run and find out the hard way.
//
// What it is NOT:
//   * Not a linter. It will miss real problems.
//   * Not a type checker. No type inference of any kind.
//   * Not a duplicate of the graders. exerciseChecker/projectRunner/testRunner
//     verify that an answer satisfies a lesson; this only reads the source.
//
// Everything here is advisory. The authoritative feedback is still real
// execution: run the program and read the traceback. Severity vocabulary is
// borrowed from errorClassifier so a problem and a runtime error look the same
// in the UI.
// ============================================================

import { CATEGORY_LABELS } from './errorClassifier'
import { normalizePath, isPythonFile } from './workspaceFiles'

export const SEVERITY = {
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
}

export const SEVERITY_RANK = { error: 0, warning: 1, info: 2 }

/** A stable id so React keys and dedupe work. */
function pid(rule, file, line, column) {
  return `${rule}:${file || '-'}:${line}:${column || 0}`
}

function problem(rule, severity, category, file, line, column, message, hint) {
  return {
    id: pid(rule, file, line, column),
    rule,
    severity,
    category,
    categoryLabel: CATEGORY_LABELS[category] || category,
    file: file || null,
    line,
    column,
    message,
    hint: hint || null,
    source: 'lint',
  }
}

// ---------------------------------------------------------------- utilities

/**
 * Reduce a source file to "logical" analysis data.
 *
 *   lines    raw source lines
 *   code     lines with comments and string bodies blanked out (same length),
 *            so bracket checks are not fooled by them
 *   indent   leading-whitespace width per line, with blank lines normalised to
 *            the enclosing block so indentation checks work on the logical grid
 *   blank    true for blank / comment-only lines, which carry no indentation
 *   inTriple when the file ends inside an unterminated triple-quoted block
 *
 * `indent` is computed over the LOGICAL line, not the raw line: blank and
 * comment lines take the width of the next real line. Without that, the blank
 * line between two functions would look like a dedent to column 0 and every
 * file would report a bogus indentation error.
 */
export function scanSource(source) {
  const lines = String(source == null ? '' : source).split('\n')
  const code = []
  const rawIndent = []
  const blank = []
  const openQuote = []
  let triple = null

  for (const raw of lines) {
    const line = raw.replace(/\r$/, '')

    if (triple) {
      code.push('')
      rawIndent.push(0)
      blank.push(true)
      openQuote.push(false)
      if (line.includes(triple)) {
        // A closing delimiter ends the block; anything after it is real code.
        const after = line.slice(line.indexOf(triple) + 3)
        code[code.length - 1] = after.replace(/[^\S]/g, ' ')
        triple = null
      }
      continue
    }

    let blanked = line
    const commentAt = commentIndex(line)
    if (commentAt >= 0) blanked = blanked.slice(0, commentAt)

    const tripleAt = tripleQuoteStart(blanked)
    if (tripleAt >= 0) {
      triple = blanked.slice(tripleAt, tripleAt + 3)
      blanked = blanked.slice(0, tripleAt) + ' '.repeat(blanked.length - tripleAt)
      // Reported separately via `inTriple`, so do not also treat this line as a
      // single-line unterminated string.
      openQuote.push(false)
    } else {
      const result = blankStringSpans(blanked)
      blanked = result.text
      openQuote.push(result.unclosed)
    }

    code.push(blanked)
    rawIndent.push(leadingWidth(line.match(/^[ \t]*/)[0]))
    blank.push(!code[code.length - 1].trim())
  }

  // Normalise blank lines onto the logical grid.
  const indent = rawIndent.slice()
  for (let i = 0; i < lines.length; i += 1) {
    if (!blank[i]) continue
    let next = null
    for (let j = i + 1; j < lines.length; j += 1) {
      if (!blank[j]) {
        next = rawIndent[j]
        break
      }
    }
    indent[i] = next === null ? (i > 0 ? indent[i - 1] : 0) : next
  }

  return { lines, code, indent, blank, openQuote, inTriple: triple }
}

function leadingWidth(leading) {
  let width = 0
  for (const ch of leading) width += ch === '\t' ? 8 - (width % 8) : 1
  return width
}

/** Index of the first `#` that begins a comment, or -1. Quote-aware. */
function commentIndex(line) {
  let quote = null
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quote) {
      if (ch === '\\') {
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '#') return i
  }
  return -1
}

/**
 * Index at which a triple-quote block opens, or -1.
 * Distinguishes a real `"""` delimiter from a run of single quotes such as
 * `''` or the tail of `'a'`.
 */
function tripleQuoteStart(line) {
  for (let i = 0; i + 2 < line.length; i += 1) {
    const three = line.slice(i, i + 3)
    if (three !== '"""' && three !== "'''") continue
    let before = 0
    while (i - before - 1 >= 0 && line[i - before - 1] === three[0]) before += 1
    if (before > 0) continue
    const closes = line.indexOf(three, i + 3)
    if (closes === -1) return i
    i = closes + 2
  }
  return -1
}

/** Blank the contents of quoted spans with spaces, preserving length. */
function blankStringSpans(line) {
  let out = ''
  let quote = null
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quote) {
      if (ch === '\\') {
        out += '  '
        i += 1
        continue
      }
      if (ch === quote) {
        quote = null
        out += ch
        continue
      }
      out += ' '
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      out += ch
      continue
    }
    out += ch
  }
  return { text: out, unclosed: quote !== null }
}

// ------------------------------------------------------------------- rules

const HEADER_KEYWORDS = /^(def|class|if|elif|for|while|with|try|except|finally)\b/
/** Python's conventional indent step, used by the indentation checker. */
const INDENT_STEP = 4
const BUILTIN_NAMES = new Set([
  'abs', 'all', 'any', 'bin', 'bool', 'bytearray', 'bytes', 'callable', 'chr',
  'classmethod', 'compile', 'complex', 'delattr', 'dict', 'dir', 'divmod',
  'enumerate', 'eval', 'exec', 'filter', 'float', 'format', 'frozenset',
  'getattr', 'globals', 'hasattr', 'hash', 'help', 'hex', 'id', 'input',
  'int', 'isinstance', 'issubclass', 'iter', 'len', 'list', 'locals', 'map',
  'max', 'memoryview', 'min', 'next', 'object', 'oct', 'open', 'ord', 'pow',
  'print', 'property', 'range', 'repr', 'reversed', 'round', 'set', 'setattr',
  'slice', 'sorted', 'staticmethod', 'str', 'sum', 'super', 'tuple', 'type',
  'vars', 'zip',
])

/** Modules that ship with Python — an import of these never needs a workspace file. */
const STDLIB_HINTS = new Set([
  'abc', 'argparse', 'array', 'ast', 'asyncio', 'base64', 'bisect', 'calendar',
  'collections', 'concurrent', 'copy', 'csv', 'dataclasses', 'datetime',
  'decimal', 'difflib', 'enum', 'fractions', 'functools', 'genericpath',
  'glob', 'gzip', 'hashlib', 'heapq', 'html', 'http', 'io', 'itertools', 'json',
  'keyword', 'logging', 'math', 'mimetypes', 'multiprocessing', 'operator',
  'os', 'pathlib', 'pickle', 'platform', 'pprint', 'queue', 'random', 're',
  'secrets', 'shlex', 'shutil', 'socket', 'sqlite3', 'statistics', 'string',
  'subprocess', 'sys', 'tempfile', 'textwrap', 'threading', 'time', 'timeit',
  'tkinter', 'traceback', 'types', 'typing', 'unicodedata', 'unittest', 'urllib',
  'uuid', 'warnings', 'weakref', 'webbrowser', 'xml', 'zipfile',
])

function stdlibModule(name) {
  return STDLIB_HINTS.has(name) || name.startsWith('_')
}

function checkBrackets(scan, file, out) {
  const pairs = { ')': '(', ']': '[', '}': '{' }
  const stack = []
  for (let i = 0; i < scan.code.length; i += 1) {
    const line = scan.code[i]
    for (let c = 0; c < line.length; c += 1) {
      const ch = line[c]
      if (ch === '(' || ch === '[' || ch === '{') stack.push({ ch, line: i + 1, col: c + 1 })
      else if (pairs[ch]) {
        const top = stack.pop()
        if (!top) {
          out.push(
            problem(
              'bracket-unmatched-close',
              SEVERITY.ERROR,
              'syntax',
              file,
              i + 1,
              c + 1,
              `Closing "${ch}" has no matching "${pairs[ch]}".`,
              `Add a "${pairs[ch]}" before this, or delete the extra "${ch}".`,
            ),
          )
        } else if (top.ch !== pairs[ch]) {
          out.push(
            problem(
              'bracket-mismatch',
              SEVERITY.ERROR,
              'syntax',
              file,
              i + 1,
              c + 1,
              `Closing "${ch}" does not match the "${top.ch}" opened on line ${top.line}.`,
              `Close the "${top.ch}" on line ${top.line} first.`,
            ),
          )
        }
      }
    }
  }
  for (const left of stack) {
    out.push(
      problem(
        'bracket-unclosed',
        SEVERITY.ERROR,
        'syntax',
        file,
        left.line,
        left.col,
        `"${left.ch}" was never closed.`,
        `Add a matching closing bracket on this line.`,
      ),
    )
  }
}

/**
 * Flag a line whose indentation does not correspond to any block.
 *
 * The set of legal indentation widths grows by one step whenever a block
 * header (`if x:`) opens a suite, and shrinks back when a line returns to a
 * previously seen width. A non-blank line at a width that was never opened is
 * an IndentationError in real Python, so reporting it here is accurate rather
 * than heuristic.
 */
function checkIndentation(scan, file, out) {
  let sawTab = false
  let sawSpace = false
  for (const raw of scan.lines) {
    const leading = raw.replace(/\r$/, '').match(/^[ \t]*/)[0]
    if (!leading) continue
    if (leading.includes('\t')) sawTab = true
    if (leading.includes(' ')) sawSpace = true
  }
  if (sawTab && sawSpace) {
    const line = scan.lines.findIndex((l) => /^[ \t]*\t/.test(l)) + 1
    out.push(
      problem(
        'indent-mixed-tabs',
        SEVERITY.ERROR,
        'syntax',
        file,
        line || 1,
        1,
        'This file mixes tabs and spaces for indentation.',
        'Pick one style and use it everywhere. Spaces are the safer choice in Python.',
      ),
    )
  }

  const opened = new Set([0])
  const reported = new Set()
  for (let i = 0; i < scan.code.length; i += 1) {
    if (scan.blank[i]) continue
    const trimmed = scan.code[i].trimEnd()
    if (trimmed.endsWith(':')) opened.add(scan.indent[i] + INDENT_STEP)
    const width = scan.indent[i]
    if (opened.has(width) || width % INDENT_STEP === 0) continue
    if (reported.has(width)) continue
    reported.add(width)
    out.push(
      problem(
        'indent-unexpected',
        SEVERITY.WARNING,
        'logical',
        file,
        i + 1,
        width + 1,
        `This line is indented ${width} spaces, which does not line up with any block above it.`,
        `Python allows any consistent indent, but ${INDENT_STEP} spaces per level is the norm and what the rest of your code should use.`,
      ),
    )
  }
}

function checkHeaders(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i].trimEnd()
    if (!code.trim()) continue
    if (!HEADER_KEYWORDS.test(code.trim())) continue
    // `if x: y = 1` and `def f(): pass` are legal one-liners.
    if (code.trimEnd().endsWith(':')) continue
    const inlineColon = /:\s*\S/.test(code)
    if (inlineColon) continue
    out.push(
      problem(
        'header-missing-colon',
        SEVERITY.ERROR,
        'syntax',
        file,
        i + 1,
        scan.code[i].length,
        `This "${code.trim().split(/\s+/)[0]}" line is missing a colon at the end.`,
        'Python needs a ":" to start a block, e.g. "if x:".',
      ),
    )
  }
}

function checkTripleQuote(scan, file, out) {
  if (scan.inTriple) {
    out.push(
      problem(
        'string-unterminated',
        SEVERITY.ERROR,
        'syntax',
        file,
        scan.lines.length,
        1,
        `This ${scan.inTriple} string is never closed.`,
        'Add the matching closing quotes, or use a normal "..." string on one line.',
      ),
    )
    return
  }
  // A plain "..." or '...' that never closes on its line.
  for (let i = 0; i < scan.code.length; i += 1) {
    if (!scan.openQuote[i] || scan.blank[i]) continue
    out.push(
      problem(
        'string-unterminated',
        SEVERITY.ERROR,
        'syntax',
        file,
        i + 1,
        1,
        'This string is missing its closing quote.',
        'Add the matching quote at the end, or start a triple-quoted block ("""...""") to span lines.',
      ),
    )
  }
}

function checkComparisons(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    const trimmed = code.trim()
    if (!trimmed) continue
    const offset = code.length - code.trimStart().length

    if (checkAssignmentInCondition(code, trimmed)) {
      out.push(
        problem(
          'assign-in-condition',
          SEVERITY.ERROR,
          'syntax',
          file,
          i + 1,
          offset + trimmed.indexOf('=') + 1,
          'This looks like an assignment inside a condition.',
          'Use "==" to compare. A single "=" assigns and is not allowed here.',
        ),
      )
    }

    if (/[!=]=\s*None\b/.test(trimmed) || /\bNone\s*[!=]=/.test(trimmed)) {
      out.push(
        problem(
          'none-comparison',
          SEVERITY.WARNING,
          'logical',
          file,
          i + 1,
          offset + 1,
          'Compare None with "is", not "==" or "!=".',
          'Write "if value is None:" — it is clearer and always correct.',
        ),
      )
    }

    if (/\bis\s+(-?\d+|\d)/.test(trimmed) || /\bis\s+(['"])/.test(trimmed)) {
      out.push(
        problem(
          'identity-on-literal',
          SEVERITY.WARNING,
          'logical',
          file,
          i + 1,
          offset + 1,
          '"is" should be used with None, True or False — not with numbers or strings.',
          'Use "==" to compare values, or "is None" to check for None.',
        ),
      )
    }
  }
}

/**
 * True when an `if`/`while` condition uses a bare `=` instead of a comparison.
 *
 * A one-liner such as `if x: y = 1` assigns in the BODY, which is legal, so the
 * `=` only counts when it appears before the header's colon.
 */
function checkAssignmentInCondition(code, trimmed) {
  const keyword = trimmed.match(/^(if|while)\b/)
  if (!keyword) return false
  const rest = code.slice(keyword[0].length)
  const colon = rest.indexOf(':')
  const match = rest.match(/[^=!<>+\-*/%&|^]=[^=]/)
  if (!match) return false
  const equalsAt = match.index + 1
  if (colon >= 0 && colon < equalsAt) return false
  return true
}

function checkBuiltinShadowing(scan, file, out) {
  const seen = new Set()
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    const match = code.match(/^\s*(?:def|class)\s+([A-Za-z_]\w*)/) || code.match(/^([A-Za-z_]\w*)\s*(?::[^=]*)?=[^=]/)
    if (!match) continue
    const name = match[1]
    if (!BUILTIN_NAMES.has(name) || seen.has(name)) continue
    seen.add(name)
    out.push(
      problem(
        'builtin-shadowed',
        SEVERITY.WARNING,
        'logical',
        file,
        i + 1,
        code.indexOf(name) + 1,
        `"${name}" is a Python built-in and this shadows it.`,
        `Rename your variable, or use a built-in you have not overridden. Python's ${name}() is now unreachable in this file.`,
      ),
    )
  }
}

/**
 * Flag the mixed `import a, b import c` form, which is almost always a typo.
 * Only the `import` form can be mixed — `from os import path` and
 * `import os.path as p` are both correct and must not be flagged.
 */
function checkImportForm(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    if (!/^\s*import\s+\S+\s+import\s/.test(code)) continue
    out.push(
      problem(
        'import-form',
        SEVERITY.WARNING,
        'syntax',
        file,
        i + 1,
        code.length,
        'This import mixes two forms and is likely a typo.',
        'Use either "import module" or "from module import thing", not both.',
      ),
    )
  }
}

function checkMutableDefault(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    const match = code.match(/^\s*def\s+\w+\s*\(([^)]*)\)/)
    if (!match) continue
    const params = match[1]
    for (const part of params.split(',')) {
      const def = part.match(/^\s*\w+\s*=\s*(\[\]|\{\}|set\(\))\s*$/)
      if (!def) continue
      out.push(
        problem(
          'mutable-default',
          SEVERITY.WARNING,
          'runtime',
          file,
          i + 1,
          code.indexOf(part.trim()) + 1,
          `A mutable value (${def[1]}) is used as a default argument.`,
          'Use None instead and create the value inside the function, or the list will be shared between calls.',
        ),
      )
    }
  }
}

function checkReturnValueIgnored(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    const match = code.match(/^\s*(\w+)\s*=\s*[\w.]+\.(sort|append|extend|insert|remove|pop|clear|update|add)\s*\(/)
    if (!match) continue
    out.push(
      problem(
        'none-assigned',
        SEVERITY.ERROR,
        'runtime',
        file,
        i + 1,
        code.indexOf(match[1]) + 1,
        `.${match[2]}() returns None, so "${match[1]}" becomes None.`,
        `Call it on its own — ${match[1]}.${match[2]}(...) — and do not assign the result.`,
      ),
    )
  }
}

function checkInputArithmetic(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    const match = code.match(/input\s*\([^)]*\)\s*([+\-*/%]|[<>]=?|\*\*)/)
    if (!match) continue
    out.push(
      problem(
        'input-is-text',
        SEVERITY.ERROR,
        'runtime',
        file,
        i + 1,
        code.indexOf(match[0]),
        'input() returns text, so it cannot be used in arithmetic.',
        'Wrap it: int(input(...)) or float(input(...)).',
      ),
    )
  }
}

function checkBareExcept(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    if (!/^\s*except\s*:/.test(code)) continue
    out.push(
      problem(
        'bare-except',
        SEVERITY.WARNING,
        'logical',
        file,
        i + 1,
        code.length,
        'A bare "except:" also catches KeyboardInterrupt and SystemExit.',
        'Catch the specific errors you expect, e.g. "except ValueError:".',
      ),
    )
  }
}

function checkFStringWithoutPlaceholder(scan, file, out) {
  const raw = scan.lines
  for (let i = 0; i < raw.length; i += 1) {
    const line = raw[i]
    const match = line.match(/\bf(["'])([^"']*)\1/)
    if (!match) continue
    if (match[2].includes('{')) continue
    out.push(
      problem(
        'fstring-empty',
        SEVERITY.INFO,
        'logical',
        file,
        i + 1,
        line.indexOf(match[0]) + 1,
        'This f-string has no {placeholder}, so the f prefix does nothing.',
        'Delete the "f" — or add something like {name} to interpolate.',
      ),
    )
  }
}

function checkInfiniteLoop(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i]
    if (!/^\s*while\s+True\s*:/.test(code)) continue
    const base = scan.indent[i]
    let hasBreak = false
    let hasExit = false
    for (let j = i + 1; j < scan.code.length; j += 1) {
      const inner = scan.code[j]
      if (!inner.trim()) continue
      if (scan.indent[j] <= base) break
      if (/^\s*break\b/.test(inner)) hasBreak = true
      if (/\b(input|sys\.exit|exit|quit|raise)\s*\(/.test(inner)) hasExit = true
    }
    if (!hasBreak && !hasExit) {
      out.push(
        problem(
          'infinite-loop',
          SEVERITY.WARNING,
          'logical',
          file,
          i + 1,
          code.indexOf('while') + 1,
          'This "while True:" loop has no break and nothing that can end it.',
          'Add a break, or a condition that can become false. Use Stop in the terminal if it hangs.',
        ),
      )
    }
  }
}

/**
 * Flag statements that can never run because the same block already returned,
 * raised, broke or continued.
 *
 * Only code at the SAME indent inside the SAME block is unreachable. Dedenting
 * out of the block (`return` in a function, then more module-level code) is
 * perfectly valid, and deeper code may still be reached via an earlier branch.
 */
function checkUnreachable(scan, file, out) {
  for (let i = 0; i < scan.code.length; i += 1) {
    if (scan.blank[i]) continue
    if (!/^\s*(return|raise|break|continue)\b/.test(scan.code[i])) continue
    const width = scan.indent[i]
    for (let j = i + 1; j < scan.code.length; j += 1) {
      if (scan.blank[j]) continue
      if (scan.indent[j] > width) continue
      if (scan.indent[j] < width) break
      out.push(
        problem(
          'unreachable',
          SEVERITY.INFO,
          'logical',
          file,
          j + 1,
          width + 1,
          'This line can never run: it follows a return, raise, break or continue in the same block.',
          'Move it above that line or delete it.',
        ),
      )
      break
    }
  }
}

function collectImports(scan) {
  const imports = []
  for (let i = 0; i < scan.code.length; i += 1) {
    const code = scan.code[i].trimEnd()
    const from = code.match(/^from\s+([A-Za-z_][\w.]*)\s+import\s+(.+)$/)
    if (from) {
      const names = from[2]
        .replace(/[()]/g, '')
        .split(',')
        .map((n) => n.split(/\s+as\s+/)[0].trim())
        .filter(Boolean)
      imports.push({ line: i + 1, module: from[1], names, form: 'from', column: 1 })
      continue
    }
    const plain = code.match(/^import\s+(.+)$/)
    if (plain) {
      const mods = plain[1].split(',').map((m) => m.trim().split(/\s+as\s+/)[0])
      for (const mod of mods) {
        if (mod) imports.push({ line: i + 1, module: mod, names: [mod.split('.')[0]], form: 'import', column: code.indexOf(mod) + 1 })
      }
    }
  }
  return imports
}

function checkImports(scan, file, knownModules, out) {
  const imports = collectImports(scan)
  // Only look for usages BELOW the import line, so `import x` never counts as
  // a use of `x` on the same line.
  let bodyStart = 0
  for (const entry of imports) {
    bodyStart = Math.max(bodyStart, entry.line)
  }
  const body = scan.code.slice(bodyStart).join('\n')

  for (const entry of imports) {
    const top = entry.module.split('.')[0]
    if (top === '__future__') continue
    const local = knownModules.has(top) || knownModules.has(`${top}.py`)

    if (!local && !stdlibModule(top)) {
      out.push(
        problem(
          'import-unresolved',
          SEVERITY.WARNING,
          'environment',
          file,
          entry.line,
          entry.column,
          `Cannot find a module named "${top}" in this workspace or in the standard library.`,
          `Create ${top}.py in the workspace, or check the spelling. Only the Python standard library and your workspace files can be imported.`,
        ),
      )
      continue
    }
    if (!local) continue

    for (const name of entry.names) {
      if (name === '*') continue
      const pattern = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
      if (pattern.test(body)) continue
      out.push(
        problem(
          'import-unused',
          SEVERITY.INFO,
          'logical',
          file,
          entry.line,
          entry.column,
          `"${name}" is imported but never used in this file.`,
          'Remove the import, or use the name somewhere below.',
        ),
      )
    }
  }
}

// -------------------------------------------------------------------- API

/**
 * Analyze one Python file.
 *
 * @param {string} path
 * @param {string} source
 * @param {{ knownModules?: Set<string> }} [options] module names that exist in
 *        the workspace, used for import resolution
 * @returns {Array<object>} problems sorted by position, worst first within a line
 */
export function analyzeFile(path, source, options = {}) {
  const safePath = normalizePath(path) || path || 'untitled.py'
  const out = []
  if (!isPythonFile(safePath)) return out

  const scan = scanSource(source)
  checkTripleQuote(scan, safePath, out)
  checkBrackets(scan, safePath, out)
  checkHeaders(scan, safePath, out)
  checkIndentation(scan, safePath, out)
  checkComparisons(scan, safePath, out)
  checkBuiltinShadowing(scan, safePath, out)
  checkImportForm(scan, safePath, out)
  checkMutableDefault(scan, safePath, out)
  checkReturnValueIgnored(scan, safePath, out)
  checkInputArithmetic(scan, safePath, out)
  checkBareExcept(scan, safePath, out)
  checkFStringWithoutPlaceholder(scan, safePath, out)
  checkInfiniteLoop(scan, safePath, out)
  checkUnreachable(scan, safePath, out)
  checkImports(scan, safePath, options.knownModules || new Set(), out)

  return sortProblems(out)
}

/**
 * Analyze a whole {path: content} workspace.
 * @param {Record<string,string>} files
 * @returns {Array<object>}
 */
export function analyzeWorkspace(files) {
  const known = new Set()
  for (const path of Object.keys(files || {})) {
    const base = path.split('/').pop()
    known.add(path)
    known.add(base)
    if (base.endsWith('.py')) known.add(base.slice(0, -3))
  }
  const out = []
  for (const [path, content] of Object.entries(files || {})) {
    if (!isPythonFile(path)) continue
    out.push(...analyzeFile(path, content, { knownModules: known }))
  }
  return sortProblems(out)
}

export function sortProblems(problems) {
  return [...(problems || [])].sort((a, b) => {
    const fileCmp = String(a.file || '').localeCompare(String(b.file || ''))
    if (fileCmp !== 0) return fileCmp
    if (a.line !== b.line) return a.line - b.line
    const sev = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]
    if (sev !== 0) return sev
    return (a.column || 0) - (b.column || 0)
  })
}

/**
 * Turn a runtime error report (from errorClassifier.buildErrorReport) into a
 * Problems entry, so a traceback appears in the same list as the lint hints.
 *
 * The frame's file is a temp sandbox path like `/tmp/pn-xyz/main.py`; it is
 * mapped back to the workspace path by basename.
 *
 * @param {object} report
 * @param {Record<string,string>} [files]
 * @returns {object|null}
 */
export function problemFromReport(report, files = {}) {
  if (!report || report.ok) return null
  const frame = report.location && report.frames && report.frames.length
    ? report.frames[report.frames.length - 1]
    : null

  let file = null
  let line = 1
  let column = 1
  if (frame) {
    line = Number(frame.line || 1)
    column = 1
    const rawBase = String(frame.file || '').replace(/\\/g, '/').split('/').pop()
    const match = Object.keys(files || {}).find(
      (key) => key === frame.file || key.replace(/\\/g, '/').split('/').pop() === rawBase,
    )
    file = match || null
  }

  return {
    id: pid('runtime', file, line, column),
    rule: 'runtime',
    severity: SEVERITY.ERROR,
    category: report.category || 'runtime',
    categoryLabel: CATEGORY_LABELS[report.category] || 'Runtime error',
    file,
    line,
    column,
    message: report.message || report.title || 'The program raised an error.',
    hint: report.kind ? `Python raised ${report.kind}.` : null,
    source: 'runtime',
  }
}

/** Counts for the Problems header. */
export function summarizeProblems(problems) {
  const counts = { error: 0, warning: 0, info: 0, total: 0 }
  for (const item of problems || []) {
    counts.total += 1
    if (counts[item.severity] !== undefined) counts[item.severity] += 1
  }
  return counts
}

/** Problems for one file only, in display order. */
export function problemsForFile(problems, path) {
  const safe = normalizePath(path) || path
  return (problems || []).filter((item) => item.file === safe)
}

export default {
  analyzeFile,
  analyzeWorkspace,
  problemFromReport,
  problemsForFile,
  summarizeProblems,
  scanSource,
  sortProblems,
  SEVERITY,
}