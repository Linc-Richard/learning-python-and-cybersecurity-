// XP thresholds for each level (1-indexed by position).
// level 1 starts at 0 XP. LEVEL_XP[i] is the XP required to REACH level i+1.
export const LEVEL_XP = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3300, 5100]

export const MAX_LEVEL = LEVEL_XP.length

/**
 * Given total XP, return level info:
 *   level    - current level (1-based)
 *   current  - XP earned inside the current level
 *   needed   - XP needed to finish the current level
 *   progress - 0-100 percentage toward the next level
 *   maxed    - true when the highest level has been reached
 */
export function getLevelInfo(xp) {
  if (!Number.isFinite(xp) || xp < 0) xp = 0

  let level = 1
  for (let i = 0; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1
  }

  if (level >= MAX_LEVEL) {
    const needed = LEVEL_XP[MAX_LEVEL - 1]
    return {
      level: MAX_LEVEL,
      current: needed,
      needed,
      progress: 100,
      maxed: true,
    }
  }

  const currentBase = LEVEL_XP[level - 1]
  const nextBase = LEVEL_XP[level]
  const progress = Math.round(((xp - currentBase) / (nextBase - currentBase)) * 100)
  return {
    level,
    current: xp - currentBase,
    needed: nextBase - currentBase,
    progress,
    maxed: false,
  }
}

// Reward constants
export const XP = {
  lesson: 50,
  miniChallenge: 30,
  project: 0, // filled from project data
}