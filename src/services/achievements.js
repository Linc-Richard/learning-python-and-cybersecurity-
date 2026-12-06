// Achievement definitions and evaluation.
// Each achievement has a check(state) function that reads the persisted
// progress object and returns whether the achievement is unlocked.

import { getStreak } from '../utils/dates'
import { WEB_LESSONS } from '../data/web/index'
import { DATA_LESSONS } from '../data/dataacad/index'

function countKeys(obj) {
  return obj && typeof obj === 'object' ? Object.keys(obj).length : 0
}

function addStreak(state) {
  return { ...state, _streak: getStreak(state.activityDays) }
}

let levels = []

// Bind the curriculum after it is imported by the app to avoid a circular
// module dependency at load time.
export function bindCurriculum(curriculumLevels) {
  levels = curriculumLevels
}

function lessonsInLevel(levelNumber) {
  const level = levels.find((l) => l.number === levelNumber)
  return level ? level.lessons : []
}

function levelCompleted(state, levelNumber) {
  const lessons = lessonsInLevel(levelNumber)
  if (lessons.length === 0) return false
  return lessons.every((l) => !!(state.completedLessons && state.completedLessons[l.id]))
}

export const ACHIEVEMENTS = [
  {
    id: 'first-lesson',
    name: 'First Lesson',
    description: 'Complete your very first lesson.',
    check: (s) => countKeys(s.completedLessons) >= 1,
  },
  {
    id: 'first-code-run',
    name: 'First Code Run',
    description: 'Submit your first piece of code for checking.',
    check: (s) => countKeys(s.exerciseSubmissions) >= 1,
  },
  {
    id: 'first-exercise',
    name: 'First Exercise',
    description: 'Complete your first exercise correctly.',
    check: (s) => countKeys(s.completedExercises) >= 1,
  },
  {
    id: 'exercises-10',
    name: '10 Exercises',
    description: 'Complete 10 exercises correctly.',
    check: (s) => countKeys(s.completedExercises) >= 10,
  },
  {
    id: 'exercises-50',
    name: '50 Exercises',
    description: 'Complete 50 exercises correctly.',
    check: (s) => countKeys(s.completedExercises) >= 50,
  },
  {
    id: 'exercises-100',
    name: '100 Exercises',
    description: 'Complete 100 exercises correctly.',
    check: (s) => countKeys(s.completedExercises) >= 100,
  },
  {
    id: 'streak-7',
    name: '7 Day Streak',
    description: 'Stay active for 7 days in a row.',
    check: (s) => s._streak >= 7,
  },
  {
    id: 'streak-30',
    name: '30 Day Streak',
    description: 'Stay active for 30 days in a row.',
    check: (s) => s._streak >= 30,
  },
  {
    id: 'foundations',
    name: 'Python Foundations Complete',
    description: 'Complete every lesson in Level 1.',
    check: (s) => levelCompleted(s, 1),
  },
  {
    id: 'functions-master',
    name: 'Functions Master',
    description: 'Complete every lesson in Level 4 (Functions).',
    check: (s) => levelCompleted(s, 4),
  },
  {
    id: 'first-project',
    name: 'First Project',
    description: 'Complete your first mini-project.',
    check: (s) => countKeys(s.completedProjects) >= 1,
  },
  {
    id: 'level-10',
    name: 'Level 10',
    description: 'Reach the top level.',
    check: (s) => (s.xp || 0) >= 5100,
  },
  {
    id: 'projects-3',
    name: 'Project Builder',
    description: 'Complete 3 projects.',
    check: (s) => countKeys(s.completedProjects) >= 3,
  },
  {
    id: 'projects-10',
    name: 'Habit of Shipping',
    description: 'Complete 10 projects.',
    check: (s) => countKeys(s.completedProjects) >= 10,
  },
  {
    id: 'projects-master',
    name: 'Catalog Complete',
    description: 'Finish all 36 projects.',
    check: (s) => countKeys(s.completedProjects) >= 36,
  },
  {
    id: 'tier-intermediate',
    name: 'Intermediate Builder',
    description: 'Complete your first intermediate project.',
    check: (s) => completedTier(s, 'intermediate'),
  },
  {
    id: 'tier-advanced',
    name: 'Advanced Builder',
    description: 'Complete your first advanced project.',
    check: (s) => completedTier(s, 'advanced'),
  },
  {
    id: 'tier-professional',
    name: 'Professional Portfolio',
    description: 'Complete your first professional project.',
    check: (s) => completedTier(s, 'professional'),
  },
  {
    id: 'multi-file',
    name: 'Multi-file Program',
    description: 'Complete a project with more than one source file.',
    check: (s) => anyProjectWith(s, (t) => (t.fileCount || 0) >= 3 && t.tier !== undefined),
  },
  {
    id: 'sqlite',
    name: 'Database Builder',
    description: 'Complete a project that uses SQLite.',
    check: (s) => anyProjectWith(s, (t) => (t.concepts || []).some((c) => /sqlite|database/i.test(c))),
  },
  {
    id: 'api',
    name: 'API Connector',
    description: 'Complete a project that talks to an API.',
    check: (s) => anyProjectWith(s, (t) => (t.concepts || []).some((c) => /api|request|http/i.test(c))),
  },
  {
    id: 'automation',
    name: 'Automation Engineer',
    description: 'Complete a project that automates a real task.',
    check: (s) => anyProjectWith(s, (t) => (t.concepts || []).some((c) => /automation|pathlib|file|os\b/i.test(c))),
  },
  // ----------------------------------------------------------------- Debugging
  {
    id: 'first-bug',
    name: 'First Bug Fixed',
    description: 'Solve your first Debugging Lab challenge.',
    check: (s) => debugCount(s) >= 1,
  },
  {
    id: 'debug-apprentice',
    name: 'Debug Apprentice',
    description: 'Solve 5 Debugging Lab challenges.',
    check: (s) => debugCount(s) >= 5,
  },
  {
    id: 'detective-10',
    name: 'Bug Detective',
    description: 'Solve 10 Debugging Lab challenges.',
    check: (s) => debugCount(s) >= 10,
  },
  {
    id: 'detective-25',
    name: 'Squad Detective',
    description: 'Solve 25 Debugging Lab challenges.',
    check: (s) => debugCount(s) >= 25,
  },
  {
    id: 'detective-50',
    name: 'Debugging Champion',
    description: 'Solve 50 Debugging Lab challenges.',
    check: (s) => debugCount(s) >= 50,
  },
  {
    id: 'debug-expert',
    name: 'Debug Expert',
    description: 'Solve every Debugging Lab challenge.',
    check: (s) => debugCount(s) >= 23,
  },
  {
    id: 'syntax-slayer',
    name: 'Syntax Slayer',
    description: 'Solve 3 challenges with syntax errors.',
    check: (s) => (debugCat(s).syntax || 0) >= 3,
  },
  {
    id: 'exception-explorer',
    name: 'Exception Explorer',
    description: 'Trace and solve 3 runtime exceptions.',
    check: (s) => (debugCat(s).runtime || 0) >= 3,
  },
  {
    id: 'logic-detective',
    name: 'Logic Detective',
    description: 'Fix 3 silent logical bugs.',
    check: (s) => (debugCat(s).logical || 0) >= 3,
  },
  {
    id: 'daily-debug-3',
    name: 'Daily Defender',
    description: 'Complete the Daily Debug on 3 different days.',
    check: (s) => ((s.debugStats && s.debugStats.dailyCompleted) || 0) >= 3,
  },
  // ---------------------------------------------------------- Cybersecurity
  {
    id: 'cybersecurity-beginner',
    name: 'Cybersecurity Beginner',
    description: 'Complete your first Cybersecurity Academy lesson.',
    check: (s) => secLessonsDone(s) >= 1,
  },
  {
    id: 'linux-explorer',
    name: 'Linux Explorer',
    description: 'Complete all Linux Essentials lessons.',
    check: (s) => secLessonIdsDone(s, ['sec-linux-os', 'sec-linux-process-users', 'sec-permissions', 'sec-terminal-env']) >= 4,
  },
  {
    id: 'network-foundations',
    name: 'Network Foundations',
    description: 'Complete all Networking Fundamentals lessons.',
    check: (s) =>
      secLessonIdsDone(s, ['sec-net-ip-mac-ports', 'sec-net-tcp-udp-dns-dhcp', 'sec-net-http-https-tls', 'sec-net-client-server-routers']) >= 4,
  },
  {
    id: 'command-line-adept',
    name: 'Command Line Adept',
    description: 'Practice 8 different terminal commands.',
    check: (s) => secCount(s, 'commands') >= 8,
  },
  {
    id: 'python-security-builder',
    name: 'Python Security Builder',
    description: 'Complete 3 Real-World Python lessons in the academy.',
    check: (s) => rwLessonsDone(s) >= 3,
  },
  {
    id: 'security-analyst-beginner',
    name: 'Security Analyst',
    description: 'Complete 3 Security Labs.',
    check: (s) => secCount(s, 'labs') >= 3,
  },
  {
    id: 'challenge-runner-3',
    name: 'Challenge Runner',
    description: 'Solve 3 security challenges.',
    check: (s) => secCount(s, 'challenges') >= 3,
  },
  {
    id: 'tool-explorer',
    name: 'Tool Explorer',
    description: 'Explore 4 tools in the tool directory.',
    check: (s) => secCount(s, 'tools') >= 4,
  },
  {
    id: 'security-lab-graduate',
    name: 'Security Lab Graduate',
    description: 'Complete 5 of the 6 Security Labs.',
    check: (s) => secCount(s, 'labs') >= 5,
  },
  // ------------------------------------------------------- Web Development
  {
    id: 'web-builder-start',
    name: 'Web Builder',
    description: 'Complete your first Web Development Academy lesson.',
    check: (s) => webLessonsDone(s) >= 1,
  },
  {
    id: 'web-html-css-basics',
    name: 'HTML & CSS Hands-On',
    description: 'Complete all five HTML and CSS web lessons.',
    check: (s) =>
      trackIdsDone(
        s,
        webProgress,
        ['wb-html-document', 'wb-html-media-links', 'wb-html-forms', 'wb-css-selectors', 'wb-css-layout'],
      ) >= 5,
  },
  {
    id: 'web-full-stack',
    name: 'Full Stack Builder',
    description: 'Complete one web lab and one web challenge.',
    check: (s) => webCount(s, 'labs') >= 1 && webCount(s, 'challenges') >= 1,
  },
  {
    id: 'web-foundations-full',
    name: 'Web Academy Graduate',
    description: 'Complete every web development lesson.',
    check: (s) => webLessonsDone(s) >= WEB_LESSONS.length,
  },
  // ---------------------------------------------------------- Data Analysis
  {
    id: 'data-first-lesson',
    name: 'Data Starter',
    description: 'Complete your first Data Analysis Academy lesson.',
    check: (s) => dataLessonsDone(s) >= 1,
  },
  {
    id: 'data-pandas-practitioner',
    name: 'Pandas Practitioner',
    description: 'Complete all four Pandas data lessons.',
    check: (s) =>
      trackIdsDone(
        s,
        dataProgress,
        ['dt-pandas-series', 'dt-pandas-dataframes', 'dt-pandas-filter-sort', 'dt-pandas-group-aggregate'],
      ) >= 4,
  },
  {
    id: 'data-explorer-hands-on',
    name: 'Data Explorer',
    description: 'Complete one data lab and one data challenge.',
    check: (s) => dataCount(s, 'labs') >= 1 && dataCount(s, 'challenges') >= 1,
  },
  {
    id: 'data-academy-graduate',
    name: 'Data Academy Graduate',
    description: 'Complete every data analysis lesson.',
    check: (s) => dataLessonsDone(s) >= DATA_LESSONS.length,
  },
]

