// Web Development Academy — learning roadmap.
//
// Ten ordered stages. `source` tells the UI how to measure progress:
//   { type: 'curriculum', levels: [1, 2] }  -> main Learn track levels
//   { type: 'lessons', stage: 3 }           -> web lessons at that stage
//   { type: 'labs' }                        -> web labs

export const WEB_ROADMAP_STAGES = [
  {
    number: 1,
    id: 'py-foundations',
    title: 'Python Foundations',
    description: 'Core Python: variables, types, control flow, functions and data structures — the base every web backend is built on.',
    source: { type: 'curriculum', levels: [1, 2] },
  },
  {
    number: 2,
    id: 'web-fundamentals',
    title: 'How the Web Works',
    description: 'Browsers, servers, HTTP/HTTPS, URLs, domains, DNS and the request/response cycle — plus cookies, sessions and APIs.',
    source: { type: 'lessons', stage: 2 },
  },
  {
    number: 3,
    id: 'html-fundamentals',
    title: 'HTML Fundamentals',
    description: 'The skeleton of every web page: document structure, headings, links, images, tables, forms and semantic HTML.',
    source: { type: 'lessons', stage: 3 },
  },
  {
    number: 4,
    id: 'css-fundamentals',
    title: 'CSS Fundamentals',
    description: 'Selectors, the box model, colors, typography, spacing and modern layouts with Flexbox, Grid and responsive design.',
    source: { type: 'lessons', stage: 4 },
  },
  {
    number: 5,
    id: 'javascript-basics',
    title: 'JavaScript for Python Devs',
    description: 'The JavaScript you need as a Python web developer: variables, functions, arrays, objects, DOM, events, fetch and JSON.',
    source: { type: 'lessons', stage: 5 },
  },
  {
    number: 6,
    id: 'python-frameworks',
    title: 'Python Web Frameworks',
    description: 'Flask first (routes, templates, forms, JSON), then FastAPI (routes, validation, docs, async). One framework at a time.',
    source: { type: 'lessons', stage: 6 },
  },
  {
    number: 7,
    id: 'databases-web',
    title: 'Database Web Apps',
    description: 'SQLite with Flask/FastAPI: models, CRUD, validation, connections and parameterized queries.',
    source: { type: 'lessons', stage: 7 },
  },
  {
    number: 8,
    id: 'rest-apis',
    title: 'REST APIs & API Clients',
    description: 'REST design, endpoints, GET/POST/PUT/PATCH/DELETE, JSON, status codes and how Python clients (urllib, requests) talk to APIs.',
    source: { type: 'lessons', stage: 8 },
  },
  {
    number: 9,
    id: 'web-security',
    title: 'Web Security',
    description: 'Defensive web concepts: validation, auth, authorization, sessions, password storage, CSRF/XSS/SQLi concepts, HTTPS and secrets.',
    source: { type: 'lessons', stage: 9 },
  },
  {
    number: 10,
    id: 'web-labs',
    title: 'Web Labs',
    description: 'Hands-on local practice: building pages, forms, Flask routes and a CRUD API against bundled starter scenarios.',
    source: { type: 'labs' },
  },
]

export function webRoadmapStageByNumber(number) {
  return WEB_ROADMAP_STAGES.find((s) => s.number === number) || null
}