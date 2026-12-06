// Shared helpers for the project catalog. Kept separate so individual project
// files stay compact and consistent.

export const TIERS = ['beginner', 'intermediate', 'advanced', 'professional']

export const TIER_DEFAULTS = {
  beginner: {
    difficulty: 'beginner',
    est: '30–45 min',
    xp: { start: 5, milestone: 10, test: 5, complete: 100 },
  },
  intermediate: {
    difficulty: 'intermediate',
    est: '2–3 hours',
    xp: { start: 10, milestone: 15, test: 10, complete: 200 },
  },
  advanced: {
    difficulty: 'advanced',
    est: '5–8 hours',
    xp: { start: 15, milestone: 20, test: 15, complete: 300 },
  },
  professional: {
    difficulty: 'professional',
    est: '1–2 weeks',
    xp: { start: 20, milestone: 25, test: 20, complete: 400 },
  },
}

/** Starter main.py for projects without a hand-crafted one. */
export function defaultMain(title, todos = []) {
  const lines = [
    `# ${title}`,
    '# TODO: build this project following the instructions on the left.',
    '',
    'def main():',
    ...(todos.length ? todos.map((t, i) => `    # TODO ${i + 1}: ${t}`) : ['    # TODO: implement the main program here.']),
    '    pass',
    '',
    "if __name__ == '__main__':",
    '    main()',
    '',
  ]
  return lines.join('\n')
}

/**
 * Expand a compact catalog entry (from tracks.js) into a full project object
 * using tier defaults.
 */
export function expandTrackEntry(entry) {
  const tier = entry.tier
  const defaults = TIER_DEFAULTS[tier]
  const milestones = (entry.milestones || []).map((m, i) => ({
    id: `${entry.id}-m${i + 1}`,
    title: m.title,
    explanation: m.explanation || '',
    tasks: m.tasks || [],
    hint: m.hint || '',
    test: m.test || { kind: 'check' },
  }))
  const starterFiles = { 'main.py': defaultMain(entry.title, (entry.todos || []).slice(0, 6)) }
  const tests = (entry.tests || []).map((test, i) => ({
    id: `${entry.id}-t${i + 1}`,
    name: test.name,
    kind: test.kind || 'check',
    inputs: test.inputs,
    expected: test.expected,
    contains: test.contains,
    before: test.before,
    after: test.after,
    path: test.path,
    concept: test.concept || 'project',
    why: test.why || '',
    milestone: test.milestone || 'final',
  }))
  return {
    ...entry,
    tier,
    difficulty: defaults.difficulty,
    estimatedTime: defaults.est,
    xp: defaults.xp,
    starter: starterFiles,
    milestones,
    tests,
    hints: entry.hints || [],
    prerequisites: entry.prerequisites || { lessons: [], projects: [], exercises: 0 },
  }
}

/** Build the README text for a project (rendered + editable as a workspace file). */
export function buildReadme(project, progress) {
  const p = progress || {}
  const doneMilestones = Object.keys(p.milestones || {}).length
  const total = project.milestones.length
  const status = p.completedAt ? 'Completed' : p.startedAt ? 'In progress' : 'Not started'
  return [
    `# ${project.title}`,
    '',
    project.goal || project.description || '',
    '',
    '## Description',
    project.description || '',
    '',
    '## Learning objectives',
    ...(project.learnObjectives || project.concepts || []).map((o) => `- ${o}`),
    '',
    '## Requirements',
    ...(project.requirements || []).map((r) => `- [ ] ${r}`),
    '',
    '## Skills',
    ...(project.concepts || []).map((s) => `- ${s}`),
    '',
    '## How to run',
    ``,
    '```',
    `python ${Object.keys(project.starter || { 'main.py': '' })[0] || 'main.py'}`,
    '```',
    '',
    '## Milestones',
    ...project.milestones.map((m, i) => `- [${p.milestones && p.milestones[m.id] ? 'x' : ' '}] ${m.title}`),
    '',
    '## Completion status',
    `${status} · milestones ${doneMilestones}/${total}`,
    '',
  ].join('\n')
}

/** Files the workspace should show: saved progress, else the starter + README. */
export function resolveProjectFiles(project, progress) {
  if (progress && progress.files && Object.keys(progress.files).length) {
    return progress.files
  }
  return {
    ...project.starter,
    README: project.readme || buildReadme(project, null),
  }
}

/** 0-100 completion percentage for a project. */
export function projectPercent(project, progress) {
  if (!project || !project.milestones || !project.milestones.length) return 0
  const done = progress && progress.milestones ? Object.keys(progress.milestones).length : 0
  if (project.completed) return 100
  return Math.round((done / project.milestones.length) * 100)
}

/**
 * Determine whether a project is unlocked. Returns
 * { unlocked: boolean, missing: string[] } describing what is still required.
 */
export function checkProjectUnlock(project, state, getLessonFn) {
  const missing = []
  const prereqs = project.prerequisites || {}
  const lessons = prereqs.lessons || []
  for (const id of lessons) {
    if (!state.completedLessons || !state.completedLessons[id]) {
      const found = getLessonFn && getLessonFn(id)
      missing.push(`Lesson: ${found ? found.lesson.title : id}`)
    }
  }
  const projects = prereqs.projects || []
  for (const id of projects) {
    if (!state.completedProjects || !state.completedProjects[id]) {
      missing.push(`Previous project completed (${id.replace(/^p\d+-/i, '').replace(/-/g, ' ')})`)
    }
  }
  const needExercises = Number(prereqs.exercises) || 0
  const solved = state.completedExercises ? Object.keys(state.completedExercises).length : 0
  if (solved < needExercises) {
    missing.push(`Complete ${needExercises - solved} more exercise${needExercises - solved === 1 ? '' : 's'}`)
  }
  return { unlocked: missing.length === 0, missing }
}

export default {
  TIERS,
  TIER_DEFAULTS,
  defaultMain,
  expandTrackEntry,
  buildReadme,
  resolveProjectFiles,
  projectPercent,
  checkProjectUnlock,
}