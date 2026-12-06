// Local persistence service.
// All user data lives in the browser's LocalStorage so the app works fully
// offline with no account and no cloud dependency.

const STORAGE_KEY = 'pythonnexus:state:v1'

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}

export function readSetting(key, fallback) {
  try {
    const value = window.localStorage.getItem(`pythonnexus:setting:${key}`)
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}

export function writeSetting(key, value) {
  try {
    window.localStorage.setItem(`pythonnexus:setting:${key}`, value)
  } catch {
    // ignore storage errors
  }
}

export function buildExportPayload(state) {
  try {
    return JSON.stringify(
      {
        app: 'pythonnexus',
        format: 1,
        exportedAt: new Date().toISOString(),
        state,
      },
      null,
      2,
    )
  } catch {
    return null
  }
}

// Accepts either the current export envelope ({ app, format, state }) or a
// bare saved-state object. Returns null when the payload is not progress data.
export function parseImportPayload(text) {
  try {
    const parsed = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const state = parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state) ? parsed.state : parsed
    if (typeof state.xp !== 'number' && !('completedLessons' in state)) return null
    return state
  } catch {
    return null
  }
}