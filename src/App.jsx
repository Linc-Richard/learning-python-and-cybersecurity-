import { lazy, Suspense } from 'react'
import { AppProvider, PAGES, useApp } from './context/AppContext'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import FirstRun from './components/FirstRun'
import Dashboard from './pages/Dashboard'
import Course from './pages/Course'

// Heavy pages are lazy-loaded so the initial bundle stays small and start-up
// is fast on low-end machines. Each page ships in its own chunk.
const Learn = lazy(() => import('./pages/Learn'))
const Practice = lazy(() => import('./pages/Practice'))
const Debugging = lazy(() => import('./pages/Debugging'))
const Cybersecurity = lazy(() => import('./pages/Cybersecurity'))
const WebAcademy = lazy(() => import('./pages/WebAcademy'))
const DataAcademy = lazy(() => import('./pages/DataAcademy'))
const Environments = lazy(() => import('./pages/Environments'))
const Projects = lazy(() => import('./pages/Projects'))
const Workspace = lazy(() => import('./pages/Workspace'))
const Progress = lazy(() => import('./pages/Progress'))
const Achievements = lazy(() => import('./pages/Achievements'))
const Notes = lazy(() => import('./pages/Notes'))
const Settings = lazy(() => import('./pages/Settings'))
const Portfolio = lazy(() => import('./pages/Portfolio'))

const PAGES_MAP = {
  [PAGES.DASHBOARD]: Dashboard,
  [PAGES.COURSE]: Course,
  [PAGES.LEARN]: Learn,
  [PAGES.PRACTICE]: Practice,
  [PAGES.DEBUGGING]: Debugging,
  [PAGES.PROJECTS]: Projects,
  [PAGES.WORKSPACE]: Workspace,
  [PAGES.CYBERSECURITY]: Cybersecurity,
  [PAGES.WEBDEV]: WebAcademy,
  [PAGES.DATA]: DataAcademy,
  [PAGES.ENVIRONMENTS]: Environments,
  [PAGES.PROGRESS]: Progress,
  [PAGES.ACHIEVEMENTS]: Achievements,
  [PAGES.NOTES]: Notes,
  [PAGES.SETTINGS]: Settings,
  [PAGES.PORTFOLIO]: Portfolio,
}

function Router() {
  const { route } = useApp()
  const Page = PAGES_MAP[route.page] || Dashboard
  return (
    <Suspense fallback={<div className="page"><p className="muted">Loading…</p></div>}>
      <Page params={route.params} />
    </Suspense>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <ErrorBoundary>
          <Router />
        </ErrorBoundary>
      </Layout>
      <FirstRun />
    </AppProvider>
  )
}