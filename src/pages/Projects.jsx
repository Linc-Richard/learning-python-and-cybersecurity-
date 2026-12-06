import { useMemo, useState } from 'react'
import { useApp, PAGES } from '../context/AppContext'
import { stageWorkspaceHandoff } from '../services/workspaceHandoff'
import { resolveProjectFiles } from '../data/projects/index'
import { getLesson } from '../data'
import { ALL_PROJECTS, TIERS, checkProjectUnlock, projectPercent } from '../data/projects/index'
import ProjectWorkspace from '../components/ProjectWorkspace'
import ProgressBar from '../components/ProgressBar'

const TIER_META = {
  beginner: { label: 'Beginner', blurb: 'First real programs — explained and fully auto-graded.' },
  intermediate: { label: 'Intermediate', blurb: 'Files, persistence, structured apps. Partially auto-graded.' },
  advanced: { label: 'Advanced', blurb: 'Architecture, security, applied domains.' },
  professional: { label: 'Professional', blurb: 'Portfolio-grade builds. Guided milestones.' },
}

const ALL_META = { label: 'All projects', blurb: `${ALL_PROJECTS.length} projects across four tiers.` }

function lockReason(project, state) {
  return checkProjectUnlock(project, state, getLesson)
}

function ProjectCard({ project, onOpen }) {
  const { state } = useApp()
  const done = !!state.completedProjects[project.id]
  const progress = state.projectProgress && state.projectProgress[project.id]
  const started = !!progress
  const unlock = lockReason(project, state)
  const percent = done ? 100 : progress ? projectPercent(project, progress) : 0
  const totalXp = project.xp.start + project.xp.milestone * project.milestones.length + project.xp.test + project.xp.complete

  return (
    <article className={`project-card${done ? ' project-card--done' : ''}${started ? ' project-card--started' : ''}`}>
      <div className="project-card-top">
        <div>
          <div className="project-title">{project.title}</div>
          <div className="project-summary">{project.tagline || project.summary}</div>
        </div>
        <span className={`badge badge--tier badge--tier-${project.tier}`}>{TIER_META[project.tier].label}</span>
      </div>

      <p className="project-desc muted">{project.summary}</p>

      <div className="project-meta">
        <span className="badge badge--xp">+{totalXp} XP</span>
        <span className="badge badge--time">{project.estimatedTime}</span>
        {done ? (
          <span className="badge badge--ok">Completed</span>
        ) : started ? (
          <span className="badge badge--info">
            {Object.keys(progress.milestonesDone || {}).length}/{project.milestones.length} milestones
          </span>
        ) : (
          <span className="badge badge--type">{project.milestones.length} milestones</span>
        )}
      </div>

      {started && !done && (
        <div className="project-progress">
          <ProgressBar value={percent} label={`${percent}% complete`} />
        </div>
      )}

      {!unlock.unlocked && (
        <p className="project-lock">
          🔒 {unlock.missing.length} prerequisite{unlock.missing.length === 1 ? '' : 's'} missing — see details.
        </p>
      )}

      <div className="project-actions">
        {done ? (
          <button className="btn btn--ghost btn--sm" onClick={() => onOpen(project.id)}>
            Review project
          </button>
        ) : !unlock.unlocked ? (
          <button className="btn btn--ghost btn--sm" onClick={() => onOpen(project.id)}>
            View details
          </button>
        ) : started ? (
          <button className="btn btn--primary btn--sm" onClick={() => onOpen(project.id, true)}>
            Continue building
          </button>
        ) : (
          <button className="btn btn--primary btn--sm" onClick={() => onOpen(project.id, true)}>
            Start building
          </button>
        )}
      </div>
    </article>
  )
}

