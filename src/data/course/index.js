// ============================================================================
// Course builder
// ----------------------------------------------------------------------------
// Turns the raw stage/module/lesson data (stage1..stage16) plus the legacy
// level curriculum into a single navigable, lockable, searchable course.
//
// The legacy LEVELS stay available (achievements bind to them and their id
// scheme is reused), but the single learning path is the course: stages →
// modules → lessons, sequenced with prerequisites and per-module quizzes.
// ============================================================================

import * as s1 from './stage1'
import * as s2 from './stage2'
import * as s3 from './stage3'
import * as s4 from './stage4'
import * as s5 from './stage5'
import * as s6 from './stage6'
import * as s7 from './stage7'
import * as s8 from './stage8'
import * as s9 from './stage9'
import * as s10 from './stage10'
import * as s11 from './stage11'
import * as s12 from './stage12'
import * as s13 from './stage13'
import * as s14 from './stage14'
import * as s15 from './stage15'
import * as s16 from './stage16'

import level1 from '../levels/level1'
import level2 from '../levels/level2'
import level3 from '../levels/level3'
import level4 from '../levels/level4'
import level5 from '../levels/level5'
import level6 from '../levels/level6'
import level7 from '../levels/level7'
import level8 from '../levels/level8'
import level9 from '../levels/level9'

// Difficulty canon. Legacy levels use easy/medium/hard; the course uses a
// single 4-tier vocabulary with XP per tier.
export const DIFFICULTY_ORDER = ['beginner', 'easy', 'intermediate', 'advanced']
export const DIFFICULTY_XP = { beginner: 5, easy: 10, intermediate: 20, advanced: 40 }
const LEGACY_DIFFICULTY = { easy: 'easy', medium: 'intermediate', hard: 'advanced' }
const DEFAULT_QUIZ_XP = 40

// Career-path modules unlock once this share of the core course is complete.
export const PATH_UNLOCK_PERCENT = 60

const RAW_STAGES = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16]

// ---------------------------------------------------------------------------
// Legacy lesson registry (resolved by id so modules can pull any lesson in).
// ---------------------------------------------------------------------------
const legacyLevels = [level1, level2, level3, level4, level5, level6, level7, level8, level9]

const legacyLessonsById = new Map()
for (const level of legacyLevels) {
  for (const lesson of level.lessons) {
    legacyLessonsById.set(lesson.id, { lesson, level })
  }
}

const newLessonsById = new Map()
for (const file of RAW_STAGES) {
  for (const lesson of file.lessons) {
    newLessonsById.set(lesson.id, lesson)
  }
}

// ---------------------------------------------------------------------------
// Exercise decoration: canonical difficulty + guaranteed XP.
// ---------------------------------------------------------------------------
export function canonicalDifficulty(difficulty) {
  if (difficulty && LEGACY_DIFFICULTY[difficulty]) return LEGACY_DIFFICULTY[difficulty]
  return DIFFICULTY_ORDER.includes(difficulty) ? difficulty : 'easy'
}

function decorateExercises(exercises, moduleId, lessonId) {
  return (exercises || []).map((exercise, index) => {
    const difficulty = canonicalDifficulty(exercise.difficulty)
    const xp = Number.isFinite(exercise.xp) && exercise.xp > 0 ? exercise.xp : DIFFICULTY_XP[difficulty]
    // Exercises in the course data are anonymous; assign a stable id so
    // grading, XP and completion tracking work exactly like the legacy levels.
    // Preferring the baked-in id here is unsafe: legacy lessons are reused
    // across modules, which would give two lessons exercise ids that collide.
    // The module prefix guarantees uniqueness across the whole course.
    return { ...exercise, id: `${moduleId}-${lessonId}-e${index + 1}`, difficulty, xp }
  })
}

// ---------------------------------------------------------------------------
// Stages + modules assembly.
// ---------------------------------------------------------------------------
export const STAGES = []
export const MODULES = []
const moduleLessonIds = [] // flat sequence of lesson ids (modules in order)

