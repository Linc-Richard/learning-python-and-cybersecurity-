import { useEffect, useReducer } from 'react'
import { loadState, saveState } from '../services/storage'
import { SCHEMA_VERSION } from '../services/appInfo'
import { todayStr } from '../utils/dates'
import { XP } from '../utils/levels'

// ---------------------------------------------------------------------------
// Progress state. Everything is persisted as a single localStorage blob so
// the app stays fully offline.
// ---------------------------------------------------------------------------

export const initialState = {
  schemaVersion: SCHEMA_VERSION,
  xp: 0,
  completedLessons: {}, // lessonId -> ISO timestamp
  completedExercises: {}, // exerciseId -> ISO timestamp
  exerciseSubmissions: {}, // exerciseId -> count of submissions
  attempts: {}, // exerciseId -> { total, correct }
  miniChallengesDone: {}, // lessonId -> ISO timestamp
  completedProjects: {}, // projectId -> ISO timestamp
  projectProgress: {}, // projectId -> { status, milestonesDone, files, hintsUsed, ... }
  projectReflections: {}, // projectId -> { text, rating, updatedAt }
  activeProjectId: null, // projectId currently open / continue target
  projectTags: {}, // projectId -> { tier, concepts } recorded at completion
  bookmarks: [], // lessonId list
  completedQuizzes: {}, // quizId -> ISO timestamp (course module quizzes)
  notes: [], // { id, title, body, createdAt, updatedAt }
  activityDays: [], // 'YYYY-MM-DD'
  activityLog: [], // { at, icon, title, detail }
  // -- Profile & preferences (first-run onboarding, low-resource mode) ------
  profile: {
    displayName: '',
    startingPoint: 'beginner', // beginner | intermediate | advanced
    onboarded: false, // true once first-run setup is finished
    onboardedAt: null, // ISO timestamp
  },
  settings: {
    lowResource: false, // reduce animations and heavy effects
  },
  // -- Debugging Lab -------------------------------------------------------
  debugCompleted: {}, // challengeId -> ISO timestamp
  debugAttempts: {}, // challengeId -> count of attempts
  debugHints: {}, // challengeId -> count of hints revealed
  debugFailures: {}, // error kind -> count of failed attempts (weak areas)
  debugStats: {
    challengesCompleted: 0,
    debuggingXp: 0,
    attempts: 0,
    hintsUsed: 0,
    errorsEncountered: {}, // kind -> count
    errorCategories: {}, // category (syntax/runtime/logical/environment) -> count
    dailyCompleted: 0,
  },
  dailyDebug: {}, // { date, challengeId, done } — one Daily Debug per calendar day
  // -- Cybersecurity Academy ------------------------------------------------
  secProgress: {
    lessons: {}, // lessonId -> ISO timestamp (sec-* and rw-* lessons)
    commands: {}, // commandId -> ISO timestamp (practiced in the terminal)
    tools: {}, // toolId -> ISO timestamp (explored in the tool directory)
    labs: {}, // labId -> ISO timestamp
    challenges: {}, // challengeId -> ISO timestamp
    xp: 0, // cybersecurity academy XP (separate from the global XP counter)
  },
  // -- Web Development Academy ---------------------------------------------
  webProgress: {
    lessons: {}, // lessonId -> ISO timestamp (wb-* lessons)
    labs: {}, // labId -> ISO timestamp
    challenges: {}, // challengeId -> ISO timestamp
    xp: 0, // web academy XP (separate from the global XP counter)
  },
  // -- Data Analysis Academy ------------------------------------------------
  dataProgress: {
    lessons: {}, // lessonId -> ISO timestamp (dt-* lessons)
    labs: {}, // labId -> ISO timestamp
    challenges: {}, // challengeId -> ISO timestamp
    xp: 0, // data academy XP (separate from the global XP counter)
  },
  // -- Coding Workspace -----------------------------------------------------
  // The Advanced Coding Workspace's free-form files. Persisted with everything
  // else, so work survives a reload. `files` is a { path: content } map and is
  // bounded by WORKSPACE_LIMITS in services/workspaceFiles.js to keep the
  // localStorage payload small.
  workspace: {
    files: {}, // path -> file contents
    // Folder paths, tracked separately from `files`. A folder with nothing in it
    // has no file to imply it, so it has to be recorded to survive a reload.
    dirs: [],
    entry: '', // path the Run button executes
    activePath: '', // file shown in the editor
    openPaths: [], // editor tabs, in tab order
    lastRun: null, // { state, stdout, stderr, exitCode, executionMs, at, entry }
      updatedAt: null, // ISO timestamp of the last edit
      // Editor + terminal preferences for the coding workspace. Kept separate
      // from `settings` so the workspace has its own layout, and so an export
      // of the main settings never silently rewrites code-editor behaviour.
      settings: {
        fontSize: 13.5,
        indentUnit: '    ',
        showLineNumbers: true,
        wrap: false,
        autoSave: true,
        terminalFontSize: 13,
        timeoutMs: 15000,
      },
    },
}