export { ACHIEVEMENTS as default }

/**
 * Evaluate every achievement against a progress state.
 * Returns [{...achievement, unlocked}].
 */
export function evaluateAchievements(state) {
  const enriched = addStreak(state)
  return ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: Boolean(a.check(enriched)),
  }))
}

/**
 * Number of unlocked achievements for a state.
 */
export function unlockedCount(state) {
  return evaluateAchievements(state).filter((a) => a.unlocked).length
}

function completedTier(state, tier) {
  const tags = state.projectTags || {}
  return Object.keys(tags).some((id) => {
    const t = tags[id]
    return t && t.tier === tier && !!state.completedProjects[id]
  })
}

function anyProjectWith(state, predicate) {
  const tags = state.projectTags || {}
  return Object.keys(tags).some((id) => {
    const t = tags[id]
    return t && predicate(t) && !!state.completedProjects[id]
  })
}

function debugCount(state) {
  return (state.debugStats && state.debugStats.challengesCompleted) || 0
}

function debugCat(state) {
  return (state.debugStats && state.debugStats.errorCategories) || {}
}

function secProgress(state) {
  return state.secProgress || { lessons: {}, commands: {}, tools: {}, labs: {}, challenges: {}, xp: 0 }
}

function secCount(state, key) {
  const collection = secProgress(state)[key]
  return collection && typeof collection === 'object' ? Object.keys(collection).length : 0
}

function secLessonsDone(state) {
  return secCount(state, 'lessons')
}

function webProgress(state) {
  return state.webProgress || { lessons: {}, labs: {}, challenges: {}, xp: 0 }
}

function dataProgress(state) {
  return state.dataProgress || { lessons: {}, labs: {}, challenges: {}, xp: 0 }
}

function trackCount(state, track, key) {
  const collection = track(state)[key]
  return collection && typeof collection === 'object' ? Object.keys(collection).length : 0
}

function trackIdsDone(state, track, ids) {
  const done = track(state).lessons || {}
  return ids.filter((id) => !!done[id]).length
}

function webCount(state, key) {
  return trackCount(state, webProgress, key)
}

function dataCount(state, key) {
  return trackCount(state, dataProgress, key)
}

function webLessonsDone(state) {
  return webCount(state, 'lessons')
}

function dataLessonsDone(state) {
  return dataCount(state, 'lessons')
}

function secLessonIdsDone(state, ids) {
  const done = secProgress(state).lessons || {}
  return ids.filter((id) => !!done[id]).length
}

function rwLessonsDone(state) {
  const done = secProgress(state).lessons || {}
  return Object.keys(done).filter((id) => id.startsWith('rw-')).length
}