for (const file of RAW_STAGES) {
  const stage = file.stage
  const modules = file.modules || []
  const stageModules = []

  for (const module of modules) {
    const elective = Boolean(module.elective || stage.elective)

    const lessons = (module.lessons || []).map((lessonId, index) => {
      const source = newLessonsById.get(lessonId) || legacyLessonsById.get(lessonId)?.lesson
      if (!source) {
        // surfacing unknown ids loudly beats silently shipping a broken course
        throw new Error(`Course build: lesson "${lessonId}" in module "${module.id}" does not exist.`)
      }
      const lesson = {
        ...source,
        exercises: decorateExercises(source.exercises || [], module.id, lessonId),
        moduleId: module.id,
        stageId: stage.id,
        moduleTitle: module.title,
        stageTitle: stage.title,
        moduleNumber: index + 1,
        difficulty: source.difficulty || module.difficulty || 'easy',
        elective: Boolean(elective),
        legacyLevel: legacyLessonsById.get(lessonId)?.level?.number || null,
      }
      moduleLessonIds.push(lessonId)
      return lesson
    })

    const quiz = module.quiz
      ? { ...module.quiz, xp: Number.isFinite(module.quiz.xp) ? module.quiz.xp : DEFAULT_QUIZ_XP }
      : null

    const resolvedModule = {
      ...module,
      stageId: stage.id,
      stageTitle: stage.title,
      stageNumber: stage.number,
      elective: Boolean(elective),
      lessons,
      quiz,
      difficulty: module.difficulty || 'easy',
      lessonCount: lessons.length,
      exerciseCount: lessons.reduce((n, l) => n + l.exercises.length, 0),
    }
    stageModules.push(resolvedModule)
    MODULES.push(resolvedModule)
  }

  STAGES.push({
    ...stage,
    elective: Boolean(stage.elective),
    modules: stageModules,
    lessonCount: stageModules.reduce((n, m) => n + m.lessonCount, 0),
    exerciseCount: stageModules.reduce((n, m) => n + m.exerciseCount, 0),
  })
}

// ---------------------------------------------------------------------------
// Prerequisites: each lesson's previous lesson in the global sequence, except
// elective-path first lessons (gated by PATH_UNLOCK_PERCENT instead).
// ---------------------------------------------------------------------------
const coreModuleIds = new Set(MODULES.filter((m) => !m.elective).map((m) => m.id))
const coreIds = moduleLessonIds.filter((id) => {
  const mod = MODULES.find((m) => m.id === byId(id).moduleId)
  return mod && !mod.elective
})

function byId(lessonId) {
  for (const module of MODULES) {
    const lesson = module.lessons.find((l) => l.id === lessonId)
    if (lesson) return lesson
  }
  return null
}

function prevCore(id, ids) {
  const idx = ids.indexOf(id)
  return idx > 0 ? ids[idx - 1] : null
}

for (const module of MODULES) {
  const firstLessonId = module.lessons[0]?.id
  module.lessons.forEach((lesson, i) => {
    if (module.elective && i === 0) {
      lesson.prerequisites = [] // gate handled below
    } else {
      const prev = i > 0 ? module.lessons[i - 1].id : prevCore(lesson.id, coreIds)
      lesson.prerequisites = prev ? [prev] : []
    }
  })
}

// Course-wide helpers -------------------------------------------------------

export function getStage(stageId) {
  return STAGES.find((s) => s.id === stageId) || STAGES.find((s) => s.slug === stageId) || null
}

export function getModule(moduleId) {
  return (
    MODULES.find((m) => m.id === moduleId) ||
    MODULES.find((m) => m.slug === moduleId) ||
    null
  )
}

export function getLessonByModule(moduleId, lessonId) {
  const module = getModule(moduleId)
  return module ? module.lessons.find((l) => l.id === lessonId) || null : null
}

export function moduleForLesson(lessonId) {
  return MODULES.find((m) => m.lessons.some((l) => l.id === lessonId)) || null
}

export function stageForLesson(lessonId) {
  const module = moduleForLesson(lessonId)
  return module ? getStage(module.stageId) : null
}

// Legacy-shaped lookups keep existing pages working.
export function getLesson(lessonId) {
  const lesson = byId(lessonId)
  if (!lesson) return null
  const module = moduleForLesson(lessonId)
  const stage = module ? getStage(module.stageId) : null
  return {
    lesson,
    level:
      lesson.legacyLevel != null
        ? legacyLessonsById.get(lessonId)?.level
        : { number: stage.number, title: stage.title, description: stage.description },
    module,
    stage,
  }
}

export function getExercise(exerciseId) {
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      const exercise = lesson.exercises.find((e) => e.id === exerciseId)
      if (exercise) return { exercise, lesson, module, level: module }
    }
  }
  return null
}

export function getQuiz(quizId) {
  const module = MODULES.find((m) => m.quiz && m.quiz.id === quizId)
  return module ? module.quiz : null
}

export function allLessons() {
  const out = []
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      out.push({
        ...lesson,
        levelNumber: module.stageNumber,
        levelTitle: module.stageTitle,
        moduleTitle: module.title,
      })
    }
  }
  return out
}