function recordActivity(state, { at, icon, title, detail }) {
  const day = todayStr()
  const days = state.activityDays.includes(day)
    ? state.activityDays
    : [...state.activityDays, day]
  const log = [
    { at, icon, title, detail },
    ...state.activityLog.filter((entry) => entry.at !== at),
  ].slice(0, 50)
  return { ...state, activityDays: days, activityLog: log }
}

// ---------------------------------------------------------------------------
// Project helpers
// ---------------------------------------------------------------------------

const DEFAULT_PROJECT_XP = { start: 5, milestone: 10, test: 5, complete: 100 }

function projectXp(project) {
  return {
    ...DEFAULT_PROJECT_XP,
    ...(project && project.xp ? project.xp : {}),
  }
}

function advanceMilestone(index, project) {
  const total = project && project.milestones ? project.milestones.length : 0
  const next = Math.min(index + 1, Math.max(0, total - 1))
  return Number.isFinite(next) ? next : index
}

/** Lesson XP: the sum of its exercise XP when exercises exist, else 40. */
function lessonReward(lesson) {
  const xs = (lesson && lesson.exercises ? lesson.exercises : [])
    .map((e) => (e && Number.isFinite(e.xp) ? e.xp : 0))
  if (!xs.length) return 40
  const total = xs.reduce((acc, n) => acc + n, 0)
  return total > 0 ? total : 40
}

