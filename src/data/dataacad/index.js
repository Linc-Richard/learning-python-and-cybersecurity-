// Data Analysis Academy data barrel.
//
// Aggregates the roadmap, lessons, labs, challenges, careers, datasets and
// statistics helpers used by the Data Academy page, the Data Explorer tab and
// the smoke tests.

export * from './roadmap'
export * from './lessons'
export * from './labs'
export * from './challenges'
export * from './careers'
export * from './datasets'
export * from './statistics'

import { DATA_LESSONS, dataLessonsByStage, dataLessonById, DATA_ACADEMY_STATS } from './lessons'
import { DATA_LABS, dataLabById } from './labs'
import { DATA_CHALLENGES, dataChallengeById } from './challenges'
import { DATA_CAREERS, dataCareerById } from './careers'
import { DATA_ROADMAP_STAGES } from './roadmap'
import { DATA_DATASETS, parseCsv } from './datasets'

export function dataAcademyLessonById(id) {
  return dataLessonById(id)
}

export const DATA_ACADEMY_INDEX = {
  lessons: DATA_LESSONS,
  labs: DATA_LABS,
  challenges: DATA_CHALLENGES,
  careers: DATA_CAREERS,
  datasets: DATA_DATASETS,
  stages: DATA_ROADMAP_STAGES,
  stats: DATA_ACADEMY_STATS,
}

export {
  DATA_LESSONS,
  dataLessonsByStage,
  dataLessonById,
  DATA_LABS,
  dataLabById,
  DATA_CHALLENGES,
  dataChallengeById,
  DATA_CAREERS,
  dataCareerById,
  DATA_ROADMAP_STAGES,
  DATA_DATASETS,
  parseCsv,
  DATA_ACADEMY_STATS,
}