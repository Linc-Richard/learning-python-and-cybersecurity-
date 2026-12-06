// Grading helpers for the Cybersecurity Academy.
//
// Two families of checks:
//   1. choice questions (challenges, quizzes) — compare the selected option
//      id against the question's `answer`.
//   2. terminal drills — free-text answers verified against an expected
//      value, normalized so whitespace/formatting differences do not cause
//      false failures.
// Nothing here runs code or touches the network.

/** True when the selected option id matches the question's answer. */
export function gradeChoice(question, selectedId) {
  if (!question) return false
  return String(selectedId).trim() === String(question.answer).trim()
}

/** Return the id of the correct option (used to reveal solutions). */
export function correctOptionId(question) {
  if (!question || !Array.isArray(question.options)) return null
  const match = question.options.find((o) => String(o.id).trim() === String(question.answer).trim())
  return match ? match.id : null
}

/** Collapse case and whitespace so answers compare forgivingly. */
export function normalizeAnswer(value) {
  return String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

/** Grade a free-text terminal-drill answer. Accepts exact or list of values. */
export function gradeDrill(answer, expected) {
  const given = normalizeAnswer(answer)
  if (!given) return false
  if (Array.isArray(expected)) return expected.some((e) => normalizeAnswer(e) === given)
  return normalizeAnswer(expected) === given
}

/** Count lines matching a string (plain substring, case-sensitive) in some lines array. */
export function countLines(lines, needle) {
  return (lines || []).filter((line) => String(line).includes(needle)).length
}

/**
 * Extract visible counts from a terminal session's output for a drill.
 * `runAll` is a list of { line, lines } results; merge them and count.
 */
export function mergeLineCounts(results, needle) {
  const all = (results || []).flatMap((r) => r.lines || [])
  return countLines(all, needle)
}