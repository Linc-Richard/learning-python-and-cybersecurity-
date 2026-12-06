import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '../hooks/useTheme'
import { useProgress } from './progressReducer'
import { getLevelInfo, MAX_LEVEL } from '../utils/levels'
import { getStreak, todayStr } from '../utils/dates'
import { evaluateAchievements, unlockedCount } from '../services/achievements'
import { projectById } from '../data/projects/index'
import { pickDailyDebugChallenge } from '../data/debugging/index'

export const PAGES = {
  DASHBOARD: 'dashboard',
  WORKSPACE: 'workspace',
  COURSE: 'course',
  LEARN: 'learn',
  PRACTICE: 'practice',
  DEBUGGING: 'debugging',
  PROJECTS: 'projects',
  CYBERSECURITY: 'cybersecurity',
  WEBDEV: 'webdev',
  DATA: 'data',
  ENVIRONMENTS: 'environments',
  PROGRESS: 'progress',
  ACHIEVEMENTS: 'achievements',
  NOTES: 'notes',
  SETTINGS: 'settings',
  PORTFOLIO: 'portfolio',
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const theme = useTheme()
  const progress = useProgress()
  const [route, setRoute] = useState({ page: PAGES.DASHBOARD, params: {} })

  // A page with unsaved work (the coding workspace) registers a guard here.
  // Every navigation goes through `navigate`, so the sidebar, lessons, projects
  // and command palette all get the same "you have unsaved changes" prompt
  // instead of only the buttons that happen to remember to check.
  const guardRef = useRef(null)
  const [guardVersion, setGuardVersion] = useState(0)

  const setNavigationGuard = useCallback((guard) => {
    guardRef.current = guard
    setGuardVersion((n) => n + 1)
  }, [])

  const navigate = useCallback(
    (page, params = {}) => {
      const guard = guardRef.current
      if (guard && typeof guard === 'function') {
        // The guard owns the decision; it may navigate itself once the learner
        // has chosen what to do with their unsaved work.
        if (guard(page, params) === false) return
      }
      setRoute({ page, params })
    },
    // guardVersion only exists to keep this callback in step with the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [guardVersion],
  )

  // Daily Debug: one deterministic challenge per calendar day; done once the
  // picked challenge is completed (never re-picked the same day, no farming).
  const dailyDebug = useMemo(() => {
    const today = todayStr()
    if (progress.state.dailyDebug && progress.state.dailyDebug.date === today && progress.state.dailyDebug.done === true) {
      return { date: today, challenge: null, done: true }
    }
    const challenge = pickDailyDebugChallenge(progress.state, today)
    return { date: today, challenge, done: false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.state.dailyDebug, progress.state.debugCompleted])

  // Low-resource mode: applied as a data attribute so CSS can dial back
  // animations and heavy effects (see global.css).
  useEffect(() => {
    try {
      const low = progress.state.settings && progress.state.settings.lowResource === true
      document.documentElement.setAttribute('data-low-resource', low ? 'true' : 'false')
    } catch {
      // never crash when the documentElement is unavailable (SSR/tests)
    }
  }, [progress.state.settings])

  const value = useMemo(() => {
    const { state } = progress
    const streak = getStreak(state.activityDays)
    const levelInfo = getLevelInfo(state.xp)
    const achievements = evaluateAchievements(state)
    const achieved = unlockedCount(state)

    const continueLearning = (levels) => {
      for (const level of levels) {
        for (const lesson of level.lessons) {
          if (!state.completedLessons[lesson.id]) {
            return { lesson, level, lessonNumber: lesson.number }
          }
        }
      }
      return null
    }

    const continueProject = () => {
      // Active project first, then the most recently started incomplete one.
      const candidates = state.activeProjectId
        ? [state.activeProjectId]
        : Object.keys(state.projectProgress || {}).sort((a, b) => {
            const pa = state.projectProgress[a]
            const pb = state.projectProgress[b]
            return (pa && pb ? (pa.lastActiveAt > pb.lastActiveAt ? -1 : 1) : 0)
          })
      for (const id of candidates) {
        const progress = state.projectProgress && state.projectProgress[id]
        if (progress && progress.status !== 'completed') {
          const project = projectById(id)
          if (project) return { project, progress }
        }
      }
      return null
    }

    return {
      ...theme,
      ...progress,
      route,
      navigate,
    setNavigationGuard,
      streak,
      levelInfo,
      levelMaxed: levelInfo.level >= MAX_LEVEL,
      achievements,
      achievedCount: achieved,
      dailyDebug,
      continueLearning,
      continueProject,
    }
  }, [theme, progress, route, navigate, dailyDebug])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}