function ProjectDetails({ project, onBack }) {
  const { state, actions, navigate } = useApp()
  const done = !!state.completedProjects[project.id]
  const progress = state.projectProgress && state.projectProgress[project.id]
  const started = !!progress
  const unlock = lockReason(project, state)
  const milestonesDone = (progress && progress.milestonesDone) || {}
  const totalXp = project.xp.start + project.xp.milestone * project.milestones.length + project.xp.test + project.xp.complete

  const handleStart = () => {
    if (!started) actions.startProject(project)
    navigate(PAGES.PROJECTS, { projectId: project.id, view: 'workspace' })
  }

  // 30: open the same project files in the full coding workspace. The project
  // workspace above stays the place that grades milestones, so nothing about the
  // existing project flow or its saved files changes.
  const handleOpenInWorkspace = () => {
    const saved = progress && progress.files && Object.keys(progress.files).length ? progress.files : null
    const files = saved || resolveProjectFiles(project, progress)
    stageWorkspaceHandoff({
      files,
      dirs: project.folders || project.dirs || [],
      entry: project.entry || 'main.py',
      open: project.entry || 'main.py',
      source: `Project: ${project.title}`,
    })
    navigate(PAGES.WORKSPACE)
  }

  return (
    <div className="project-details">
      <button className="btn btn--ghost btn--sm" onClick={onBack}>
        ← All projects
      </button>

      <header className="project-details-head">
        <div>
          <h3>{project.title}</h3>
          <div className="ws-badges">
            <span className={`badge badge--tier badge--tier-${project.tier}`}>{TIER_META[project.tier].label}</span>
            <span className="badge badge--time">{project.estimatedTime}</span>
            <span className="badge badge--xp">+{totalXp} XP</span>
            {done && <span className="badge badge--ok">Completed</span>}
          </div>
        </div>
        <div className="project-details-actions">
          {!done && unlock.unlocked && started && (
            <button className="btn btn--primary" onClick={handleStart}>
              Continue building
            </button>
          )}
          {!done && unlock.unlocked && !started && (
            <button className="btn btn--primary" onClick={handleStart}>
              Start project (+{project.xp.start} XP)
            </button>
          )}
          {done && (
            <button className="btn btn--primary" onClick={() => navigate(PAGES.PROJECTS, { projectId: project.id, view: 'workspace' })}>
              Open workspace
            </button>
          )}
          {unlock.unlocked && (
            <button
              className="btn btn--ghost"
              onClick={handleOpenInWorkspace}
              title="Open these project files in the coding workspace (editor, terminal, Problems and Tests)"
            >
              Open in Coding Workspace
            </button>
          )}
        </div>
      </header>

      <p>{project.description}</p>

      {!unlock.unlocked && (
        <div className="callout callout--warn">
          <div className="callout-title">Locked</div>
          <p className="callout-text">Complete these first:</p>
          <ul className="requirement-list">
            {unlock.missing.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {(project.goal || project.learnObjectives) && (
        <section className="project-details-section">
          <h4>What you will learn</h4>
          {project.goal && <p>{project.goal}</p>}
          <ul className="requirement-list">
            {(project.learnObjectives || project.concepts || []).map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      )}

      {project.requirements && project.requirements.length > 0 && (
        <section className="project-details-section">
          <h4>Requirements</h4>
          <ul className="requirement-list">
            {project.requirements.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </section>
      )}

      {project.concepts && project.concepts.length > 0 && (
        <section className="project-details-section">
          <h4>Concepts</h4>
          <div className="project-concepts">
            {project.concepts.map((c) => (
              <span key={c} className="badge badge--type">
                {c}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="project-details-section">
        <h4>Milestones</h4>
        <ol className="ws-milestones">
          {project.milestones.map((m, i) => {
            const d = !!milestonesDone[m.id]
            return (
              <li key={m.id} className={`ws-milestone${d ? ' ws-milestone--done' : ''}`}>
                <div className="ws-milestone-head no-cursor">
                  <span className="ws-milestone-num">M{i + 1}</span>
                  <span className="ws-milestone-title">{m.title}</span>
                  {d && <span className="ws-milestone-check">✓</span>}
                  {m.test && m.test.kind === 'check' && <span className="badge badge--type">manual</span>}
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {!unlock.unlocked || !done ? (
        <div className="project-details-actions">
          {!done && unlock.unlocked && (
            <button className="btn btn--primary" onClick={handleStart}>
              {started ? 'Continue building' : `Start project (+${project.xp.start} XP)`}
            </button>
          )}
          <button className="btn btn--ghost" onClick={onBack}>
            Back to catalog
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default function Projects({ params }) {
  const { state, navigate } = useApp()
  const [tierFilter, setTierFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [showCompleted, setShowCompleted] = useState(true)

  // Workspace route: Projects?projectId=X&view=workspace
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_PROJECTS.filter((p) => {
      if (tierFilter !== 'all' && p.tier !== tierFilter) return false
      if (!showCompleted && state.completedProjects[p.id]) return false
      if (!q) return true
      const hay = `${p.title} ${p.tagline || ''} ${p.summary} ${(p.concepts || []).join(' ')} ${(p.curriculumTopics || []).join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [tierFilter, query, showCompleted, state.completedProjects])

  if (params && params.projectId && params.view === 'workspace') {
    return (
      <div className="page page--full">
        <ProjectWorkspace projectId={params.projectId} />
      </div>
    )
  }

  const done = Object.keys(state.completedProjects).length

  const selected = selectedId ? ALL_PROJECTS.find((p) => p.id === selectedId) : null

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Projects</h2>
          <p className="muted">
            {ALL_PROJECTS.length} projects · {done} completed. Build real multi-file programs in the built-in
            workspace — beginner projects are auto-graded, higher tiers guide you with milestones.
          </p>
        </div>
      </header>

      {selected ? (
        <ProjectDetails project={selected} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          <div className="project-toolbar">
            <div className="project-filters" role="group" aria-label="Project tier filter">
              {[{ key: 'all', meta: ALL_META }, ...TIERS.map((key) => ({ key, meta: TIER_META[key] }))].map(({ key, meta }) => (
                <button
                  key={key}
                  className={`project-filter${tierFilter === key ? ' project-filter--active' : ''}`}
                  onClick={() => setTierFilter(key)}
                >
                  {meta.label}
                  <span className="project-filter-count">
                    {key === 'all' ? ALL_PROJECTS.length : ALL_PROJECTS.filter((p) => p.tier === key).length}
                  </span>
                </button>
              ))}
            </div>
            <input
              className="project-search"
              type="search"
              placeholder="Search projects…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search projects"
            />
            <label className="project-toggle">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
              />
              Show completed
            </label>
          </div>

          {filtered.length === 0 && (
            <div className="callout">
              <p className="callout-text">No projects match this filter. Try another tier or search term.</p>
            </div>
          )}

          {TIERS.map((tier) => {
            const items = filtered.filter((p) => p.tier === tier)
            if (items.length === 0) return null
            return (
              <section key={tier} className="projects-section">
                <header className="projects-section-head">
                  <div>
                    <h3>{TIER_META[tier].label}</h3>
                    <p className="muted">{TIER_META[tier].blurb}</p>
                  </div>
                  <span className={`badge badge--tier badge--tier-${tier}`}>{items.length}</span>
                </header>
                <div className="project-grid">
                  {items.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onOpen={(id, goWorkspace) => {
                        if (goWorkspace) navigate(PAGES.PROJECTS, { projectId: id, view: 'workspace' })
                        else setSelectedId(id)
                      }}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}