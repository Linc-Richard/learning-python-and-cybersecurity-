// Cybersecurity Academy data barrel.
//
// Aggregates the Part A (Real-World Python) and Part B (Cybersecurity)
// datasets used by the Cybersecurity page and the smoke tests.

export * from './commands'
export * from './lessons'
export * from './realworld'
export * from './roadmap'
export * from './labs'
export * from './challenges'
export * from './tools'
export * from './careers'

import { SEC_LESSONS, secLessonsByStage, secLessonById } from './lessons'
import { RW_UNITS, RW_LESSONS, rwUnitById, rwLessonById } from './realworld'

export const CYBER_LESSONS_ALL = SEC_LESSONS
export const RW_LESSONS_ALL = RW_LESSONS

/**
 * Subset helpers used by the hub and the Progress page.
 * `stage` groups follow the learning roadmap; `rw` maps to the eight
 * Real-World Python units.
 */
export function lessonsForStage(stage) {
  return secLessonsByStage(stage)
}

export function lessonsForUnit(unitId) {
  const unit = rwUnitById(unitId)
  return unit ? unit.lessons : []
}

export function cyberLessonById(id) {
  if (id && id.startsWith('rw-')) return rwLessonById(id)
  return secLessonById(id)
}

export { secLessonsByStage, secLessonById, rwUnitById, rwLessonById }

export const SEC_ACADEMY_STATS = {
  secLessonCount: SEC_LESSONS.length,
  rwLessonCount: RW_LESSONS.length,
  rwUnitCount: RW_UNITS.length,
}