export function allExercises() {
  const out = []
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      for (const exercise of lesson.exercises) {
        out.push({
          ...exercise,
          topic: lesson.title,
          lessonId: lesson.id,
          moduleTitle: module.title,
          levelNumber: module.stageNumber,
          difficulty: canonicalDifficulty(exercise.difficulty),
        })
      }
    }
  }
  return out
}

export function allQuizzes() {
  return MODULES.filter((m) => m.quiz).map((m) => m.quiz)
}

export function courseStats() {
  const exercises = allExercises()
  return {
    stages: STAGES.length,
    modules: MODULES.length,
    lessons: allLessons().length,
    exercises: exercises.length,
    quizzes: allQuizzes().length,
    totalXp: exercises.reduce((n, e) => n + (e.xp || 0), 0),
  }
}

// ---------------------------------------------------------------------------
// Unlock / progression
// ---------------------------------------------------------------------------
export function coreLessonIds() {
  return MODULES.filter((m) => !m.elective).flatMap((m) => m.lessons.map((l) => l.id))
}

export function coreCompletionPercent(state) {
  const ids = coreLessonIds()
  if (ids.length === 0) return 0
  const done = ids.filter((id) => state?.completedLessons?.[id]).length
  return Math.round((done / ids.length) * 100)
}

export function isLessonUnlocked(lessonId, state) {
  const lesson = byId(lessonId)
  if (!lesson) return false
  if (lesson.elective) {
    if (coreCompletionPercent(state) < PATH_UNLOCK_PERCENT) return false
  }
  if (!lesson.prerequisites || lesson.prerequisites.length === 0) return true
  return lesson.prerequisites.every((id) => state?.completedLessons?.[id])
}

export function isModuleUnlocked(moduleId, state) {
  const module = getModule(moduleId)
  if (!module || module.lessons.length === 0) return false
  return module.lessons.every((l) => isLessonUnlocked(l.id, state)) || isLessonUnlocked(module.lessons[0].id, state)
}

export function nextLessonToStart(state) {
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      if (state?.completedLessons?.[lesson.id]) continue
      if (isLessonUnlocked(lesson.id, state)) return lesson
    }
  }
  return null
}

export function moduleMastery(module, state) {
  const exercises = module.lessons.flatMap((l) => l.exercises)
  if (exercises.length === 0) return 0
  const done = exercises.filter((e) => state?.completedExercises?.[e.id]).length
  return Math.round((done / exercises.length) * 100)
}

export function stageMastery(stage, state) {
  const exercises = stage.modules.flatMap((m) => m.lessons.flatMap((l) => l.exercises))
  if (exercises.length === 0) return 0
  const done = exercises.filter((e) => state?.completedExercises?.[e.id]).length
  return Math.round((done / exercises.length) * 100)
}

// Weak spots worth reviewing: exercises answered correctly <50% of the time.
export function reviewSuggestions(state, limit = 6) {
  const attempts = state?.attempts || {}
  const suggestions = []
  for (const [exerciseId, att] of Object.entries(attempts)) {
    if (!att || att.total <= 0) continue
    const pct = Math.round((att.correct / att.total) * 100)
    if (pct < 50 && !state.completedExercises?.[exerciseId]) {
      const meta = getExercise(exerciseId)
      suggestions.push({
        exerciseId,
        correct: att.correct,
        total: att.total,
        pct,
        lessonId: meta?.lesson?.id || null,
        lessonTitle: meta?.lesson?.title || 'Exercise',
        moduleId: meta?.module?.id || null,
      })
    }
  }
  suggestions.sort((a, b) => a.pct - b.pct)
  return suggestions.slice(0, limit)
}

// Search --------------------------------------------------------------------
function norm(s) {
  return String(s || '').toLowerCase()
}

export function searchCurriculum(query, state = null) {
  const q = norm(query).trim()
  if (!q) return { stages: [], modules: [], lessons: [], exercises: [] }

  const lessonMatches = allLessons().filter((l) => {
    const hay = norm(
      [l.title, l.moduleTitle, l.stageTitle, (l.objectives || []).join(' ')].join(' '),
    )
    return hay.includes(q)
  })
  const exerciseMatches = allExercises().filter((e) => {
    const hay = norm([e.question, e.topic, e.moduleTitle].join(' '))
    return hay.includes(q)
  })
  const moduleMatches = MODULES.filter((m) => {
    const hay = norm([m.title, m.description, m.stageTitle].join(' '))
    return hay.includes(q)
  })
  const stageMatches = STAGES.filter((s) => norm([s.title, s.description].join(' ')).includes(q))

  return { stages: stageMatches, modules: moduleMatches, lessons: lessonMatches, exercises: exerciseMatches }
}