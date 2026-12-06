// ============================================================================
// Stage 11 — The Web (modules 28-29)
// ============================================================================

export const stage = {
  number: 11,
  id: 's11',
  slug: 'the-web',
  title: 'The Web',
  icon: '🌐',
  description: 'How the internet works, HTTP, and talking to real APIs.',
}

export const lessons = [
  {
    id: 'm28-l1-internet-and-http',
    title: 'How the internet works',
    minutes: 9,
    difficulty: 'easy',
    objectives: [
      'Explain clients, servers and URLs',
      'Name the layers you will touch as a Python dev',
      'Understand what a request/response round trip is',
    ],
    content: [
      {
        t: 'p',
        text: 'Your program is the client. A URL points at a resource: scheme://host/path?query. Over HTTP, the client sends a request and the server answers with a response — status code, headers and a body.',
      },
      {
        t: 'code',
        code: '# A URL broken down\n#  https://  api.github.com  /users/octocat\n#  scheme       host            path\nGET /users/octocat HTTP/1.1\nHost: api.github.com',
        output: '',
      },
      {
        t: 'note',
        title: 'DNS then TCP',
        text: 'Before talking, the client resolves the hostname (DNS) and opens a TCP connection. Libraries like requests hide all of that.',
      },
    ],
    syntax: [
      { name: 'url', code: 'scheme://host/path?query#fragment', desc: 'Resource locator anatomy' },
      { name: 'request', code: 'GET /path HTTP/1.1', desc: 'What the client sends' },
    ],
    examples: [
      { code: 'print("https://example.com/users/42?verbose=1")', output: 'https://example.com/users/42?verbose=1' },
    ],
    commonMistakes: [
      { mistake: 'Mixing up host and path.', fix: 'Host = which server; path = which resource on it.' },
    ],
    tips: ['Websites you "visit" are just many request/response pairs over rendering.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'In https://api.github.com/users/octocat, what is the host?',
        options: [
          { id: 'a', text: 'api.github.com' },
          { id: 'b', text: '/users/octocat' },
          { id: 'c', text: 'https' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'A request/response exchange goes…',
        options: [
          { id: 'a', text: 'Client sends request → server returns response' },
          { id: 'b', text: 'Server sends first, always' },
          { id: 'c', text: 'No response exists' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm28-l2-http-responses-and-status-codes',
    title: 'HTTP responses and status codes',
    minutes: 9,
    difficulty: 'easy',
    objectives: [
      'Read a status code and its meaning',
      'Understand the 2xx/3xx/4xx/5xx families',
      'Use headers to decide content types',
    ],
    content: [
      {
        t: 'p',
        text: 'The server replies with a status code: 200 OK, 201 Created, 301 Moved, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests, and 5xx for server errors.',
      },
      {
        t: 'code',
        code: 'HTTP/1.1 200 OK\nDate: Tue, 24 Sep 2026 12:00:00 GMT\nContent-Type: application/json\nContent-Length: 55\n\n{"login": "octocat"}',
        output: '',
      },
      {
        t: 'note',
        title: 'Families at a glance',
        text: '2xx success · 3xx redirection · 4xx your fault (client) · 5xx server fault.',
      },
    ],
    syntax: [
      { name: 'invoke', code: 'status line, headers, body', desc: 'Parts of a response' },
    ],
    examples: [
      { code: 'codes = {"200": "OK", "404": "Not Found", "500": "Server Error"}\nprint(codes["404"])', output: 'Not Found' },
    ],
    commonMistakes: [
      { mistake: 'Treating 404 as your own bug when it means client resource missing.', fix: 'Read code family, then debug from there.' },
    ],
    tips: ['429 = slow down; respect Retry-After. Respect timeouts — networks fail.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which code means Not Found?',
        options: [
          { id: 'a', text: '404' },
          { id: 'b', text: '200' },
          { id: 'c', text: '500' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: '401 vs 403: 401 means…',
        options: [
          { id: 'a', text: 'Authentication needed (not logged in)' },
          { id: 'b', text: 'Forbidden even when logged in' },
          { id: 'c', text: 'OK' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm29-l2-processing-api-responses',
    title: 'Processing API responses',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'GET JSON from a public API with requests',
      'Handle timeouts and non-200 statuses',
      'Extract the data you need safely',
    ],
    content: [
      {
        t: 'p',
        text: 'Public APIs return JSON. The requests library handles GET, status and JSON parsing: resp = requests.get(url, timeout=10), then resp.raise_for_status() and resp.json().',
      },
      {
        t: 'code',
        code: 'import requests\n\nresp = requests.get("https://api.github.com/users/octocat", timeout=10)\nresp.raise_for_status()\ndata = resp.json()\nprint(data["login"], data["public_repos"])',
        output: 'octocat 8',
      },
      {
        t: 'note',
        title: 'Internet required',
        text: 'API projects need a live network. The offline playground shows you the pattern; run it on any connected machine.',
      },
    ],
    syntax: [
      { name: 'get', code: 'requests.get(url, timeout=10)', desc: 'Fetch with a timeout' },
      { name: 'check', code: 'resp.raise_for_status()', desc: 'Raise on 4xx/5xx' },
      { name: 'json', code: 'resp.json()', desc: 'Parse the body' },
    ],
    examples: [
      { code: 'import requests\nr = requests.get("https://api.github.com/zen", timeout=5)\nprint(r.status_code)', output: '200' },
    ],
    commonMistakes: [
      { mistake: 'No timeout → the program hangs forever on a dead server.', fix: 'Always pass timeout=...' },
      { mistake: 'Tunnelling without checking status → cryptic errors.', fix: 'raise_for_status() before parsing.' },
    ],
    tips: ['Never put API keys in code; read them from environment variables.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Why pass timeout=10 to requests.get?',
        options: [
          { id: 'a', text: 'So it stops waiting after 10 seconds' },
          { id: 'b', text: 'To force the server to be fast' },
          { id: 'c', text: 'It is the minimum allowed' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'resp.raise_for_status()…',
        options: [
          { id: 'a', text: 'Raises an exception on HTTP error codes' },
          { id: 'b', text: 'Returns the body bytes' },
          { id: 'c', text: 'Closes the connection' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm28',
    slug: 'internet-and-http',
    title: 'Internet and HTTP',
    difficulty: 'easy',
    description: 'Clients, servers, URLs, HTTP methods, responses and status codes.',
    lessons: ['m28-l1-internet-and-http', 'm28-l2-http-responses-and-status-codes'],
    quiz: {
      id: 'quiz-m28',
      xp: 35,
      title: 'Internet and HTTP quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'The scheme part of https://example.com is…',
          options: [
            { id: 'a', text: 'https' },
            { id: 'b', text: 'example.com' },
            { id: 'c', text: '/' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'HTTP reads as…',
          options: [
            { id: 'a', text: 'HyperText Transfer Protocol' },
            { id: 'b', text: 'Home Transfer Protocol' },
            { id: 'c', text: 'High Tech Processing' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which is a successful response code?',
          options: [
            { id: 'a', text: '200' },
            { id: 'b', text: '404' },
            { id: 'c', text: '502' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '302 means…',
          options: [
            { id: 'a', text: 'Temporarily moved (redirect)' },
            { id: 'b', text: 'Unauthorized' },
            { id: 'c', text: 'Everything is fine' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'The client normally initiates the request.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: '5xx status codes mean…',
          options: [
            { id: 'a', text: 'The server failed' },
            { id: 'b', text: 'The client failed' },
            { id: 'c', text: 'Redirection' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm29',
    slug: 'apis',
    title: 'APIs',
    difficulty: 'intermediate',
    description: 'Real data from public APIs: requests, JSON responses and error handling.',
    lessons: ['l9-1-apis-and-http', 'm29-l2-processing-api-responses'],
    projects: ['s29-api-explorer', 's29-weather-app'],
    quiz: {
      id: 'quiz-m29',
      xp: 40,
      title: 'APIs quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which library is the standard for HTTP in modern Python?',
          options: [
            { id: 'a', text: 'requests' },
            { id: 'b', text: 'http.client' },
            { id: 'c', text: 'urllib (bare)' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'resp.json() returns…',
          options: [
            { id: 'a', text: 'Parsed JSON as Python data' },
            { id: 'b', text: 'The raw bytes only' },
            { id: 'c', text: 'Nothing' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A GET request is for…',
          options: [
            { id: 'a', text: 'Fetching data' },
            { id: 'b', text: 'Deleting the server' },
            { id: 'c', text: 'Uploading files' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'To hide risks when calling APIs you should…',
          options: [
            { id: 'a', text: 'Use timeouts and check status codes' },
            { id: 'b', text: 'Never call external code' },
            { id: 'c', text: 'Print every response verbatim' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Public APIs require internet access.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'Companies rate-limit APIs mainly to…',
          options: [
            { id: 'a', text: 'Keep the service fair and stable' },
            { id: 'b', text: 'Make you pay for every call' },
            { id: 'c', text: 'Hide the JSON' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]