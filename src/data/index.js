// Curriculum root: aggregates all levels, lessons and exercises.
// This is the single source of truth for what the app teaches.

import level1 from './levels/level1'
import level2 from './levels/level2'
import level3 from './levels/level3'
import level4 from './levels/level4'
import level5 from './levels/level5'
import level6 from './levels/level6'
import level7 from './levels/level7'
import level8 from './levels/level8'
import level9 from './levels/level9'
import { bindCurriculum } from '../services/achievements'

export const LEVELS = [level1, level2, level3, level4, level5, level6, level7, level8, level9]

// Level 10 is projects-only; an empty placeholder keeps numbering consistent.
export const PROJECT_LEVEL = {
  number: 10,
  title: 'Projects',
  subtitle: 'Build real programs',
  description:
    'Apply everything you learned in progressively harder mini-projects.',
}

bindCurriculum(LEVELS)

export function getLesson(lessonId) {
  for (const level of LEVELS) {
    const lesson = level.lessons.find((l) => l.id === lessonId)
    if (lesson) return { lesson, level }
  }
  return null
}

export function getExercise(exerciseId) {
  for (const level of LEVELS) {
    for (const lesson of level.lessons) {
      const exercise = lesson.exercises.find((e) => e.id === exerciseId)
      if (exercise) return { exercise, lesson, level }
    }
  }
  return null
}

/**
 * Flat list of every exercise with metadata for the Practice page.
 */
export function allExercises() {
  const result = []
  for (const level of LEVELS) {
    for (const lesson of level.lessons) {
      for (const exercise of lesson.exercises) {
        result.push({
          ...exercise,
          levelNumber: level.number,
          topic: lesson.title,
          lessonId: lesson.id,
        })
      }
    }
  }
  return result
}

export function allLessons() {
  const result = []
  for (const level of LEVELS) {
    for (const lesson of level.lessons) {
      result.push({ ...lesson, levelNumber: level.number, levelTitle: level.title })
    }
  }
  return result
}