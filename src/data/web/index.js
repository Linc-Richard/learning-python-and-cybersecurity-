// Web Development Academy data barrel.
//
// Aggregates the roadmap, lessons, labs, challenges and careers used by the
// Web Academy page and the smoke tests.

export * from './roadmap'
export * from './lessons'
export * from './labs'
export * from './challenges'
export * from './careers'

import { WEB_LESSONS, webLessonsByStage, webLessonById, WEB_ACADEMY_STATS } from './lessons'
import { WEB_LABS, webLabById } from './labs'
import { WEB_CHALLENGES, webChallengeById } from './challenges'
import { WEB_CAREERS, webCareerById } from './careers'
import { WEB_ROADMAP_STAGES } from './roadmap'

export function webAcademyLessonById(id) {
  return webLessonById(id)
}

export const WEB_ACADEMY_INDEX = {
  lessons: WEB_LESSONS,
  labs: WEB_LABS,
  challenges: WEB_CHALLENGES,
  careers: WEB_CAREERS,
  stages: WEB_ROADMAP_STAGES,
  stats: WEB_ACADEMY_STATS,
}

export {
  WEB_LESSONS,
  webLessonsByStage,
  webLessonById,
  WEB_LABS,
  webLabById,
  WEB_CHALLENGES,
  webChallengeById,
  WEB_CAREERS,
  webCareerById,
  WEB_ROADMAP_STAGES,
  WEB_ACADEMY_STATS,
}