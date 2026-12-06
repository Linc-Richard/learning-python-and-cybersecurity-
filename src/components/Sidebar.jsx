import { useApp, PAGES } from '../context/AppContext'

const NAV_ITEMS = [
  { page: PAGES.DASHBOARD, label: 'Dashboard', short: 'D' },
  { page: PAGES.COURSE, label: 'Course', short: 'C' },
  { page: PAGES.LEARN, label: 'Learn', short: 'L' },
  { page: PAGES.PRACTICE, label: 'Practice', short: 'P' },
  { page: PAGES.DEBUGGING, label: 'Debugging Lab', short: 'Dg' },
  { page: PAGES.PROJECTS, label: 'Projects', short: 'Pr' },
    { page: PAGES.WORKSPACE, label: 'Workspace', short: 'W' },
  { page: PAGES.CYBERSECURITY, label: 'Security', short: 'S' },
  { page: PAGES.WEBDEV, label: 'Web Dev', short: 'Ws' },
  { page: PAGES.DATA, label: 'Data', short: 'Da' },
  { page: PAGES.ENVIRONMENTS, label: 'Environments', short: 'En' },
  { page: PAGES.PROGRESS, label: 'Progress', short: 'Pg' },
  { page: PAGES.ACHIEVEMENTS, label: 'Achievements', short: 'A' },
  { page: PAGES.NOTES, label: 'Notes', short: 'N' },
  { page: PAGES.PORTFOLIO, label: 'Portfolio', short: 'Fo' },
  { page: PAGES.SETTINGS, label: 'Settings', short: 'S' },
]

export default function Sidebar({ onNavigate }) {
  const { route, navigate, achievements, theme, toggleTheme } = useApp()

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <button className="logo" onClick={() => navigate(PAGES.DASHBOARD)}>
        <span className="logo-mark">PX</span>
        <span className="logo-text">PythonNexus</span>
      </button>

      <nav className="side-nav">
        {NAV_ITEMS.map((item) => {
          const active = route.page === item.page
          const badge =
            item.page === PAGES.ACHIEVEMENTS
              ? `${achievements.filter((a) => a.unlocked).length}/${achievements.length}`
              : null
          return (
            <button
              key={item.page}
              className={`side-link${active ? ' side-link--active' : ''}`}
              onClick={() => {
                navigate(item.page)
                onNavigate?.()
              }}
              aria-current={active ? 'page' : undefined}
            >
              <span className="side-link-mark">{item.short}</span>
              <span className="side-link-label">{item.label}</span>
              {badge !== null && <span className="side-link-badge">{badge}</span>}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="side-link" onClick={toggleTheme}>
          <span className="side-link-mark">{theme === 'dark' ? 'D' : 'L'}</span>
          <span className="side-link-label">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </div>
    </aside>
  )
}