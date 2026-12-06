// Project catalog combiner.
//
// The catalog is built from two sources:
//   * beginner.js  — full hand-authored auto-graded projects (p01–p10)
//   * tracks.js    — compact higher-tier specs (p11–p36) expanded here into
//                    full project objects via expandTrackEntry().
//
// Everything downstream imports from this single entry point so the catalog
// is always the fully-expanded, sorted list.

import { BEGINNER_PROJECTS } from './beginner'
import { TRACK_ENTRIES } from './tracks'
import { DEBUGGING_PROJECTS } from './debugging'
import { REALWORLD_PROJECT_ENTRIES } from './realworld'
import { CYBER_PROJECT_ENTRIES } from './cyber'
import { WEB_PROJECT_ENTRIES } from './web'
import { DATA_PROJECT_ENTRIES } from './data'
import {
  TIERS,
  TIER_DEFAULTS,
  defaultMain,
  expandTrackEntry,
  buildReadme,
  resolveProjectFiles,
  projectPercent,
  checkProjectUnlock,
} from './builder'

const HIGHER_TIER_PROJECTS = TRACK_ENTRIES.map(expandTrackEntry)

// Academy tracks (Sections 8–9: Real-World Python + Cybersecurity Academy,
// Web Development Academy, Data Analysis Academy). These are resolved through
// PROJECT_INDEX so the ProjectWorkspace can open them, but they stay out of
// ALL_PROJECTS / ALL_PROJECTS_WITH_DEBUG so the original 36 / 42 catalog
// counts are untouched.
export const ACADEMY_PROJECTS = [
  ...REALWORLD_PROJECT_ENTRIES.map(expandTrackEntry),
  ...CYBER_PROJECT_ENTRIES.map(expandTrackEntry),
  ...WEB_PROJECT_ENTRIES.map(expandTrackEntry),
  ...DATA_PROJECT_ENTRIES.map(expandTrackEntry),
]

// Beginner projects are hand-authored without the shared tier metadata; fill
// in the missing defaults so every catalog object has a consistent shape.
function withTierDefaults(project) {
  const defaults = TIER_DEFAULTS[project.tier]
  return {
    ...project,
    xp: project.xp || defaults.xp,
    difficulty: project.difficulty || defaults.difficulty,
    estimatedTime: project.estimatedTime || defaults.estimatedTime,
  }
}

/**
 * Every project in the main catalog, ordered beginner → professional.
 * Debugging projects live in a separate bucket so the 36-project catalog is
 * unchanged; they are resolved through the same index for the workspace.
 */
export const ALL_PROJECTS = [
  ...BEGINNER_PROJECTS.map(withTierDefaults),
  ...HIGHER_TIER_PROJECTS,
]

/** Debugging Lab projects: broken applications built with the project system. */
export { DEBUGGING_PROJECTS }

/** Catalog + debugging projects, used by the Debugging Lab UI. */
export const ALL_PROJECTS_WITH_DEBUG = [...ALL_PROJECTS, ...DEBUGGING_PROJECTS]

/** Catalog + debugging + academy projects, used to build the lookup index. */
export const ACADEMY_INDEX_PROJECTS = [...ALL_PROJECTS_WITH_DEBUG, ...ACADEMY_PROJECTS]

/** Map from project id → full project object (includes debugging + academy projects). */
export const PROJECT_INDEX = ACADEMY_INDEX_PROJECTS.reduce((acc, project) => {
  acc[project.id] = project
  return acc
}, {})

export function projectById(id) {
  return PROJECT_INDEX[id] || null
}

export function projectsByTier(tier) {
  return ALL_PROJECTS.filter((p) => p.tier === tier)
}

export const TOTAL_PROJECTS = ALL_PROJECTS.length

export {
  TIERS,
  TIER_DEFAULTS,
  defaultMain,
  expandTrackEntry,
  buildReadme,
  resolveProjectFiles,
  projectPercent,
  checkProjectUnlock,
}

export default {
  ALL_PROJECTS,
  ALL_PROJECTS_WITH_DEBUG,
  ACADEMY_PROJECTS,
  DEBUGGING_PROJECTS,
  projectById,
  projectsByTier,
  PROJECT_INDEX,
}