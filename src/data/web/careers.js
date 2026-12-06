// Web Development Academy — career paths.
//
// Each path names the web roadmap stages that matter most (ids from
// src/data/web/roadmap.js) plus academy projects (by project id from
// src/data/projects/web.js) that map to that role.

export const WEB_CAREERS = [
  {
    id: 'python-web-developer',
    title: 'Python Web Developer',
    short: 'Build sites and services with Python',
    summary:
      'The full-stack-minded Python developer ships pages and features: HTML and CSS for structure and style, a little JavaScript for interactivity, and Flask or FastAPI serving templates and data on the backend.',
    skills: [
      'HTML structure and CSS layout',
      'Flask routes, templates and forms',
      'JavaScript basics for the browser',
      'SQLite-backed CRUD features',
    ],
    roadmap: [
      'web-fundamentals',
      'html-fundamentals',
      'css-fundamentals',
      'javascript-basics',
      'python-frameworks',
      'databases-web',
      'rest-apis',
      'web-labs',
    ],
    projects: [
      'wb-portfolio-page',
      'wb-personal-blog',
      'wb-todo-list-app',
      'wb-contact-manager',
      'wb-dashboard-app',
      'wb-project-hub',
    ],
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    short: 'Design APIs, data and security',
    summary:
      'Backend developers build the part users never see: routes and logic, SQLite schemas, REST APIs, authentication and safe data handling. This academy maps directly to that role with the framework and database stages.',
    skills: [
      'Flask and FastAPI development',
      'SQLite schemas and CRUD',
      'REST API design and status codes',
      'Web security basics (auth, validation, injection defense)',
    ],
    roadmap: [
      'web-fundamentals',
      'python-frameworks',
      'databases-web',
      'rest-apis',
      'web-security',
      'web-labs',
    ],
    projects: [
      'wb-library-api',
      'wb-notes-flask',
      'wb-login-session-demo',
      'wb-api-plus-frontend',
      'wb-expense-tracker-web',
      'wb-project-hub',
    ],
  },
]

export function webCareerById(id) {
  return WEB_CAREERS.find((career) => career.id === id) || null
}