export function PROGRESS_ACTIONS(state, action) {
  const now = new Date().toISOString()
  const at = now

  switch (action.type) {
    case 'COMPLETE_LESSON': {
      const { lesson } = action
      if (state.completedLessons[lesson.id]) return state
      const reward = XP.lesson
      return recordActivity(
        {
          ...state,
          xp: state.xp + reward,
          completedLessons: { ...state.completedLessons, [lesson.id]: now },
        },
        { at, icon: 'lesson', title: `Lesson complete: ${lesson.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_MINI_CHALLENGE': {
      const { lesson } = action
      if (state.miniChallengesDone[lesson.id]) return state
      const reward = lesson.miniChallenge ? lesson.miniChallenge.xp : 0
      return recordActivity(
        {
          ...state,
          xp: state.xp + reward,
          miniChallengesDone: { ...state.miniChallengesDone, [lesson.id]: now },
        },
        { at, icon: 'challenge', title: `Challenge solved: ${lesson.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_QUIZ': {
      const { quiz } = action
      if (!quiz || !quiz.id) return state
      const done = state.completedQuizzes || {}
      if (done[quiz.id]) return state
      const reward = Number.isFinite(quiz.xp) && quiz.xp > 0 ? quiz.xp : 40
      return recordActivity(
        {
          ...state,
          xp: state.xp + reward,
          completedQuizzes: { ...done, [quiz.id]: now },
        },
        { at, icon: 'quiz', title: `Quiz passed: ${quiz.title}`, detail: `+${reward} XP` },
      )
    }

    case 'SUBMIT_EXERCISE': {
      const { exercise, correct } = action
      if (correct && state.completedExercises[exercise.id]) {
        // Already earned, but still record the extra attempt stats.
        const attempt = state.attempts[exercise.id] || { total: 0, correct: 0 }
        return {
          ...state,
          attempts: {
            ...state.attempts,
            [exercise.id]: { total: attempt.total + 1, correct: attempt.correct + 1 },
          },
        }
      }
      const attempt = state.attempts[exercise.id] || { total: 0, correct: 0 }
      const next = {
        ...state,
        attempts: {
          ...state.attempts,
          [exercise.id]: {
            total: attempt.total + 1,
            correct: attempt.correct + (correct ? 1 : 0),
          },
        },
        exerciseSubmissions: {
          ...state.exerciseSubmissions,
          [exercise.id]: (state.exerciseSubmissions[exercise.id] || 0) + 1,
        },
      }
      let result = next
      if (correct) {
        result = {
          ...next,
          xp: next.xp + exercise.xp,
          completedExercises: { ...next.completedExercises, [exercise.id]: now },
        }
      } else if (state.exerciseSubmissions[exercise.id]) {
        // recognition of repeat attempt happens via `attempts`
      }
      return recordActivity(result, {
        at,
        icon: correct ? 'exercise' : 'retry',
        title: correct
          ? `Correct: ${exercise.topic || 'Exercise'}`
          : `Answer checked: ${exercise.topic || 'Exercise'}`,
        detail: correct ? `+${exercise.xp} XP` : 'Try again',
      })
    }

    case 'START_PROJECT': {
      const { project } = action
      if (state.projectProgress[project.id]) return state
      const xp = projectXp(project)
      const started = {
        status: 'started',
        startedAt: now,
        completedAt: null,
        currentMilestone: 0,
        milestonesDone: {}, // milestoneId -> timestamp
        files: {}, // filled by the workspace with starter + README on open
        hintsUsed: [],
        attempts: 0,
        testsDone: false,
        timeSpent: 0,
        lastActiveAt: now,
      }
      return recordActivity(
        {
          ...state,
          xp: state.xp + xp.start,
          activeProjectId: project.id,
          projectProgress: { ...state.projectProgress, [project.id]: started },
        },
        { at, icon: 'project', title: `Started project: ${project.title}`, detail: `+${xp.start} XP` },
      )
    }

    case 'SAVE_PROJECT_FILES': {
      const { projectId, files } = action
      const progress = state.projectProgress[projectId]
      if (!progress) return state
      return {
        ...state,
        projectProgress: {
          ...state.projectProgress,
          [projectId]: { ...progress, files, lastActiveAt: now },
        },
      }
    }

    case 'RECORD_PROJECT_TIME': {
      const { projectId, ms } = action
      const progress = state.projectProgress[projectId]
      if (!progress || !Number.isFinite(ms) || ms <= 0) return state
      return {
        ...state,
        projectProgress: {
          ...state.projectProgress,
          [projectId]: { ...progress, timeSpent: progress.timeSpent + Math.round(ms), lastActiveAt: now },
        },
      }
    }

    case 'SET_PROJECT_MILESTONE': {
      const { projectId, index } = action
      const progress = state.projectProgress[projectId]
      if (!progress || !Number.isFinite(index)) return state
      return {
        ...state,
        projectProgress: {
          ...state.projectProgress,
          [projectId]: { ...progress, currentMilestone: Math.max(0, index), lastActiveAt: now },
        },
      }
    }

    case 'COMPLETE_PROJECT_MILESTONE': {
      const { project, milestoneIndex } = action
      const progress = state.projectProgress[project.id]
      if (!progress) return state
      const milestone = project.milestones[milestoneIndex]
      if (!milestone || progress.milestonesDone[milestone.id]) return state
      const xp = projectXp(project)
      const milestonesDone = { ...progress.milestonesDone, [milestone.id]: now }
      const allDone = Object.keys(milestonesDone).length >= project.milestones.length
      return recordActivity(
        {
          ...state,
          xp: state.xp + xp.milestone,
          projectProgress: {
            ...state.projectProgress,
            [project.id]: {
              ...progress,
              milestonesDone,
              currentMilestone: advanceMilestone(milestoneIndex, project),
              lastActiveAt: now,
            },
          },
        },
        {
          at,
          icon: 'milestone',
          title: `${project.title} · milestone: ${milestone.title}`,
          detail: allDone ? 'All milestones done!' : `+${xp.milestone} XP`,
        },
      )
    }

    case 'RECORD_PROJECT_HINT': {
      const { projectId } = action
      const progress = state.projectProgress[projectId]
      if (!progress) return state
      return {
        ...state,
        projectProgress: {
          ...state.projectProgress,
          [projectId]: { ...progress, hintsUsed: [...progress.hintsUsed, now], lastActiveAt: now },
        },
      }
    }

    case 'RUN_PROJECT_TESTS': {
      const { project, passed } = action
      const progress = state.projectProgress[project.id]
      if (!progress) return state
      const xp = projectXp(project)
      const alreadyDone = progress.testsDone
      const nextProgress = {
        ...progress,
        attempts: progress.attempts + 1,
        testsDone: progress.testsDone || passed,
        lastActiveAt: now,
      }
      if (!passed) {
        return { ...state, projectProgress: { ...state.projectProgress, [project.id]: nextProgress } }
      }
      if (alreadyDone) {
        return { ...state, projectProgress: { ...state.projectProgress, [project.id]: nextProgress } }
      }
      return recordActivity(
        {
          ...state,
          xp: state.xp + xp.test,
          projectProgress: { ...state.projectProgress, [project.id]: { ...nextProgress, testsPassedAt: now } },
        },
        { at, icon: 'project', title: `${project.title} · project tests passed`, detail: `+${xp.test} XP` },
      )
    }

    case 'COMPLETE_PROJECT': {
      const { project, rating } = action
      const progress = state.projectProgress[project.id]
      const alreadyCompleted = !!state.completedProjects[project.id]
      let nextState = { ...state }
      if (progress) {
        nextState.projectProgress = {
          ...nextState.projectProgress,
          [project.id]: {
            ...progress,
            status: 'completed',
            completedAt: alreadyCompleted ? progress.completedAt || now : now,
            lastActiveAt: now,
          },
        }
      }
      nextState.projectTags = {
        ...(nextState.projectTags || {}),
        [project.id]: {
          tier: project.tier,
          concepts: project.concepts || [],
          fileCount: progress && progress.files ? Object.keys(progress.files).length : 1,
          completedAt: now,
        },
      }
      nextState.activeProjectId = nextState.activeProjectId === project.id ? null : nextState.activeProjectId
      if (alreadyCompleted) return nextState
      const xp = projectXp(project)
      nextState.xp = nextState.xp + xp.complete
      nextState.completedProjects = { ...nextState.completedProjects, [project.id]: now }
      return recordActivity(
        {
          ...nextState,
          projectReflections: rating
            ? {
                ...(nextState.projectReflections || {}),
                [project.id]: {
                  ...(nextState.projectReflections[project.id] || {}),
                  rating,
                  updatedAt: now,
                },
              }
            : nextState.projectReflections || {},
        },
        { at, icon: 'project', title: `Project complete: ${project.title}`, detail: `+${xp.complete} XP` },
      )
    }

    case 'SAVE_PROJECT_REFLECTION': {
      const { projectId, text, rating } = action
      return {
        ...state,
        projectReflections: {
          ...state.projectReflections,
          [projectId]: { text: String(text || '').trim(), rating: rating || null, updatedAt: now },
        },
      }
    }

    case 'TOGGLE_BOOKMARK': {
      const { lessonId } = action
      const bookmarks = state.bookmarks.includes(lessonId)
        ? state.bookmarks.filter((id) => id !== lessonId)
        : [...state.bookmarks, lessonId]
      return { ...state, bookmarks }
    }

    case 'ADD_NOTE': {
      const { note } = action
      return {
        ...state,
        notes: [{ id: note.id, title: note.title || 'Untitled note', body: note.body, createdAt: now, updatedAt: now }, ...state.notes],
      }
    }

    case 'UPDATE_NOTE': {
      const { id, title, body } = action
      return {
        ...state,
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, title, body, updatedAt: now } : n,
        ),
      }
    }

    case 'DELETE_NOTE': {
      const { id } = action
      return { ...state, notes: state.notes.filter((n) => n.id !== id) }
    }

    case 'SAVE_PROFILE': {
      const profile = action.profile
      if (!profile || typeof profile !== 'object') return state
      return { ...state, profile: { ...state.profile, ...profile } }
    }

    case 'SAVE_SETTINGS': {
      const settings = action.settings
      if (!settings || typeof settings !== 'object') return state
      return { ...state, settings: { ...state.settings, ...settings } }
    }

    // =============================================================== Debugging
    case 'RECORD_DEBUG_ATTEMPT': {
      const { challengeId, error } = action
      if (!challengeId) return state
      const attempts = { ...state.debugAttempts, [challengeId]: (state.debugAttempts[challengeId] || 0) + 1 }
      const failures = { ...state.debugFailures }
      if (error && error.kind) failures[error.kind] = (failures[error.kind] || 0) + 1
      return {
        ...state,
        debugAttempts: attempts,
        debugFailures: failures,
        debugStats: {
          ...state.debugStats,
          attempts: state.debugStats.attempts + 1,
          errorsEncountered: error && error.kind
            ? { ...state.debugStats.errorsEncountered, [error.kind]: (state.debugStats.errorsEncountered[error.kind] || 0) + 1 }
            : state.debugStats.errorsEncountered,
          errorCategories: error && error.category
            ? { ...state.debugStats.errorCategories, [error.category]: (state.debugStats.errorCategories[error.category] || 0) + 1 }
            : state.debugStats.errorCategories,
        },
      }
    }

    case 'RECORD_DEBUG_HINT': {
      const { challengeId } = action
      if (!challengeId) return state
      return {
        ...state,
        debugHints: { ...state.debugHints, [challengeId]: (state.debugHints[challengeId] || 0) + 1 },
        debugStats: { ...state.debugStats, hintsUsed: state.debugStats.hintsUsed + 1 },
      }
    }

    case 'COMPLETE_DEBUG_CHALLENGE': {
      const { challenge, meta } = action
      if (!challenge || state.debugCompleted[challenge.id]) return state

      // The error the learner hit is recorded once at completion so
      // statistics reflect which error types they worked through.
      const error = meta && meta.error ? meta.error : null
      const category =
        (error && error.category) ||
        (challenge.errorType ? null : 'logical') ||
        null

      const isDaily = state.dailyDebug && state.dailyDebug.challengeId === challenge.id
      const daily = isDaily
        ? { ...state.dailyDebug, done: true }
        : state.dailyDebug
      // Errors the learner hit during attempts were already recorded by
      // RECORD_DEBUG_ATTEMPT; completion only records the error category once
      // (logical when the challenge deliberately does not crash).
      const entryCat = category
        ? { ...state.debugStats.errorCategories, [category]: (state.debugStats.errorCategories[category] || 0) + 1 }
        : state.debugStats.errorCategories

      return recordActivity(
        {
          ...state,
          xp: state.xp + challenge.xp,
          debugCompleted: { ...state.debugCompleted, [challenge.id]: now },
          debugStats: {
            ...state.debugStats,
            challengesCompleted: state.debugStats.challengesCompleted + 1,
            debuggingXp: state.debugStats.debuggingXp + challenge.xp,
            errorCategories: entryCat,
            dailyCompleted: state.debugStats.dailyCompleted + (isDaily ? 1 : 0),
          },
          dailyDebug: daily,
        },
        {
          at,
          icon: 'debug',
          title: `Debugging challenge complete: ${challenge.title}`,
          detail: `+${challenge.xp} XP${isDaily ? ' · Daily Debug done' : ''}`,
        },
      )
    }

    case 'SET_DAILY_DEBUG': {
      const { date, challengeId } = action
      return {
        ...state,
        dailyDebug: { date: date || todayStr(), challengeId: challengeId || null, done: false },
      }
    }

    // ============================================================ Cybersecurity
    // Record a one-shot completion in secProgress. The action's `icon`,
    // `title`, `detail` and `reward` are supplied per case; each key tracks
    // a separate collection so the hub can compute per-area progress.
    // eslint-disable-next-line no-unused-vars
    case 'COMPLETE_SEC_LESSON': {
      const { lesson } = action
      if (!lesson || !lesson.id) return state
      const target = state.secProgress
      if (target.lessons[lesson.id]) return state
      const next = {
        ...target,
        lessons: { ...target.lessons, [lesson.id]: now },
        xp: target.xp + 40,
      }
      return recordActivity(
        { ...state, secProgress: next },
        { at, icon: 'sec', title: `Cybersecurity lesson: ${lesson.title}`, detail: '+40 XP' },
      )
    }

    case 'COMPLETE_SEC_COMMAND': {
      const { commandId } = action
      if (!commandId) return state
      const target = state.secProgress
      if (target.commands[commandId]) return state
      const next = {
        ...target,
        commands: { ...target.commands, [commandId]: now },
        xp: target.xp + 10,
      }
      return recordActivity(
        { ...state, secProgress: next },
        { at, icon: 'terminal', title: `Practiced command: ${commandId}`, detail: '+10 XP' },
      )
    }

    case 'COMPLETE_SEC_TOOL': {
      const { toolId } = action
      if (!toolId) return state
      const target = state.secProgress
      if (target.tools[toolId]) return state
      const next = {
        ...target,
        tools: { ...target.tools, [toolId]: now },
        xp: target.xp + 15,
      }
      return recordActivity(
        { ...state, secProgress: next },
        { at, icon: 'tool', title: `Explored tool: ${toolId}`, detail: '+15 XP' },
      )
    }

    case 'COMPLETE_SEC_LAB': {
      const { lab } = action
      if (!lab || !lab.id) return state
      const target = state.secProgress
      if (target.labs[lab.id]) return state
      const reward = lab.xp && Number.isFinite(lab.xp) ? lab.xp : 30
      const next = {
        ...target,
        labs: { ...target.labs, [lab.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, secProgress: next },
        { at, icon: 'lab', title: `Security lab complete: ${lab.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_SEC_CHALLENGE': {
      const { challenge } = action
      if (!challenge || !challenge.id) return state
      const target = state.secProgress
      if (target.challenges[challenge.id]) return state
      const reward = challenge.xp && Number.isFinite(challenge.xp) ? challenge.xp : 25
      const next = {
        ...target,
        challenges: { ...target.challenges, [challenge.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, secProgress: next },
        { at, icon: 'sec', title: `Security challenge solved: ${challenge.title}`, detail: `+${reward} XP` },
      )
    }

    // ================================================== Web Development Academy
    // One-shot completions tracked in webProgress. Lesson XP is the sum of
    // the lesson exercises; labs and challenges use their own xp value with
    // the same defaults as the other academies.

    case 'COMPLETE_WEB_LESSON': {
      const { lesson } = action
      if (!lesson || !lesson.id) return state
      const target = state.webProgress
      if (target.lessons[lesson.id]) return state
      const reward = lessonReward(lesson)
      const next = {
        ...target,
        lessons: { ...target.lessons, [lesson.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, webProgress: next },
        { at, icon: 'web', title: `Web lesson: ${lesson.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_WEB_LAB': {
      const { lab } = action
      if (!lab || !lab.id) return state
      const target = state.webProgress
      if (target.labs[lab.id]) return state
      const reward = lab.xp && Number.isFinite(lab.xp) ? lab.xp : 30
      const next = {
        ...target,
        labs: { ...target.labs, [lab.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, webProgress: next },
        { at, icon: 'lab', title: `Web lab complete: ${lab.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_WEB_CHALLENGE': {
      const { challenge } = action
      if (!challenge || !challenge.id) return state
      const target = state.webProgress
      if (target.challenges[challenge.id]) return state
      const reward = challenge.xp && Number.isFinite(challenge.xp) ? challenge.xp : 25
      const next = {
        ...target,
        challenges: { ...target.challenges, [challenge.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, webProgress: next },
        { at, icon: 'web', title: `Web challenge solved: ${challenge.title}`, detail: `+${reward} XP` },
      )
    }

    // ==================================================== Data Analysis Academy

    case 'COMPLETE_DATA_LESSON': {
      const { lesson } = action
      if (!lesson || !lesson.id) return state
      const target = state.dataProgress
      if (target.lessons[lesson.id]) return state
      const reward = lessonReward(lesson)
      const next = {
        ...target,
        lessons: { ...target.lessons, [lesson.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, dataProgress: next },
        { at, icon: 'data', title: `Data lesson: ${lesson.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_DATA_LAB': {
      const { lab } = action
      if (!lab || !lab.id) return state
      const target = state.dataProgress
      if (target.labs[lab.id]) return state
      const reward = lab.xp && Number.isFinite(lab.xp) ? lab.xp : 30
      const next = {
        ...target,
        labs: { ...target.labs, [lab.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, dataProgress: next },
        { at, icon: 'lab', title: `Data lab complete: ${lab.title}`, detail: `+${reward} XP` },
      )
    }

    case 'COMPLETE_DATA_CHALLENGE': {
      const { challenge } = action
      if (!challenge || !challenge.id) return state
      const target = state.dataProgress
      if (target.challenges[challenge.id]) return state
      const reward = challenge.xp && Number.isFinite(challenge.xp) ? challenge.xp : 25
      const next = {
        ...target,
        challenges: { ...target.challenges, [challenge.id]: now },
        xp: target.xp + reward,
      }
      return recordActivity(
        { ...state, dataProgress: next },
        { at, icon: 'data', title: `Data challenge solved: ${challenge.title}`, detail: `+${reward} XP` },
      )
    }

    // -- Coding Workspace ----------------------------------------------------
    // Note: file paths are NOT re-validated here. They were validated on the
    // way in (workspaceFiles.normalizePath) and an imported backup is trusted
    // the same way an imported projectProgress.files object already is.

case 'SAVE_WORKSPACE_FILES': {
        const files = action.files
        if (!files || !typeof files === 'object' || Array.isArray(files)) return state
        const workspace = { ...state.workspace, files, updatedAt: now }

        // Tabs, entry and active file may be supplied when the caller knows
        // better (a lesson or project handing files over). When they are not,
        // they are derived from what is already stored.
        const known = (list) =>
          (Array.isArray(list) ? list : []).filter((path) =>
            Object.prototype.hasOwnProperty.call(files, path),
          )

        const openPaths = action.openPaths
          ? known(action.openPaths)
          : known(state.workspace.openPaths)

        const preferredActive = Object.prototype.hasOwnProperty.call(files, action.activePath)
          ? action.activePath
          : ''
        const activePath = preferredActive || (Object.prototype.hasOwnProperty.call(files, state.workspace.activePath)
          ? state.workspace.activePath
          : openPaths[0] || '')

        const preferredEntry = Object.prototype.hasOwnProperty.call(files, action.entry) ? action.entry : ''
        const entry = preferredEntry || (Object.prototype.hasOwnProperty.call(files, state.workspace.entry)
          ? state.workspace.entry
          : '')

        return { ...state, workspace: { ...workspace, openPaths, activePath, entry } }
      }

    case 'SET_WORKSPACE_ACTIVE': {
      const path = action.path
      if (typeof path !== 'string') return state
      const exists = Object.prototype.hasOwnProperty.call(state.workspace.files, path)
      // Opening a path that no longer exists (a stale click, a file deleted in
      // another tab) must be a no-op. Clearing activePath here would blank the
      // editor out from under the learner.
      if (!exists) return state
      const openPaths = state.workspace.openPaths.includes(path)
        ? state.workspace.openPaths
        : [...state.workspace.openPaths, path]
      return { ...state, workspace: { ...state.workspace, activePath: path, openPaths } }
    }

    case 'CLOSE_WORKSPACE_FILE': {
      const path = action.path
      const openPaths = state.workspace.openPaths.filter((entry) => entry !== path)
      const activePath = state.workspace.activePath === path ? openPaths[openPaths.length - 1] || '' : state.workspace.activePath
      return { ...state, workspace: { ...state.workspace, openPaths, activePath } }
    }

    case 'SET_WORKSPACE_SETTING': {
      const key = action.key
      if (typeof key !== 'string' || !key) return state
      return {
        ...state,
        workspace: {
          ...state.workspace,
          settings: { ...(state.workspace.settings || {}), [key]: action.value },
        },
      }
    }

    case 'SET_WORKSPACE_ENTRY': {
      const entry = action.entry
      if (typeof entry !== 'string') return state
      if (!Object.prototype.hasOwnProperty.call(state.workspace.files, entry)) return state
      return { ...state, workspace: { ...state.workspace, entry } }
    }

    case 'SET_WORKSPACE_DIRS': {
      if (!Array.isArray(action.dirs)) return state
      const files = state.workspace.files || {}
      const known = new Set(Object.keys(files))
      const seen = new Set()
      const dirs = []
      for (const raw of action.dirs) {
        if (typeof raw !== 'string') continue
        const dir = raw.trim().replace(/^\/+|\/+$/g, '')
        if (!dir || dir === '.' || dir === '..') continue
        if (dir.includes('..') || seen.has(dir)) continue
        // A folder cannot also be a file; files win so the explorer stays sane.
        if (known.has(dir)) continue
        seen.add(dir)
        dirs.push(dir)
      }
      dirs.sort()
      return { ...state, workspace: { ...state.workspace, dirs } }
    }

    case 'RECORD_WORKSPACE_RUN': {
      const run = action.run
      if (!run || typeof run !== 'object') return state
      return { ...state, workspace: { ...state.workspace, lastRun: run } }
    }

    case 'RESET_WORKSPACE_FILES': {
      const starter = action.starter
      const files = starter && typeof starter.files === 'object' ? starter.files : {}
      return {
        ...state,
        workspace: {
          ...state.workspace,
          files,
          entry: (starter && starter.entry) || '',
          activePath: (starter && starter.entry) || '',
          openPaths: starter && starter.entry ? [starter.entry] : [],
          lastRun: null,
          updatedAt: now,
        },
      }
    }

    case 'RESET':
      return { ...initialState }

    // Restore a full saved state (Settings -> Import). Fields are re-normalized
    // so the rest of the app never reads undefined structures.
    case 'RESTORE': {
      const next = action.state
      if (!next || typeof next !== 'object' || Array.isArray(next)) return state
      return {
        ...initialState,
        ...next,
        schemaVersion: next.schemaVersion || SCHEMA_VERSION,
        profile: { ...initialState.profile, ...(next.profile || {}) },
        settings: { ...initialState.settings, ...(next.settings || {}) },
        projectProgress: next.projectProgress || {},
        projectReflections: next.projectReflections || {},
        projectTags: next.projectTags || {},
        workspace: { ...initialState.workspace, ...(next.workspace || {}) },
        debugCompleted: next.debugCompleted || {},
        debugAttempts: next.debugAttempts || {},
        debugHints: next.debugHints || {},
        debugFailures: next.debugFailures || {},
        dailyDebug: next.dailyDebug || {},
        completedQuizzes: next.completedQuizzes || {},
      }
    }

    default:
      return state
  }
}

// Registered data migrations: version N -> N+1. The init below runs them in
// order so older saved states are upgraded in place instead of being thrown
// away. Each migration must keep `schemaVersion` field semantics (the final
// version is stamped automatically).
const MIGRATIONS = {
  // example:  1: (state) => ({ ...state, newField: state.newField || [] }),
}

/**
 * Progress context provider. Loads the persisted state once and re-saves on
 * every change, so progress survives reloads.
 */
export function useProgress() {
  const [state, dispatch] = useReducer(PROGRESS_ACTIONS, null, () => {
    const stored = loadState()
    const merged = stored ? { ...initialState, ...stored } : initialState
    merged.schemaVersion = merged.schemaVersion || SCHEMA_VERSION
    // Run registered migrations in ascending order.
    let version = merged.schemaVersion
    while (MIGRATIONS[version]) {
      merged.schemaVersion = version
      Object.assign(merged, MIGRATIONS[version](merged))
      merged.schemaVersion = version + 1
      version = merged.schemaVersion
    }
    merged.schemaVersion = SCHEMA_VERSION
    merged.profile = { ...initialState.profile, ...(merged.profile || {}) }
    merged.settings = { ...initialState.settings, ...(merged.settings || {}) }
      // The coding workspace is nested one level deeper, so a plain
      // `{ ...initialState, ...stored }` above would drop every workspace
      // default for anyone whose saved state already has a `workspace` key.
      // Merge it (and its settings) explicitly so old saves keep working and
      // new settings keys always have a default.
      merged.workspace = { ...initialState.workspace, ...(merged.workspace || {}) }
      merged.workspace.settings = {
        ...initialState.workspace.settings,
        ...(merged.workspace.settings || {}),
      }
    // Older saved states predate the project fields; normalize so the actions
    // never read undefined project structures.
    merged.projectProgress = merged.projectProgress || {}
    merged.projectReflections = merged.projectReflections || {}
    merged.projectTags = merged.projectTags || {}
    // Older saved states also predate the debugging fields.
    merged.debugCompleted = merged.debugCompleted || {}
    merged.debugAttempts = merged.debugAttempts || {}
    merged.debugHints = merged.debugHints || {}
    merged.debugFailures = merged.debugFailures || {}
    merged.debugStats = {
      challengesCompleted: 0,
      debuggingXp: 0,
      attempts: 0,
      hintsUsed: 0,
      errorsEncountered: {},
      errorCategories: {},
      dailyCompleted: 0,
      ...(merged.debugStats || {}),
    }
    merged.dailyDebug = merged.dailyDebug || {}
    // Older saved states predate the cybersecurity academy fields.
    merged.secProgress = {
      lessons: {},
      commands: {},
      tools: {},
      labs: {},
      challenges: {},
      xp: 0,
      ...(merged.secProgress || {}),
    }
    // Older saved states also predate the Section 9 academy fields.
    merged.webProgress = {
      lessons: {},
      labs: {},
      challenges: {},
      xp: 0,
      ...(merged.webProgress || {}),
    }
    merged.dataProgress = {
      lessons: {},
      labs: {},
      challenges: {},
      xp: 0,
      ...(merged.dataProgress || {}),
    }
    // Older saved states predate the course quizzes.
    merged.completedQuizzes = merged.completedQuizzes || {}
    // Older saved states predate the Coding Workspace.
    const savedWorkspace = merged.workspace || {}
    merged.workspace = {
      ...initialState.workspace,
      ...savedWorkspace,
      files: savedWorkspace.files && typeof savedWorkspace.files === 'object' ? savedWorkspace.files : {},
      openPaths: Array.isArray(savedWorkspace.openPaths) ? savedWorkspace.openPaths : [],
    }
    return merged
  })

  useEffect(() => {
    saveState(state)
  }, [state])

  const actions = {
    completeLesson: (lesson) => dispatch({ type: 'COMPLETE_LESSON', lesson }),
    completeMiniChallenge: (lesson) => dispatch({ type: 'COMPLETE_MINI_CHALLENGE', lesson }),
    completeQuiz: (quiz) => dispatch({ type: 'COMPLETE_QUIZ', quiz }),
    submitExercise: (exercise, correct) => dispatch({ type: 'SUBMIT_EXERCISE', exercise, correct }),
    completeProject: (project, rating) => dispatch({ type: 'COMPLETE_PROJECT', project, rating }),
    startProject: (project) => dispatch({ type: 'START_PROJECT', project }),
    saveProjectFiles: (projectId, files) => dispatch({ type: 'SAVE_PROJECT_FILES', projectId, files }),
    recordProjectTime: (projectId, ms) => dispatch({ type: 'RECORD_PROJECT_TIME', projectId, ms }),
    setProjectMilestone: (projectId, index) => dispatch({ type: 'SET_PROJECT_MILESTONE', projectId, index }),
    completeProjectMilestone: (project, milestoneIndex) =>
      dispatch({ type: 'COMPLETE_PROJECT_MILESTONE', project, milestoneIndex }),
    runProjectTests: (project, passed) => dispatch({ type: 'RUN_PROJECT_TESTS', project, passed }),
    recordProjectHint: (projectId) => dispatch({ type: 'RECORD_PROJECT_HINT', projectId }),
    saveProjectReflection: (projectId, text, rating) =>
      dispatch({ type: 'SAVE_PROJECT_REFLECTION', projectId, text, rating }),
    toggleBookmark: (lessonId) => dispatch({ type: 'TOGGLE_BOOKMARK', lessonId }),
    addNote: (note) => dispatch({ type: 'ADD_NOTE', note }),
    updateNote: (id, title, body) => dispatch({ type: 'UPDATE_NOTE', id, title, body }),
    deleteNote: (id) => dispatch({ type: 'DELETE_NOTE', id }),
    recordDebugAttempt: (challengeId, error) => dispatch({ type: 'RECORD_DEBUG_ATTEMPT', challengeId, error }),
    recordDebugHint: (challengeId) => dispatch({ type: 'RECORD_DEBUG_HINT', challengeId }),
    completeDebugChallenge: (challenge, meta) => dispatch({ type: 'COMPLETE_DEBUG_CHALLENGE', challenge, meta }),
    setDailyDebug: (date, challengeId) => dispatch({ type: 'SET_DAILY_DEBUG', date, challengeId }),
    completeSecLesson: (lesson) => dispatch({ type: 'COMPLETE_SEC_LESSON', lesson }),
    completeSecCommand: (commandId) => dispatch({ type: 'COMPLETE_SEC_COMMAND', commandId }),
    completeSecTool: (toolId) => dispatch({ type: 'COMPLETE_SEC_TOOL', toolId }),
    completeSecLab: (lab) => dispatch({ type: 'COMPLETE_SEC_LAB', lab }),
    completeSecChallenge: (challenge) => dispatch({ type: 'COMPLETE_SEC_CHALLENGE', challenge }),
    completeWebLesson: (lesson) => dispatch({ type: 'COMPLETE_WEB_LESSON', lesson }),
    completeWebLab: (lab) => dispatch({ type: 'COMPLETE_WEB_LAB', lab }),
    completeWebChallenge: (challenge) => dispatch({ type: 'COMPLETE_WEB_CHALLENGE', challenge }),
    completeDataLesson: (lesson) => dispatch({ type: 'COMPLETE_DATA_LESSON', lesson }),
    completeDataLab: (lab) => dispatch({ type: 'COMPLETE_DATA_LAB', lab }),
    completeDataChallenge: (challenge) => dispatch({ type: 'COMPLETE_DATA_CHALLENGE', challenge }),
    resetProgress: () => dispatch({ type: 'RESET' }),
    restoreState: (newState) => dispatch({ type: 'RESTORE', state: newState }),
    saveProfile: (profile) => dispatch({ type: 'SAVE_PROFILE', profile }),
    saveSettings: (settings) => dispatch({ type: 'SAVE_SETTINGS', settings }),
    saveWorkspaceFiles: (files) => dispatch({ type: 'SAVE_WORKSPACE_FILES', files }),
    setWorkspaceActive: (path) => dispatch({ type: 'SET_WORKSPACE_ACTIVE', path }),
    closeWorkspaceFile: (path) => dispatch({ type: 'CLOSE_WORKSPACE_FILE', path }),
    setWorkspaceEntry: (entry) => dispatch({ type: 'SET_WORKSPACE_ENTRY', entry }),
    setWorkspaceDirs: (dirs) => dispatch({ type: 'SET_WORKSPACE_DIRS', dirs }),
    recordWorkspaceRun: (run) => dispatch({ type: 'RECORD_WORKSPACE_RUN', run }),
    resetWorkspaceFiles: (starter) => dispatch({ type: 'RESET_WORKSPACE_FILES', starter }),
      setWorkspaceSetting: (key, value) => dispatch({ type: 'SET_WORKSPACE_SETTING', key, value }),
  }

  return { state, actions }
}