import { useEffect, useMemo, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import { useShortcuts } from '../hooks/useShortcuts'
import { allLessons as legacyLessons, allExercises as legacyExercises } from '../data'
import {
  MODULES,
  allLessons as courseLessons,
  allExercises as courseExercises,
  allQuizzes as courseQuizzes,
  moduleForLesson,
} from '../data/course/index'
import { ALL_DEBUG_CHALLENGES, ERROR_LIBRARY } from '../data/debugging'
import { WEB_LESSONS } from '../data/web/index'
import { DATA_LESSONS } from '../data/dataacad/index'
import { ACADEMY_INDEX_PROJECTS } from '../data/projects/index'
import { buildExportPayload } from '../services/storage'

const TITLES = {
  [PAGES.DASHBOARD]: 'Dashboard',
  [PAGES.COURSE]: 'Course',
  [PAGES.LEARN]: 'Learn',
  [PAGES.PRACTICE]: 'Practice',
  [PAGES.PROJECTS]: 'Projects',
  [PAGES.PROGRESS]: 'Progress',
  [PAGES.ACHIEVEMENTS]: 'Achievements',
  [PAGES.NOTES]: 'Notes',
  [PAGES.PORTFOLIO]: 'Portfolio',
  [PAGES.SETTINGS]: 'Settings',
}

const TYPE = {
  LESSON: 'Lesson',
  COURSE_LESSON: 'Course',
  EXERCISE: 'Exercise',
  COURSE_EXERCISE: 'Course',
  MODULE: 'Module',
  QUIZ: 'Quiz',
  PROJECT: 'Project',
  DEBUG: 'Debug',
  ERROR: 'Error',
  WEB: 'WebDev',
  DATA: 'DataAcademy',
  COMMAND: 'Command',
}

export const SHORTCUTS = [
  { keys: 'Ctrl+K', action: 'Open the search / command palette' },
  { keys: 'Ctrl+B', action: 'Toggle the sidebar navigation' },
  { keys: '?', action: 'Show this keyboard help (not while typing)' },
  { keys: 'Ctrl+Enter', action: 'Run Python in the workspace, editor and challenges' },
  { keys: 'Ctrl+S', action: 'Save the active project files' },
  { keys: 'Esc', action: 'Close dialogs and overlays' },
]

// Commands made available in the search palette (pages + quick actions).
const COMMANDS = [
  { id: 'go-dashboard', text: 'Go to Dashboard home', label: 'Dashboard', sub: 'Command · Jump to page', page: PAGES.DASHBOARD, params: {} },
  { id: 'go-course', text: 'Go to Course learning path', label: 'Course', sub: 'Command · Jump to page', page: PAGES.COURSE, params: {} },
  { id: 'go-learning', text: 'Go to Learn legacy course', label: 'Learn', sub: 'Command · Jump to page', page: PAGES.LEARN, params: {} },
  { id: 'go-projects', text: 'Go to Projects', label: 'Projects', sub: 'Command · Jump to page', page: PAGES.PROJECTS, params: {} },
  { id: 'go-debugging', text: 'Go to the Debugging Lab', label: 'Debugging Lab', sub: 'Command · Jump to page', page: PAGES.DEBUGGING, params: {} },
  { id: 'go-cyber', text: 'Go to Cybersecurity', label: 'Cybersecurity', sub: 'Command · Jump to page', page: PAGES.CYBERSECURITY, params: {} },
  { id: 'go-web', text: 'Go to the Web Development Academy', label: 'Web Development', sub: 'Command · Jump to page', page: PAGES.WEBDEV, params: {} },
  { id: 'go-data', text: 'Go to the Data Analysis Academy', label: 'Data Analysis', sub: 'Command · Jump to page', page: PAGES.DATA, params: {} },
  { id: 'go-environments', text: 'Go to Environments (Python setup advice)', label: 'Environments', sub: 'Command · Jump to page', page: PAGES.ENVIRONMENTS, params: {} },
  { id: 'go-progress', text: 'Go to Progress statistics', label: 'Progress', sub: 'Command · Jump to page', page: PAGES.PROGRESS, params: {} },
  { id: 'go-achievements', text: 'Go to Achievements', label: 'Achievements', sub: 'Command · Jump to page', page: PAGES.ACHIEVEMENTS, params: {} },
  { id: 'go-notes', text: 'Go to Notes', label: 'Notes', sub: 'Command · Jump to page', page: PAGES.NOTES, params: {} },
  { id: 'go-portfolio', text: 'Go to the Portfolio builder', label: 'Portfolio', sub: 'Command · Jump to page', page: PAGES.PORTFOLIO, params: {} },
  { id: 'go-settings', text: 'Go to Settings', label: 'Settings', sub: 'Command · Jump to page', page: PAGES.SETTINGS, params: {} },
  { id: 'action-theme', text: 'Toggle dark and light theme', label: 'Toggle theme', sub: 'Command · Quick action', page: null, params: {}, action: 'toggle-theme' },
  { id: 'action-backup', text: 'Download a backup of your data', label: 'Backup data', sub: 'Command · Quick action', page: null, params: {}, action: 'download-backup' },
  { id: 'action-shortcuts', text: 'Show keyboard shortcuts help', label: 'Keyboard shortcuts', sub: 'Command · Quick action', page: null, params: {}, action: 'show-help' },
]

// Static offline index over every searchable piece of the app. Built once at
// import time; the modal just filters live. Nothing leaves this device.
const INDEX = (() => {
  const entries = []

  legacyExercises().forEach((e) => {
    entries.push({
      text: `${e.question} ${e.topic} exercise`,
      type: TYPE.EXERCISE,
      label: e.question,
      sub: `Exercise · ${e.topic}`,
      page: PAGES.LEARN,
      params: { lessonId: e.lessonId, levelNumber: e.levelNumber },
    })
  })
  legacyLessons().forEach((l) => {
    entries.push({
      text: l.title,
      type: TYPE.LESSON,
      label: l.title,
      sub: `Lesson · Level ${l.levelNumber}`,
      page: PAGES.LEARN,
      params: { lessonId: l.id, levelNumber: l.levelNumber },
    })
  })
  courseLessons().forEach((l) => {
    const module = moduleForLesson(l.id)
    if (!module) return
    entries.push({
      text: l.title,
      type: TYPE.COURSE_LESSON,
      label: l.title,
      sub: `Course lesson · ${l.stageTitle}`,
      page: PAGES.COURSE,
      params: { stage: module.stageId, module: module.id, lesson: l.id },
    })
  })
  courseExercises().forEach((e) => {
    const module = moduleForLesson(e.lessonId)
    if (!module) return
    entries.push({
      text: `${e.question} ${e.topic} exercise`,
      type: TYPE.COURSE_EXERCISE,
      label: e.question,
      sub: `Course exercise · ${e.topic}`,
      page: PAGES.COURSE,
      params: { stage: module.stageId, module: module.id, lesson: e.lessonId },
    })
  })
  MODULES.forEach((m) => {
    entries.push({
      text: `${m.title} ${m.description} module`,
      type: TYPE.MODULE,
      label: m.title,
      sub: `Module · ${m.stageTitle}`,
      page: PAGES.COURSE,
      params: { stage: m.stageId, module: m.id },
    })
  })
  courseQuizzes().forEach((q) => {
    const module = MODULES.find((m) => m.quiz && m.quiz.id === q.id)
    if (!module) return
    entries.push({
      text: `${q.title} quiz`,
      type: TYPE.QUIZ,
      label: q.title,
      sub: `Quiz · ${module.title}`,
      page: PAGES.COURSE,
      params: { stage: module.stageId, module: module.id, quiz: q.id },
    })
  })
  ACADEMY_INDEX_PROJECTS.forEach((p) => {
    entries.push({
      text: p.title,
      type: TYPE.PROJECT,
      label: p.title,
      sub: `Project · ${p.tier} tier`,
      page: PAGES.PROJECTS,
      params: { projectId: p.id, view: 'overview' },
    })
  })
  ALL_DEBUG_CHALLENGES.forEach((c) => {
    entries.push({
      text: c.title,
      type: TYPE.DEBUG,
      label: c.title,
      sub: `Debug challenge · from ${c.code}`,
      page: PAGES.DEBUGGING,
      params: { open: c.id },
    })
  })
  ERROR_LIBRARY.forEach((e) => {
    entries.push({
      text: `${e.name} ${e.kind} ${e.meaning || ''}`,
      type: TYPE.ERROR,
      label: e.name,
      sub: `Error library · ${e.kind || ''}`,
      page: PAGES.DEBUGGING,
      params: {},
    })
  })
  WEB_LESSONS.forEach((l) => {
    entries.push({
      text: l.title,
      type: TYPE.WEB,
      label: l.title,
      sub: 'Web Development Academy lesson',
      page: PAGES.WEBDEV,
      params: { tab: 'roadmap', lessonId: l.id },
    })
  })
  DATA_LESSONS.forEach((l) => {
    entries.push({
      text: l.title,
      type: TYPE.DATA,
      label: l.title,
      sub: 'Data Analysis Academy lesson',
      page: PAGES.DATA,
      params: { tab: 'roadmap', lessonId: l.id },
    })
  })
  COMMANDS.forEach((c) => {
    entries.push({ ...c, type: TYPE.COMMAND })
  })

  return entries
})()

function norm(s) {
  return String(s || '').toLowerCase()
}

function GlobalSearch({ open, onClose, onHelp }) {
  const { navigate, toggleTheme, state } = useApp()
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = norm(query).trim()
    if (!q) return []
    return INDEX.filter((e) => norm(e.text).includes(q)).slice(0, 40)
  }, [query])

  if (!open) return null

  function activate(hit) {
    if (hit.action === 'toggle-theme') {
      toggleTheme()
      onClose()
      return
    }
    if (hit.action === 'download-backup') {
      const payload = buildExportPayload(state)
      if (payload) {
        const blob = new Blob([payload], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `pythonnexus-backup-${new Date().toISOString().slice(0, 10)}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      }
      onClose()
      return
    }
    if (hit.action === 'show-help') {
      onClose()
      onHelp()
      return
    }
    if (hit.page) {
      navigate(hit.page, hit.params)
      onClose()
      return
    }
    onClose()
  }

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" role="dialog" aria-modal="true" aria-label="Search and commands" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-head">
          <input
            autoFocus
            className="input search-input"
            placeholder="Search lessons, exercises, modules, projects, errors, commands…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn--ghost btn--sm" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="search-results">
          {query.trim() && results.length === 0 && <p className="muted">No matches found.</p>}
          {results.map((hit, i) => (
            <button
              key={`${hit.type}-${hit.id || hit.label}-${i}`}
              className="lesson-row"
              onClick={() => activate(hit)}
            >
              <span className="lesson-row-body">
                <span className="lesson-row-title">{hit.label}</span>
                <span className="lesson-row-meta">{hit.sub}</span>
              </span>
              <span className="lesson-row-status">{hit.type}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function ShortcutsHelp({ open, onClose }) {
  if (!open) return null
  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-head">
          <h3>Keyboard shortcuts</h3>
          <button className="btn btn--ghost btn--sm" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="search-results">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="lesson-row">
              <span className="lesson-row-body">
                <span className="lesson-row-title">{s.action}</span>
              </span>
              <span className="lesson-row-status mono">{s.keys}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Topbar({ onMenu }) {
  const { route, streak, levelInfo, theme, toggleTheme } = useApp()
  const [open, setOpen] = useState(false)
  const [help, setHelp] = useState(false)
  const title = route.page === PAGES.LEARN && route.params.lessonId ? 'Lesson' : TITLES[route.page] || 'PythonNexus'

  useShortcuts()

  useEffect(() => {
    function openSearch() {
      setHelp(false)
      setOpen(true)
    }
    function showHelp() {
      setOpen(false)
      setHelp(true)
    }
    function toggleSidebar() {
      onMenu && onMenu()
    }
    window.addEventListener('pythonnexus:open-search', openSearch)
    window.addEventListener('pythonnexus:help', showHelp)
    window.addEventListener('pythonnexus:toggle-sidebar', toggleSidebar)
    return () => {
      window.removeEventListener('pythonnexus:open-search', openSearch)
      window.removeEventListener('pythonnexus:help', showHelp)
      window.removeEventListener('pythonnexus:toggle-sidebar', toggleSidebar)
    }
  }, [onMenu])

  return (
    <header className="topbar">
      <GlobalSearch open={open} onClose={() => setOpen(false)} onHelp={() => setHelp(true)} />
      <ShortcutsHelp open={help} onClose={() => setHelp(false)} />
      <button className="icon-button topbar-menu" onClick={onMenu} aria-label="Open navigation">
        <span className="menu-bar" />
        <span className="menu-bar" />
        <span className="menu-bar" />
      </button>
      <h1 className="topbar-title" title={title}>{title}</h1>
      <div className="topbar-actions">
        <button className="btn btn--ghost btn--sm" onClick={() => setOpen(true)}>
          Search…
        </button>
        <span className="chip chip--streak" title="Learning streak">Streak {streak}d</span>
        <span className="chip chip--level" title="Current level">Lv {levelInfo.level}</span>
        <button className="icon-button" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  )
}