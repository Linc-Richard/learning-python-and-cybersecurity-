// Web Development Academy (Section 9 Part A).
// Config drives the shared TrackAcademy component; all content comes from
// src/data/web/*.

import { PAGES } from '../context/AppContext'
import TrackAcademy from '../components/academy/TrackAcademy'
import {
  WEB_ACADEMY_INDEX,
  WEB_ROADMAP_STAGES,
  webLessonById,
  webLessonsByStage,
} from '../data/web/index'

const WEB_TRACK = {
  page: PAGES.WEBDEV,
  title: 'Web Development Academy',
  subtitle:
    'Build the full path of the modern Python web developer: how the web works, HTML, CSS, JavaScript, Flask, FastAPI, databases and REST APIs — all offline, all on localhost.',
  progressKey: 'webProgress',
  xpLabel: 'web XP',
  lessonLabel: 'web lessons',
  labsTabLabel: 'Web Labs',
  lessonById: webLessonById,
  lessonsByStage: webLessonsByStage,
  lessonsAll: WEB_ACADEMY_INDEX.lessons,
  labs: WEB_ACADEMY_INDEX.labs,
  challenges: WEB_ACADEMY_INDEX.challenges,
  careers: WEB_ACADEMY_INDEX.careers,
  stages: WEB_ROADMAP_STAGES,
  projectPrefix: 'wb-',
  actions: {
    lesson: 'completeWebLesson',
    lab: 'completeWebLab',
    challenge: 'completeWebChallenge',
  },
  copy: {
    labs: 'Hands-on review over bundled synthetic exhibits: HTML, HTTP, CSS, Flask, SQL and API traffic. Every lab ends with graded evidence questions — nothing runs on the network.',
    challenges: 'Quick checkpoints. Each one is answerable from the bundled exhibit: markup, request lines, CSS, framework code or SQL.',
    projects: 'Build the tools that ship on the web: pages, blogs, Flask apps, APIs and server-backed projects. These reuse the full workspace: editor, tests, milestones and XP.',
    careers: 'Where the web track can take you. Each role maps back to the roadmap stages and the projects you build here.',
  },
}

export default function WebAcademy({ params }) {
  return <TrackAcademy track={{ ...WEB_TRACK, params: params || {} }} />
}