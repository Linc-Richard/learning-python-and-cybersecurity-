// ============================================================
// Workspace handoff.
//
// Lessons, exercises and projects need to open the coding workspace with
// specific files already in place. Passing a starter program through route
// params would bloat the URL (and hit length limits with a whole project), so
// the payload is staged here and collected once when the workspace mounts.
//
// This is deliberately a one-shot handoff: if the learner navigates away and
// comes back, their own files are what they should see, not a re-seeded copy.
// ============================================================

let pending = null

/**
 * @param {object} payload
 * @param {Record<string,string>} [payload.files] path -> contents
 * @param {string[]} [payload.dirs] folders to create
 * @param {string} [payload.entry] path "Run Project" should execute
 * @param {string} [payload.open] file to open and focus
 * @param {object} [payload.exercise] { id, title, ... } grading context
 * @param {string} [payload.source] where the request came from, for the banner
 */
export function stageWorkspaceHandoff(payload) {
  pending = payload && typeof payload === 'object' ? payload : null
}

/** Read and clear the staged payload. Returns null when there is none. */
export function takeWorkspaceHandoff() {
  const payload = pending
  pending = null
  return payload
}

/** Peek without consuming, for tests. */
export function peekWorkspaceHandoff() {
  return pending
}

export function clearWorkspaceHandoff() {
  pending = null
}

export default { stageWorkspaceHandoff, takeWorkspaceHandoff, clearWorkspaceHandoff }
