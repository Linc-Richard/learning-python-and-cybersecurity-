// Data Analysis Academy (Section 9 Part B).
// Config drives the shared TrackAcademy component plus the Data Explorer tab.

import { PAGES } from '../context/AppContext'
import TrackAcademy from '../components/academy/TrackAcademy'
import DataExplorer from '../components/academy/DataExplorer'
import {
  DATA_ACADEMY_INDEX,
  DATA_ROADMAP_STAGES,
  dataLessonById,
  dataLessonsByStage,
} from '../data/dataacad/index'

const DATA_TRACK = {
  page: PAGES.DATA,
  title: 'Data Analysis Academy',
  subtitle:
    'Go from Python to real data work: lists and CSV, NumPy and Pandas concepts, cleaning, exploration, visualization and statistics — hands-on with bundled synthetic datasets, fully offline.',
  progressKey: 'dataProgress',
  xpLabel: 'data XP',
  lessonLabel: 'data lessons',
  labsTabLabel: 'Data Labs',
  lessonById: dataLessonById,
  lessonsByStage: dataLessonsByStage,
  lessonsAll: DATA_ACADEMY_INDEX.lessons,
  labs: DATA_ACADEMY_INDEX.labs,
  challenges: DATA_ACADEMY_INDEX.challenges,
  careers: DATA_ACADEMY_INDEX.careers,
  stages: DATA_ROADMAP_STAGES,
  projectPrefix: 'dt-',
  actions: {
    lesson: 'completeDataLesson',
    lab: 'completeDataLab',
    challenge: 'completeDataChallenge',
  },
  extraTab: {
    id: 'explorer',
    label: 'Data Explorer',
    panel: ({ params }) => <DataExplorer initialDatasetId={(params && params.dataset) || null} />,
  },
  copy: {
    labs: 'Hands-on analysis over bundled synthetic tables: counting, filtering, grouping, cleaning and reading numbers. Every lab ends with graded evidence questions.',
    challenges: 'Quick checkpoints. Each one is answerable from the bundled exhibit: mini tables, code snippets or bucket summaries.',
    projects: 'Build real analysis tools: reports, analyzers, pipelines, dashboards and dataset utilities. These reuse the full workspace: editor, tests, milestones and XP.',
    careers: 'Where the data track can take you. Each role maps back to the roadmap stages and the projects you build here.',
  },
}

export default function DataAcademy({ params }) {
  return <TrackAcademy track={{ ...DATA_TRACK, params: params || {} }} />
}