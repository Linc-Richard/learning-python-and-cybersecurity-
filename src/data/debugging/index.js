// Debugging data combiner — single entry point for the Debugging Lab.
// Re-exports the error library, the challenges and small lookup helpers.

import { DEBUG_CHALLENGES, DEBUG_LEVELS } from './challenges'
import { ERROR_LIBRARY, ERROR_LIBRARY_INDEX, LOGICAL_ENTRY, libraryEntryForKind } from './library'

export const ALL_DEBUG_CHALLENGES = DEBUG_CHALLENGES

export const CHALLENGE_INDEX = DEBUG_CHALLENGES.reduce((acc, c) => {
  acc[c.id] = c
  return acc
}, {})

export function challengeById(id) {
  return CHALLENGE_INDEX[id] || null
}

export function challengesByLevel(level) {
  return DEBUG_CHALLENGES.filter((c) => c.level === level)
}

export function challengesByMode(mode) {
  return DEBUG_CHALLENGES.filter((c) => c.mode === mode)
}

export { DEBUG_LEVELS, ERROR_LIBRARY, ERROR_LIBRARY_INDEX, LOGICAL_ENTRY, libraryEntryForKind }

/**
 * Deterministic daily-debug pick.
 *
 * Non-farming rules:
 *   * one challenge per calendar day (date string is the key)
 *   * rotates through the whole pool by day number so every challenge shows up
 *   * a challenge already completed is skipped first, falling back to rotation
 */
export function pickDailyDebugChallenge(state, todayStr, allChallenges = DEBUG_CHALLENGES) {
  const current = state.dailyDebug
  if (current && current.date === todayStr) {
    if (current.done) return null
    const saved = challengeById(current.challengeId)
    return saved || null
  }

  const dayNum = parseInt(todayStr.replace(/-/g, ''), 10)
  const completed = state.debugCompleted || {}
  const open = allChallenges.filter((c) => !completed[c.id])
  const pool = open.length > 0 ? open : allChallenges
  const index = dayNum % pool.length
  return pool[index] || null
}

export default {
  ALL_DEBUG_CHALLENGES,
  challengeById,
  challengesByLevel,
  challengesByMode,
  DEBUG_LEVELS,
  ERROR_LIBRARY,
  libraryEntryForKind,
  pickDailyDebugChallenge,
}