// Web Development Academy — lessons.
//
// Each lesson reuses the standard curriculum lesson shape so the existing
// ContentBlocks / CodeBlock / ExerciseCard components render them unchanged.
// `stage` maps a lesson onto the web learning roadmap (see roadmap.js).
// All examples are local/offline; Python web code is shown for reading and
// writing inside the bundled workspace, never deployed anywhere.

const exercises = (...items) => items

const webLessons = [
  // ============================================================ Stage 2
  {
    id: 'wb-how-web-works',
    stage: 2,
    number: 1,
    title: 'How Websites Work',
    minutes: 8,
    objectives: [
      'Describe the two sides of the web: browser and server',
      'Explain client/server architecture',
      'See where Python fits in a web stack',
    ],
    content: [
      { t: 'p', text: 'When you open a website, your browser sends a request over the network and a server sends back a response. That is the whole cycle, repeated for every file the page needs.' },
      { t: 'list', items: ['Client — the browser or app that asks for things', 'Server — a computer that answers requests and returns HTML, JSON, images', 'Network — the path requests travel (the internet)', 'Protocol — agreed rules for the conversation (HTTP)'] },
      { t: 'code', code: 'You (browser) ----request----> Server\nYou (browser) <---response---- Server\n\nGET / -> 200 OK, and the server sends index.html', output: '' },
      { t: 'p', text: 'Python usually plays the server role. A small Python program listens on a port and answers every request with a page or data. The frameworks in this academy (Flask, FastAPI) are exactly that: request in, response out.' },
      { t: 'note', title: 'Local-first', text: 'Everything in this academy runs on localhost. Flask and FastAPI bind to 127.0.0.1 by default, so only your own machine can reach the dev server.' },
    ],
    syntax: [
      { name: 'Request/response', code: 'GET / HTTP/1.1\nHost: localhost:5000', desc: 'A request names a method, a path and a host.' },
    ],
    examples: [{ code: 'python app.py\n * Running on http://127.0.0.1:5000', output: 'The local server is now answering requests on port 5000.' }],
    commonMistakes: [
      { mistake: 'Thinking the server is "the website"', fix: 'A server is a program; the site is the response it produces for each request.' },
    ],
    exercises: exercises(
      {
        id: 'wb-how-web-works-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'In client/server web architecture, what does the browser act as?',
        options: [
          { id: 'a', text: 'The server' },
          { id: 'b', text: 'The client' },
          { id: 'c', text: 'The database' },
          { id: 'd', text: 'The protocol' },
        ],
        answer: 'b', hint: 'It is the side that asks for resources.', explanation: 'The browser is the client: it sends requests and renders responses. The server provides them.', xp: 15,
      },
      {
        id: 'wb-how-web-works-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which role does a Python web framework fill?',
        options: [
          { id: 'a', text: 'The server side that answers requests' },
          { id: 'b', text: 'The browser rendering engine' },
          { id: 'c', text: 'The internet backbone' },
          { id: 'd', text: 'The keyboard driver' },
        ],
        answer: 'a', hint: 'It receives HTTP requests and produces responses.', explanation: 'Flask and FastAPI are server-side frameworks: they receive requests and return pages or data.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-http-fundamentals',
    stage: 2,
    number: 2,
    title: 'HTTP: Requests, Responses & Status Codes',
    minutes: 9,
    objectives: [
      'Explain what HTTP and HTTPS are',
      'Name the main HTTP methods',
      'Read status codes and headers',
    ],
    content: [
      { t: 'p', text: 'HTTP (HyperText Transfer Protocol) is the conversation language of the web. A request has a method, a path, headers and sometimes a body. A response has a status code, headers and a body.' },
      { t: 'code', code: 'GET /dashboard HTTP/1.1       <- method + path\nHost: localhost:5000          <- header\n\nHTTP/1.1 200 OK                <- status line\nContent-Type: text/html        <- response header\n\n<html>...body...</html>        <- response body', output: '' },
      { t: 'list', items: ['GET — fetch a resource (read)', 'POST — send data to create something', 'PUT — replace a resource', 'PATCH — partially update', 'DELETE — remove a resource'] },
      { t: 'p', text: 'Status codes summarize the outcome: 200 OK, 201 Created, 301 Moved, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error. Learn the number families and reading them becomes instant.' },
      { t: 'p', text: 'HTTPS is HTTP inside an encrypted tunnel (TLS). The lock icon means the connection is encrypted, so eavesdroppers on the network cannot read passwords or session cookies.' },
      { t: 'note', title: 'Headers', text: 'Headers carry metadata: Content-Type (HTML, JSON, text), Content-Length, Set-Cookie, and security headers like Content-Security-Policy.' },
    ],
    syntax: [
      { name: 'Status families', code: '1xx information · 2xx success ·\n3xx redirect · 4xx client error · 5xx server error', desc: 'The first digit tells you the kind of outcome.' },
    ],
    examples: [{ code: 'GET /api/items/42', output: '200 OK with the item as JSON — "here is what you asked for".' }],
    commonMistakes: [
      { mistake: 'Confusing 401 and 403', fix: '401 means "no credentials given"; 403 means "you are not allowed even with them".' },
    ],
    exercises: exercises(
      {
        id: 'wb-http-fundamentals-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which HTTP method is used to submit a login form that creates a session?',
        options: [
          { id: 'a', text: 'POST' },
          { id: 'b', text: 'GET' },
          { id: 'c', text: 'DELETE' },
          { id: 'd', text: 'PATCH' },
        ],
        answer: 'a', hint: 'It sends data to the server to change something.', explanation: 'POST sends form data to the server, typically to create a resource or start a session.', xp: 15,
      },
      {
        id: 'wb-http-fundamentals-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A request comes back with status 404. What does that mean?',
        options: [
          { id: 'a', text: 'The resource was not found' },
          { id: 'b', text: 'The server crashed' },
          { id: 'c', text: 'The request was authorized' },
          { id: 'd', text: 'The connection is encrypted' },
        ],
        answer: 'a', hint: '4xx = client error; 404 = missing resource.', explanation: '404 Not Found means the requested path does not exist on the server.', xp: 20,
      },
      {
        id: 'wb-http-fundamentals-e3', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does the S in HTTPS stand for in practice?',
        options: [
          { id: 'a', text: 'Encrypted transport (TLS) over HTTP' },
          { id: 'b', text: 'The server name only' },
          { id: 'c', text: 'Static files' },
          { id: 'd', text: 'A scripting language' },
        ],
        answer: 'a', hint: 'It protects credentials and cookies in transit.', explanation: 'HTTPS runs HTTP over TLS encryption, protecting requests and responses from eavesdroppers.', xp: 15,
      },
    ),
  },
  {
    id: 'wb-urls-dns-domains',
    stage: 2,
    number: 3,
    title: 'URLs, Domains & DNS',
    minutes: 8,
    objectives: [
      'Parse a URL into its parts',
      'Explain what a domain is',
      'Describe how DNS turns names into addresses',
    ],
    content: [
      { t: 'p', text: 'A URL (Uniform Resource Locator) addresses a resource on the web. It has a scheme, a host, a port, a path, and optional query parameters.' },
      { t: 'code', code: 'https://shop.example.com:8443/items?page=2&sort=price\n|  |     |               |    |      |          |\nscheme  host            port path  query string', output: '' },
      { t: 'list', items: ['Scheme — https:// (how to talk)', 'Host — shop.example.com (who)', 'Port — 8443 (which door)', 'Path — /items (what)', 'Query — ?page=2 (details)'] },
      { t: 'p', text: 'Computers find each other by IP address (like 192.168.1.10), but people use names. DNS (Domain Name System) is the phonebook that resolves example.com to an IP address before the request is sent.' },
      { t: 'p', text: 'On your own machine, that happens against localhost: the hostname 127.0.0.1 is always "this computer", so your Flask and FastAPI dev servers never need DNS at all.' },
    ],
    syntax: [
      { name: 'localhost', code: 'http://localhost:5000', desc: 'localhost resolves to 127.0.0.1 — your own machine.' },
    ],
    examples: [{ code: 'GET http://localhost:5000/items?page=2', output: 'Flask receives request.path = /items and request.args page = 2.' }],
    commonMistakes: [
      { mistake: 'Treating the hostname as the content', fix: 'The host names the server; the path + query choose the resource.' },
    ],
    exercises: exercises(
      {
        id: 'wb-urls-dns-domains-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'In https://localhost:5000/items, what is the port?',
        options: [
          { id: 'a', text: '5000' },
          { id: 'b', text: 'https' },
          { id: 'c', text: 'localhost' },
          { id: 'd', text: 'items' },
        ],
        answer: 'a', hint: 'It follows the colon after the host.', explanation: '5000 is the port after the host localhost. Flask defaults to it in dev.', xp: 15,
      },
      {
        id: 'wb-urls-dns-domains-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What does DNS actually do?',
        options: [
          { id: 'a', text: 'Resolves domain names to IP addresses' },
          { id: 'b', text: 'Compresses HTML pages' },
          { id: 'c', text: 'Encrypts HTTP traffic' },
          { id: 'd', text: 'Stores cookies' },
        ],
        answer: 'a', hint: 'Names to numbers.', explanation: 'DNS maps human-friendly domains like example.com to the IP address a request must travel to.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-cookies-sessions-apis',
    stage: 2,
    number: 4,
    title: 'Cookies, Sessions & APIs',
    minutes: 9,
    objectives: [
      'Explain what a cookie is and how it is set',
      'Distinguish cookies from sessions',
      'Define an API and connect it to Python',
    ],
    content: [
      { t: 'p', text: 'HTTP itself has no memory. Cookies give the server a way to remember. A response can include a Set-Cookie header; the browser stores it and sends it back on later requests.' },
      { t: 'code', code: 'Server response:  Set-Cookie: session=abc123; HttpOnly; SameSite=Lax\nBrowser stores it and sends on the next request:\nCookie: session=abc123', output: '' },
      { t: 'list', items: ['Cookie — a small value the browser stores and returns', 'Session — server-side state keyed by a session id stored in a cookie', 'HttpOnly — the cookie is hidden from JavaScript (blocks theft via XSS)', 'SameSite — limits when the cookie is sent (CSRF defence)'] },
      { t: 'p', text: 'An API (Application Programming Interface) is a set of rules for programs to talk to each other. Web APIs usually speak JSON over HTTP: a Python client sends a request, the server answers with JSON, and the client parses it.' },
      { t: 'p', text: 'Flask can read cookies and sessions, and every route can return JSON. FastAPI does the same for API-first apps with automatic validation and docs.' },
      { t: 'note', title: 'Local APIs', text: 'The API projects in this academy use Flask/FastAPI on localhost plus a bundled mock API, so client code works fully offline.' },
    ],
    syntax: [
      { name: 'Session cookie', code: 'Set-Cookie: sessionid=xyz; HttpOnly; Secure; SameSite=Lax', desc: 'Secure + HttpOnly + SameSite is the safe cookie combination.' },
    ],
    examples: [{ code: 'GET /api/me  (with Cookie: sessionid=xyz)', output: '200 OK with {"name": "Ada"} — the server looked up the session.' }],
    commonMistakes: [
      { mistake: 'Storing secrets inside a plain cookie', fix: 'Store an opaque session id in the cookie and keep the real data on the server.' },
    ],
    exercises: exercises(
      {
        id: 'wb-cookies-sessions-apis-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which HTTP response header tells the browser to store a cookie?',
        options: [
          { id: 'a', text: 'Set-Cookie' },
          { id: 'b', text: 'Content-Type' },
          { id: 'c', text: 'Location' },
          { id: 'd', text: 'Last-Modified' },
        ],
        answer: 'a', hint: 'It "sets" the cookie.', explanation: 'Set-Cookie instructs the browser to store a cookie and return it on later requests.', xp: 15,
      },
      {
        id: 'wb-cookies-sessions-apis-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why keep session data on the server and only store an id in the cookie?',
        options: [
          { id: 'a', text: 'The browser cannot be trusted to hold secret data' },
          { id: 'b', text: 'Cookies are always too small for any data' },
          { id: 'c', text: 'HTML cannot display cookies' },
          { id: 'd', text: 'DNS requires it' },
        ],
        answer: 'a', hint: 'Think about who controls the browser.', explanation: 'Users control their own browsers, so secret state must live server-side; the cookie should only carry an id the server maps to the session.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 3
  {
    id: 'wb-html-document',
    stage: 3,
    number: 1,
    title: 'HTML Document Structure',
    minutes: 8,
    objectives: [
      'Write a complete HTML document',
      'Use headings and paragraphs',
      'Choose semantic elements',
    ],
    content: [
      { t: 'p', text: 'HTML (HyperText Markup Language) describes the structure of a page. A document is a tree of elements, each written as a tag with attributes and content.' },
      { t: 'code', code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My Page</title>\n  </head>\n  <body>\n    <h1>Hello</h1>\n    <p>A paragraph.</p>\n  </body>\n</html>', output: '' },
      { t: 'list', items: ['<h1> to <h6> — headings, one <h1> per page', '<p> — a paragraph', '<header>, <nav>, <main>, <section>, <article>, <footer> — semantic landmarks', '<div> — generic container', '<span> — inline wrapper'] },
      { t: 'p', text: 'Semantic HTML names the meaning of a region (a navigation block, an article). It helps accessibility tools and makes the code readable. Python developers use templates that render this structure dynamically.' },
    ],
    syntax: [
      { name: 'Element', code: '<tag attribute="value">content</tag>', desc: 'Opening tag, attributes, content, closing tag.' },
      { name: 'Self-closing', code: '<meta charset="utf-8">', desc: 'Some elements (meta, img, br, input) have no closing tag.' },
    ],
    examples: [{ code: '<h1>Ada Lovelace</h1>\n<p>Pioneer of computing.</p>', output: 'A heading followed by a paragraph, rendered as the page top.' }],
    commonMistakes: [
      { mistake: 'Using <div> for everything', fix: 'Prefer semantic tags (<header>, <nav>, <main>, <footer>) so the structure has meaning.' },
    ],
    exercises: exercises(
      {
        id: 'wb-html-document-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which tag pairs with </html> at the end of a document?',
        options: [
          { id: 'a', text: '<html>' },
          { id: 'b', text: '<header>' },
          { id: 'c', text: '<body>' },
          { id: 'd', text: '<p>' },
        ],
        answer: 'a', hint: 'It wraps the whole page.', explanation: '<html> ... </html> is the root element that wraps the entire document.', xp: 15,
      },
      {
        id: 'wb-html-document-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which element best marks a block of navigation links?',
        options: [
          { id: 'a', text: '<nav>' },
          { id: 'b', text: '<div>' },
          { id: 'c', text: '<h2>' },
          { id: 'd', text: '<br>' },
        ],
        answer: 'a', hint: 'A semantic landmark for navigation.', explanation: '<nav> names the region as navigation, which helps screen readers and makes the structure explicit.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-html-media-links',
    stage: 3,
    number: 2,
    title: 'Links, Images, Lists & Tables',
    minutes: 8,
    objectives: [
      'Create links and images',
      'Build ordered and unordered lists',
      'Render a table',
    ],
    content: [
      { t: 'p', text: 'Links connect pages, images load binary files, and lists and tables present structured content. All of them are just elements with attributes.' },
      { t: 'code', code: '<a href="/about">About me</a>\n<img src="photo.jpg" alt="My photo" width="200">\n\n<ul>\n  <li>Python</li>\n  <li>Flask</li>\n</ul>\n<ol>\n  <li>Learn</li>\n  <li>Build</li>\n</ol>', output: '' },
      { t: 'code', code: '<table>\n  <thead><tr><th>Skill</th><th>Level</th></tr></thead>\n  <tbody>\n    <tr><td>Python</td><td>Advanced</td></tr>\n    <tr><td>HTML</td><td>Beginner</td></tr>\n  </tbody>\n</table>', output: '' },
      { t: 'list', items: ['<a href="..."> — a link; href is the target', '<img src alt> — an image; alt text matters for accessibility', '<ul>/<ol> with <li> — unordered or ordered lists', '<table> with <thead> + <tbody> and <tr>/<th>/<td> — tabular data'] },
    ],
    syntax: [
      { name: 'Link', code: '<a href="/projects">Projects</a>', desc: 'href points to a path or full URL.' },
    ],
    examples: [{ code: '<ul>\n  <li>Data cleaning</li>\n  <li>Visualization</li>\n</ul>', output: 'A bulleted list with two items.' }],
    commonMistakes: [
      { mistake: 'Forgetting alt on images', fix: 'Always add alt text; it describes the image for screen readers and shows when the file fails to load.' },
    ],
    exercises: exercises(
      {
        id: 'wb-html-media-links-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which attribute tells an image where to load from?',
        options: [
          { id: 'a', text: 'src' },
          { id: 'b', text: 'href' },
          { id: 'c', text: 'alt' },
          { id: 'd', text: 'class' },
        ],
        answer: 'a', hint: 'The source.', explanation: '<img src="photo.jpg">; src gives the file path, alt gives text, href belongs to links.', xp: 15,
      },
      {
        id: 'wb-html-media-links-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Your backup list should keep order (1st, 2nd, 3rd). Which element fits?',
        options: [
          { id: 'a', text: '<ol>' },
          { id: 'b', text: '<ul>' },
          { id: 'c', text: '<table>' },
          { id: 'd', text: '<img>' },
        ],
        answer: 'a', hint: 'Ordered.', explanation: '<ol> renders a numbered (ordered) list; <ul> is unordered with bullets.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-html-forms',
    stage: 3,
    number: 3,
    title: 'HTML Forms & Inputs',
    minutes: 9,
    objectives: [
      'Build a form with several input types',
      'Understand form attributes that reach Python',
      'Describe a submit button',
    ],
    content: [
      { t: 'p', text: 'Forms are how pages send user input to a server. A form has an action (where to send) and a method (GET or POST); each input is a name/value pair called a field.' },
      { t: 'code', code: '<form action="/contact" method="post">\n  <label for="name">Name</label>\n  <input id="name" name="name" type="text" required>\n\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required>\n\n  <textarea id="message" name="message"></textarea>\n  <button type="submit">Send</button>\n</form>', output: '' },
      { t: 'list', items: ['text, email, password, number, date — input types', 'textarea — multi-line text', 'select with option — dropdowns', 'checkbox, radio — choices', 'button type=submit — sends the form', 'required — browser-side validation before sending'] },
      { t: 'p', text: 'The name attribute is what the server sees. In Flask, request.form is a dict of the submitted names; in FastAPI, you define a matching model and receive it as a body.' },
      { t: 'note', title: 'Server validation still needed', text: 'required and type=email only run in the browser. A Python backend must re-validate everything it receives — never trust the client.' },
    ],
    syntax: [
      { name: 'Form to Python', code: 'HTML: <input name="email">\nFlask: email = request.form["email"]', desc: 'The input name becomes the key your Python reads.' },
    ],
    examples: [{ code: 'POST /contact  (email=ada@example.com, message=Hi)', output: 'Flask reads request.form to build the response.' }],
    commonMistakes: [
      { mistake: 'Relying on browser validation only', fix: 'Re-validate every field server-side; the browser is just a convenience.' },
    ],
    exercises: exercises(
      {
        id: 'wb-html-forms-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which attribute pairs each input with the name a Python backend reads?',
        options: [
          { id: 'a', text: 'name' },
          { id: 'b', text: 'type' },
          { id: 'c', text: 'class' },
          { id: 'd', text: 'value' },
        ],
        answer: 'a', hint: 'It becomes the form-data key.', explanation: 'The name attribute becomes the key: request.form["name"] in Flask.', xp: 15,
      },
      {
        id: 'wb-html-forms-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A form sends a POST. How does Flask access the submitted data?',
        options: [
          { id: 'a', text: 'request.form' },
          { id: 'b', text: 'request.args' },
          { id: 'c', text: 'response.headers' },
          { id: 'd', text: 'session.cookies' },
        ],
        answer: 'a', hint: 'Form data on POST requests.', explanation: 'request.form holds submitted form fields; request.args holds URL query parameters.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 4
  {
    id: 'wb-css-selectors',
    stage: 4,
    number: 1,
    title: 'CSS Selectors & the Box Model',
    minutes: 9,
    objectives: [
      'Write selectors by element, class and id',
      'Explain the box model',
      'Style colors, typography and spacing',
    ],
    content: [
      { t: 'p', text: 'CSS (Cascading Style Sheets) controls how HTML looks. A rule pairs a selector (what to style) with declarations (how to style it).' },
      { t: 'code', code: '/* by element */\np  { font-size: 16px; }\n\n/* by class  */\n.card { border: 1px solid #ccc; }\n\n/* by id     */\n#hero { background: #eef; }', output: '' },
      { t: 'p', text: 'Every element is a box: content inside padding, inside a border, with margin outside. That is the box model, and spacing troubles almost always come from confusing margin (outside) with padding (inside).' },
      { t: 'code', code: '.box {\n  padding: 12px;   /* space inside, around content */\n  border: 1px solid #333;\n  margin: 16px;    /* space outside, from other boxes */\n  color: #1b212c;  /* text color */\n  background: #f2f4f8;\n  border-radius: 8px;\n}', output: '' },
      { t: 'list', items: ['class selectors (.name) — reusable; use these most', 'id selectors (#name) — one per page; for special targets', 'colors — named, hex (#333), rgb(), hsl()', 'typography — font-family, font-size, font-weight, line-height', 'spacing — margin, padding, gap'] },
    ],
    syntax: [
      { name: 'Class + element', code: 'button.btn { font-weight: 600; }', desc: 'Applies only to <button class="btn">.' },
    ],
    examples: [{ code: '.tag {\n  background: #eef2ff;\n  color: #2f6bff;\n  padding: 2px 10px;\n  border-radius: 999px;\n}', output: 'A rounded pill-shaped label.' }],
    commonMistakes: [
      { mistake: 'Margin when you meant padding', fix: 'Margin pushes other boxes away; padding creates space inside the box around its content.' },
    ],
    exercises: exercises(
      {
        id: 'wb-css-selectors-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which selector targets elements carrying class="alert"?',
        options: [
          { id: 'a', text: '.alert' },
          { id: 'b', text: '#alert' },
          { id: 'c', text: '<alert>' },
          { id: 'd', text: 'alert()' },
        ],
        answer: 'a', hint: 'Classes start with a dot.', explanation: 'A dot prefix selects by class: .alert matches every element with class="alert".', xp: 15,
      },
      {
        id: 'wb-css-selectors-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Given the box model, what adds space INSIDE a box around its content?',
        options: [
          { id: 'a', text: 'padding' },
          { id: 'b', text: 'margin' },
          { id: 'c', text: 'border' },
          { id: 'd', text: 'width' },
        ],
        answer: 'a', hint: 'It separates content from the edge of the box.', explanation: 'Padding is inside the box (content to border); margin is outside pushing other boxes away.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-css-layout',
    stage: 4,
    number: 2,
    title: 'Layouts: Flexbox, Grid & Responsive',
    minutes: 10,
    objectives: [
      'Center and align items with Flexbox',
      'Place regions with Grid',
      'Make a layout respond to screen size',
    ],
    content: [
      { t: 'p', text: 'Flexbox arranges items in a row or column and is perfect for toolbars, navs and cards. You set display: flex on a container, and its direct children flow along the main axis.' },
      { t: 'code', code: '.nav {\n  display: flex;\n  gap: 12px;\n  justify-content: space-between; /* main axis */\n  align-items: center;            /* cross axis */\n}', output: '' },
      { t: 'p', text: 'CSS Grid places items in rows and columns on a container. It suits page layouts: a sidebar plus main content, or a grid of cards.' },
      { t: 'code', code: '.layout {\n  display: grid;\n  grid-template-columns: 220px 1fr;\n  gap: 16px;\n}\n@media (max-width: 700px) {\n  .layout { grid-template-columns: 1fr; }\n}', output: '' },
      { t: 'p', text: 'Responsive design means the layout adapts. @media queries change rules below a width; flexible units (fr, %, min/max-width) let content shrink gracefully. A one-column stack on a phone is normal.' },
      { t: 'note', title: 'Mobile layout', text: 'Every PythonNexus page already reflows for narrow screens. Your own Flask templates should add a viewport meta tag and test under 400px width.' },
    ],
    syntax: [
      { name: 'Flex', code: 'display: flex; justify-content; align-items; gap', desc: 'Row/column flow with alignment on both axes.' },
      { name: 'Grid', code: 'display: grid; grid-template-columns', desc: 'Explicit row/column placement.' },
    ],
    examples: [{ code: '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));\n  gap: 14px;\n}', output: 'Cards that re-wrap automatically as the screen narrows.' }],
    commonMistakes: [
      { mistake: 'Using Flexbox for full page layouts', fix: 'Use Grid for regions and Flexbox for linear rows; they complement each other.' },
    ],
    exercises: exercises(
      {
        id: 'wb-css-layout-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which property centers children along the main axis in Flexbox?',
        options: [
          { id: 'a', text: 'justify-content' },
          { id: 'b', text: 'align-items' },
          { id: 'c', text: 'flex-flow' },
          { id: 'd', text: 'z-index' },
        ],
        answer: 'a', hint: 'Justify = main axis in flex.', explanation: 'justify-content controls the main axis; align-items controls the cross axis.', xp: 15,
      },
      {
        id: 'wb-css-layout-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What makes a layout collapse to one column on small screens?',
        options: [
          { id: 'a', text: 'A @media query with one column at low widths' },
          { id: 'b', text: 'Add more divs' },
          { id: 'c', text: 'Set color to white' },
          { id: 'd', text: 'Remove the viewport meta tag' },
        ],
        answer: 'a', hint: 'Media queries react to the viewport width.', explanation: '@media (max-width: ...) applies an overridden single-column grid below a breakpoint.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 5
  {
    id: 'wb-js-basics',
    stage: 5,
    number: 1,
    title: 'JavaScript Variables, Functions & Data',
    minutes: 9,
    objectives: [
      'Declare variables with let and const',
      'Write functions and use arrays and objects',
      'Compare JS objects to Python dicts',
    ],
    content: [
      { t: 'p', text: 'JavaScript runs in the browser and brings pages to life. You do not need to master the language — just the subset that talks to a Python backend.' },
      { t: 'code', code: 'const name = "Ada";        // cannot be reassigned\nlet count = 0;              // can change\n\nfunction add(a, b) {\n  return a + b;\n}\n\nconst scores = [90, 80, 95];  // array\nscores.push(85);               // append\n\nconst user = { name: "Ada", level: 2 };  // like a Python dict\nconsole.log(user.name);', output: '' },
      { t: 'list', items: ['const vs let — prefer const; use let only to change the binding', 'Array — an ordered list, like a Python list', 'Object — key/value pairs, like a Python dict (user.name or user["name"])', 'Functions — first-class, like def in Python'] },
      { t: 'p', text: 'The mental model transfers directly: dict = object, list = array, def = function. Punctuation differs but the ideas are the ones you already know from Python.' },
    ],
    syntax: [
      { name: 'Arrow function', code: 'const total = (a, b) => a + b;', desc: 'A compact function, common in modern JS.' },
    ],
    examples: [{ code: 'const items = [{ id: 1, done: false }, { id: 2, done: true }];\nconst open = items.filter(it => !it.done);', output: 'open = [{ id: 1, done: false }] — filtering an array.' }],
    commonMistakes: [
      { mistake: 'Using == instead of ===', fix: 'Always use ===; == does loose coercion that hides bugs.' },
    ],
    exercises: exercises(
      {
        id: 'wb-js-basics-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which keyword declares a constant that cannot be reassigned?',
        options: [
          { id: 'a', text: 'const' },
          { id: 'b', text: 'let' },
          { id: 'c', text: 'var' },
          { id: 'd', text: 'static' },
        ],
        answer: 'a', hint: 'Constant.', explanation: 'const binds a name that cannot be reassigned; let allows reassignment. Prefer const by default.', xp: 15,
      },
      {
        id: 'wb-js-basics-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A JS object and a Python dict are alike in what way?',
        options: [
          { id: 'a', text: 'Both hold key/value pairs' },
          { id: 'b', text: 'Both start with a colon' },
          { id: 'c', text: 'Both only store numbers' },
          { id: 'd', text: 'Both need a semicolon per line' },
        ],
        answer: 'a', hint: 'key: value, like a dict.', explanation: 'JS objects use { key: value }; Python dicts use { "key": value }. Conceptually the same associative structure.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-js-dom-fetch',
    stage: 5,
    number: 2,
    title: 'DOM Events, Fetch & JSON',
    minutes: 10,
    objectives: [
      'Select and change page elements (DOM)',
      'Handle click and input events',
      'Use fetch + async/await to call a Python API with JSON',
    ],
    content: [
      { t: 'p', text: 'The DOM is the page as a live tree. JavaScript reads and changes it: selecting an element, listening for clicks, updating text.' },
      { t: 'code', code: 'const button = document.querySelector("#save");\nbutton.addEventListener("click", () => {\n  document.querySelector("#status").textContent = "Saved";\n});', output: '' },
      { t: 'p', text: 'To talk to a Python backend, the browser sends fetch requests. JSON is the exchange format: your response from Flask or FastAPI is parsed with res.json(), and the result is a plain JS object.' },
      { t: 'code', code: 'async function loadItems() {\n  const res = await fetch("/api/items");\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  const items = await res.json();   // array of objects\n  render(items);\n}\n\nasync function createItem() {\n  await fetch("/api/items", {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify({ title: "Buy milk" }),\n  });\n}', output: '' },
      { t: 'list', items: ['document.querySelector — find an element', 'addEventListener — react to events', 'fetch(url, options) — send an HTTP request', 'res.json() — parse the JSON response body', 'JSON.stringify — turn a JS object into JSON for the body', 'async/await — read the async result without callback soup'] },
      { t: 'note', title: 'Same machine', text: 'These examples call /api/... on the SAME localhost server that serves the page — no cross-site requests, no CORS setup needed, fully offline.' },
    ],
    syntax: [
      { name: 'Fetch POST', code: 'await fetch("/api/items", { method: "POST", headers, body })', desc: 'Choose the method and send JSON in the body.' },
    ],
    examples: [{ code: 'fetch("/api/me").then(r => r.json()).then(console.log)', output: 'Requests a Python API endpoint and logs the parsed object.' }],
    commonMistakes: [
      { mistake: 'Forgetting to await res.json()', fix: 'fetch returns a promise of a Response; call await res.json() to get the parsed body.' },
    ],
    exercises: exercises(
      {
        id: 'wb-js-dom-fetch-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does res.json() return in an async fetch handler?',
        options: [
          { id: 'a', text: 'The response body parsed as a JS object or array' },
          { id: 'b', text: 'The raw HTML of the page' },
          { id: 'c', text: 'A new DOM node' },
          { id: 'd', text: 'The response status number' },
        ],
        answer: 'a', hint: 'It parses the JSON payload.', explanation: 'res.json() reads the body and parses it from JSON into a plain JS structure.', xp: 15,
      },
      {
        id: 'wb-js-dom-fetch-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which snippet correctly sends a POST with a JSON body to a Flask API?',
        options: [
          { id: 'a', text: 'fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "x" }) })' },
          { id: 'b', text: 'fetch("/api/items?method=POST")' },
          { id: 'c', text: 'document.querySelector("#items")' },
          { id: 'd', text: 'JSON.stringify("/api/items")' },
        ],
        answer: 'a', hint: 'Method, content type and a serialized body.', explanation: 'Option A sets POST, declares JSON content, and serializes the object into the request body — exactly what a Flask request.get_json() reads.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 6
  {
    id: 'wb-flask-intro',
    stage: 6,
    number: 1,
    title: 'Flask: Your First App & Routes',
    minutes: 10,
    objectives: [
      'Create and run a minimal Flask app',
      'Define routes for GET and POST',
      'Read path and query parameters',
    ],
    content: [
      { t: 'p', text: 'Flask is a small Python framework for web apps. You decorate a function with a route; that function answers every request to the path.' },
      { t: 'code', code: 'from flask import Flask, request, jsonify\n\napp = Flask(__name__)\n\n@app.route("/")\ndef home():\n    return "Hello from Flask!"\n\n@app.route("/greet/<name>")\ndef greet(name):\n    return f"Hello, {name}!"\n\n@app.route("/search")\ndef search():\n    q = request.args.get("q", "")\n    return f"Searching for: {q}"\n\nif __name__ == "__main__":\n    app.run(debug=True)   # local dev only', output: '' },
      { t: 'list', items: ['@app.route("/path") — map a function to a path', 'methods — add "POST" with methods=["GET", "POST"]', '<name> in the route — a path parameter', 'request.args — query parameters (?q=...)', 'jsonify — return a JSON response'] },
      { t: 'p', text: 'Run it with python app.py and open http://localhost:5000. The dev server binds to 127.0.0.1, so it is reachable only from your machine in debug mode.' },
      { t: 'note', title: 'Never use debug=True in production', text: 'The debugger can execute code; the auto-reloader exposes it. When deploying, debug must be off, but this academy stays on localhost.' },
    ],
    syntax: [
      { name: 'Route', code: '@app.route("/items/<int:item_id>")', desc: 'Path parameters, optionally typed with :int.' },
    ],
    examples: [{ code: 'GET /greet/Ada', output: 'Hello, Ada! — Flask passes the <name> segment as the argument.' }],
    commonMistakes: [
      { mistake: 'Running with debug=True outside localhost', fix: 'Keep debug on only for the local dev server; it is unsafe to expose.' },
    ],
    exercises: exercises(
      {
        id: 'wb-flask-intro-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which decorator registers a URL route in Flask?',
        options: [
          { id: 'a', text: '@app.route' },
          { id: 'b', text: '@route.path' },
          { id: 'c', text: '@flask.get' },
          { id: 'd', text: '@server.map' },
        ],
        answer: 'a', hint: 'It attaches a path to a function.', explanation: '@app.route("/path") tells Flask which function answers that path.', xp: 15,
      },
      {
        id: 'wb-flask-intro-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A request arrives at /search?q=python. How does Flask read q?',
        options: [
          { id: 'a', text: 'request.args.get("q")' },
          { id: 'b', text: 'request.form.get("q")' },
          { id: 'c', text: 'request.cookies["q"]' },
          { id: 'd', text: 'return q' },
        ],
        answer: 'a', hint: 'Query strings are request.args.', explanation: 'URL query parameters live in request.args; form fields live in request.form.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-flask-templates-forms',
    stage: 6,
    number: 2,
    title: 'Flask Templates, Forms & Static Files',
    minutes: 11,
    objectives: [
      'Render HTML from a template',
      'Process a submitted form',
      'Serve static assets and handle errors',
    ],
    content: [
      { t: 'p', text: 'Flask uses Jinja templates: HTML files with placeholders like {{ name }} and loops like {% for x in items %}. They live in a templates folder and are rendered per request.' },
      { t: 'code', code: '# app.py\nfrom flask import Flask, render_template, request, redirect, url_for\n\napp = Flask(__name__)\n\n@app.route("/contact", methods=["GET", "POST"])\ndef contact():\n    if request.method == "POST":\n        email = request.form.get("email", "").strip()\n        if not email or "@" not in email:\n            return render_template("contact.html", error="Enter a valid email")\n        return redirect(url_for("thanks", email=email))\n    return render_template("contact.html")', output: '' },
      { t: 'code', code: '<!-- templates/contact.html -->\n<form method="post">\n  <label>Email <input name="email"></label>\n  <button type="submit">Send</button>\n</form>\n{% if error %}<p class="error">{{ error }}</p>{% endif %}', output: '' },
      { t: 'list', items: ['render_template("page.html") — render a Jinja template', '{{ var }} — print a value; {% if %}, {% for %} — logic', 'request.form — submitted fields', 'redirect + url_for — bounce to another route by name', 'static/ — CSS, JS and images served at /static', 'errorhandler(404) — a custom page for missing routes'] },
      { t: 'p', text: 'Static files (style.css, app.js) live in a static/ folder and are referenced as {{ url_for("static", filename="style.css") }}.' },
    ],
    syntax: [
      { name: 'Jinja loop', code: '{% for item in items %}<li>{{ item }}</li>{% endfor %}', desc: 'Render repeated content from Python data.' },
    ],
    examples: [{ code: 'POST /contact  email=ada@example.com', output: 'Valid email -> redirect to /thanks; missing -> re-render the form with an error.' }],
    commonMistakes: [
      { mistake: 'Concatenating HTML strings by hand', fix: 'Use templates; they auto-escape values, which also blocks most XSS.' },
    ],
    exercises: exercises(
      {
        id: 'wb-flask-templates-forms-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which function renders an HTML template in Flask?',
        options: [
          { id: 'a', text: 'render_template' },
          { id: 'b', text: 'response.write' },
          { id: 'c', text: 'template.emit' },
          { id: 'd', text: 'html().compile' },
        ],
        answer: 'a', hint: 'Render the named template file.', explanation: 'render_template("page.html", **context) renders the Jinja template with the given data.', xp: 15,
      },
      {
        id: 'wb-flask-templates-forms-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Submitted form fields in a POST reach Flask via which object?',
        options: [
          { id: 'a', text: 'request.form' },
          { id: 'b', text: 'request.args' },
          { id: 'c', text: 'request.json' },
          { id: 'd', text: 'file.read' },
        ],
        answer: 'a', hint: 'Form-encoded bodies.', explanation: 'request.form is the dict of submitted form fields on a POST.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-rest-with-flask',
    stage: 6,
    number: 3,
    title: 'JSON Responses & Sessions in Flask',
    minutes: 9,
    objectives: [
      'Return JSON from a route',
      'Use sessions for a simple login',
      'Configure the app via environment',
    ],
    content: [
      { t: 'p', text: 'APIs return data, not pages. jsonify turns a Python dict into a JSON response with the right Content-Type and status code.' },
      { t: 'code', code: 'from flask import Flask, jsonify, session, request, abort\n\napp = Flask(__name__)\napp.secret_key = "dev-only-secret"   # keep in an env var ideally\n\n@app.route("/api/items")\ndef list_items():\n    return jsonify([{"id": 1, "title": "Example"}])\n\n@app.route("/api/me")\ndef me():\n    if "user" not in session:\n        abort(401, description="Not logged in")\n    return jsonify({"user": session["user"]})', output: '' },
      { t: 'list', items: ['jsonify({"key": value}) — JSON response', 'abort(404) — short-circuit with a status code', 'session — a dict that Flask persists via a signed cookie', 'request.get_json() — read a JSON request body', 'config — app.config["SECRET_KEY"] or env vars'] },
      { t: 'p', text: 'Sessions let a route remember who is calling: set session["user"] after a login, check it on later requests. The cookie is signed, so users cannot forge values they did not receive from you.' },
      { t: 'p', text: 'Secrets management: never commit secret keys or passwords. Read them from environment variables (os.environ) or a local .env file that is not committed.' },
    ],
    syntax: [
      { name: 'JSON check', code: 'body = request.get_json(silent=True) or {}\nif not body.get("title"): abort(400)', desc: 'Safely read and validate a JSON body.' },
    ],
    examples: [{ code: 'GET /api/items', output: '200 OK, Content-Type application/json with a list of item dicts.' }],
    commonMistakes: [
      { mistake: 'Hard-coding secret keys in source', fix: 'Load them from the environment or a local secrets file, and keep those out of version control.' },
    ],
    exercises: exercises(
      {
        id: 'wb-rest-with-flask-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which Flask helper returns a JSON object response?',
        options: [
          { id: 'a', text: 'jsonify' },
          { id: 'b', text: 'render_template' },
          { id: 'c', text: 'redirect' },
          { id: 'd', text: 'url_for' },
        ],
        answer: 'a', hint: 'It converts a dict to JSON.', explanation: 'jsonify({"a": 1}) returns an application/json response with the object.', xp: 15,
      },
      {
        id: 'wb-rest-with-flask-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why should a Flask secret key come from the environment rather than the source file?',
        options: [
          { id: 'a', text: 'Committed keys can be read by anyone with the repository' },
          { id: 'b', text: 'Source files cannot contain strings' },
          { id: 'c', text: 'Sessions stop working with constants' },
          { id: 'd', text: 'It speeds up the server' },
        ],
        answer: 'a', hint: 'Repos are shared and copied.', explanation: 'A secret in the repo is a leaked secret; env vars keep it out of version control.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-fastapi-intro',
    stage: 6,
    number: 4,
    title: 'FastAPI: Typed APIs, Validation & Docs',
    minutes: 11,
    objectives: [
      'Create a FastAPI app with typed routes',
      'Use request bodies and response models',
      'Point to the automatic API documentation',
    ],
    content: [
      { t: 'p', text: 'FastAPI builds API-first Python apps. You declare the shape of requests and responses with Python type hints, and FastAPI validates data and generates interactive docs automatically.' },
      { t: 'code', code: 'from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\nclass Item(BaseModel):\n    title: str\n    price: float = 0.0     # optional with a default\n\n@app.get("/api/items")\nasync def list_items():\n    return [{"id": 1, "title": "Example", "price": 9.99}]\n\n@app.post("/api/items", status_code=201)\nasync def create_item(item: Item):\n    return {"id": 2, **item.model_dump()}\n\n@app.get("/api/items/{item_id}")\nasync def get_item(item_id: int):\n    if item_id < 1:\n        raise HTTPException(status_code=404, detail="Not found")\n    return {"id": item_id, "title": "Example"}', output: '' },
      { t: 'list', items: ['Type hints — int, str, BaseModel shape validation', 'item: Item — FastAPI parses and validates the JSON body', 'status_code=201 — set the response status', 'HTTPException — a structured error response', 'async def — for I/O heavy handlers; def works too', '/docs — automatic interactive API documentation'] },
      { t: 'p', text: 'Run it with uvicorn main:app --reload and open http://localhost:127.0.0.1:8000/docs to see the interactive swagger page and try the endpoints.' },
      { t: 'note', title: 'Order of study', text: 'Learn Flask first (serving pages and forms), then REST, then FastAPI for typed APIs. Going in that order keeps the concepts from blending together.' },
    ],
    syntax: [
      { name: 'Validation', code: 'price: float = 0.0', desc: 'FastAPI rejects bodies that do not match the declared types.' },
    ],
    examples: [{ code: 'POST /api/items  {"title": "Book", "price": 12}', output: '201 Created with {"id": 2, "title": "Book", "price": 12}.' }],
    commonMistakes: [
      { mistake: 'Learning Flask and FastAPI at the same time', fix: 'Study Flask first; FastAPI reuses the same HTTP concepts with sharper typing.' },
    ],
    exercises: exercises(
      {
        id: 'wb-fastapi-intro-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'How does FastAPI validate a JSON request body?',
        options: [
          { id: 'a', text: 'From a type-annotated model like item: Item' },
          { id: 'b', text: 'It never validates input' },
          { id: 'c', text: 'From the HTML template only' },
          { id: 'd', text: 'It ignores bodies entirely' },
        ],
        answer: 'a', hint: 'Type hints drive the validation.', explanation: 'Declaring item: Item makes FastAPI parse and validate the body against the model fields and types.', xp: 15,
      },
      {
        id: 'wb-fastapi-intro-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Where does FastAPI give you interactive API documentation for free?',
        options: [
          { id: 'a', text: '/docs' },
          { id: 'b', text: '/api.json' },
          { id: 'c', text: '/static' },
          { id: 'd', text: '/graph' },
        ],
        answer: 'a', hint: 'Swagger UI ships with the app.', explanation: 'FastAPI serves interactive docs at /docs (and /redoc) without any extra tooling.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 7
  {
    id: 'wb-sqlite-sql',
    stage: 7,
    number: 1,
    title: 'SQLite & SQL Basics',
    minutes: 10,
    objectives: [
      'Explain what SQLite is',
      'Write SELECT, INSERT, UPDATE, DELETE',
      'Use WHERE to filter rows',
    ],
    content: [
      { t: 'p', text: 'SQLite is a file-based database that ships with Python (module sqlite3). No server, no setup — ideal for local apps and learning SQL.' },
      { t: 'code', code: 'import sqlite3\n\nconn = sqlite3.connect("app.db")\nconn.execute("""CREATE TABLE IF NOT EXISTS items (\n    id INTEGER PRIMARY KEY,\n    title TEXT NOT NULL,\n    done INTEGER DEFAULT 0\n)""")\n\nconn.execute("INSERT INTO items (title) VALUES (?)", ("Buy milk",))\nconn.commit()\n\nrows = conn.execute("SELECT id, title, done FROM items WHERE done = 0").fetchall()\nprint(rows)', output: '' },
      { t: 'list', items: ['CREATE TABLE — define columns and types', 'INSERT — add a row', 'SELECT ... WHERE — read matching rows', 'UPDATE — change rows', 'DELETE — remove rows', '? placeholders — bind values safely (never f-strings for SQL)'] },
      { t: 'p', text: 'The ? placeholder binds the Python value separately from the SQL text. That is the single most important habit in database work: it prevents SQL injection by construction.' },
    ],
    syntax: [
      { name: 'Safe insert', code: 'execute("INSERT ... VALUES (?)", (value,))', desc: 'Bind values with ?; never paste user input into SQL text.' },
    ],
    examples: [{ code: "cur = conn.execute('SELECT COUNT(*) FROM items')\ncur.fetchone()[0]", output: 'The number of rows in the table.' }],
    commonMistakes: [
      { mistake: 'Building SQL with f-string interpolation', fix: 'Use ? placeholders; interpolating user input lets quotes break or inject into the query.' },
    ],
    exercises: exercises(
      {
        id: 'wb-sqlite-sql-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which Python standard-library module reads and writes SQLite files?',
        options: [
          { id: 'a', text: 'sqlite3' },
          { id: 'b', text: 'sqlalchemy' },
          { id: 'c', text: 'sqlite.async' },
          { id: 'd', text: 'dbserver' },
        ],
        answer: 'a', hint: 'It is already in the standard library.', explanation: 'import sqlite3 works out of the box — no package install needed.', xp: 15,
      },
      {
        id: 'wb-sqlite-sql-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why pass user input through a ? placeholder instead of an f-string?',
        options: [
          { id: 'a', text: 'It keeps values separate from SQL text, blocking SQL injection' },
          { id: 'b', text: 'f-strings are slower in SQLite' },
          { id: 'c', text: 'SQL requires semicolons' },
          { id: 'd', text: 'Placeholders auto-create tables' },
        ],
        answer: 'a', hint: 'Structure vs data.', explanation: 'Placeholders bind values as data, so a value cannot change the meaning of the SQL statement.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-sqlite-crud-flask',
    stage: 7,
    number: 2,
    title: 'SQLite CRUD in a Flask App',
    minutes: 12,
    objectives: [
      'Structure a Flask app around SQLite',
      'Implement create, read, update and delete',
      'Open connections per request and validate input',
    ],
    content: [
      { t: 'p', text: 'CRUD is the four core database operations: Create, Read, Update, Delete. A Flask to-do app is a clean example: a form creates rows, a list reads them, checkboxes update them, a button deletes them.' },
      { t: 'code', code: 'import sqlite3\nfrom flask import Flask, render_template, request, redirect, url_for, g\n\nDB = "app.db"\n\ndef get_db():\n    if "db" not in g:\n        g.db = sqlite3.connect(DB)\n        g.db.row_factory = sqlite3.Row\n    return g.db\n\n@app.teardown_appcontext\ndef close_db(_exc):\n    db = g.pop("db", None)\n    if db is not None:\n        db.close()\n\n@app.route("/")\ndef index():\n    items = get_db().execute("SELECT * FROM items ORDER BY id").fetchall()\n    return render_template("index.html", items=items)\n\n@app.post("/add")\ndef add():\n    title = request.form.get("title", "").strip()\n    if title:  # validate: ignore empty titles\n        get_db().execute("INSERT INTO items (title) VALUES (?)", (title,))\n        get_db().commit()\n    return redirect(url_for("index"))\n\n@app.post("/toggle/<int:item_id>")\ndef toggle(item_id):\n    get_db().execute("UPDATE items SET done = 1 - done WHERE id = ?", (item_id,))\n    get_db().commit()\n    return redirect(url_for("index"))\n\n@app.post("/delete/<int:item_id>")\ndef delete(item_id):\n    get_db().execute("DELETE FROM items WHERE id = ?", (item_id,))\n    get_db().commit()\n    return redirect(url_for("index"))', output: '' },
      { t: 'list', items: ['A connection per request — g + teardown', 'sqlite3.Row — access columns by name', 'Parameterized INSERT/UPDATE/DELETE — always', 'Validate before writing — strip, length, type checks', 'commit() after writes — reads see the changes'] },
      { t: 'p', text: 'The same pattern powers every database web project in this academy: To-Do Web App, Contact Manager, Student Management, Expense Tracker, Notes.' },
    ],
    syntax: [
      { name: 'Update with id', code: 'UPDATE items SET done = 1 WHERE id = ?', desc: 'Bind the id; only the matching row changes.' },
    ],
    examples: [{ code: 'POST /toggle/2', output: 'Flips the done flag for the row with id 2, then redirects back to the list.' }],
    commonMistakes: [
      { mistake: 'Trusting the client for validation', fix: 'Re-validate in the route (strip, length, type); the browser is a convenience, not a guard.' },
    ],
    exercises: exercises(
      {
        id: 'wb-sqlite-crud-flask-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which SQL statement modifies existing rows?',
        options: [
          { id: 'a', text: 'UPDATE' },
          { id: 'b', text: 'INSERT' },
          { id: 'c', text: 'SELECT' },
          { id: 'd', text: 'CREATE' },
        ],
        answer: 'a', hint: 'It changes stored values.', explanation: 'UPDATE changes existing rows; INSERT creates them, SELECT reads them, CREATE defines tables.', xp: 15,
      },
      {
        id: 'wb-sqlite-crud-flask-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What is the best practice for a per-request SQLite connection in Flask?',
        options: [
          { id: 'a', text: 'Hold one connection in the request context and close it in teardown' },
          { id: 'b', text: 'Open a new connection inside every query call' },
          { id: 'c', text: 'Import a single global connection' },
          { id: 'd', text: 'Never close connections' },
        ],
        answer: 'a', hint: 'Context scoping.', explanation: 'Store the connection in flask.g, reuse it within the request, and close it in @app.teardown_appcontext.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 8
  {
    id: 'wb-rest-concepts',
    stage: 8,
    number: 1,
    title: 'REST: Endpoints, Verbs & Status Codes',
    minutes: 9,
    objectives: [
      'Explain REST resource design',
      'Map CRUD to HTTP verbs',
      'Choose the right status code',
    ],
    content: [
      { t: 'p', text: 'REST is a style for web APIs. You model resources (items, users, orders) and act on them with HTTP verbs against stable endpoint paths.' },
      { t: 'code', code: 'GET    /api/items        -> list all        (200 OK)\nPOST   /api/items        -> create one      (201 Created)\nGET    /api/items/7      -> read one        (200 OK / 404)\nPUT    /api/items/7      -> replace one     (200 OK)\nPATCH  /api/items/7      -> partial update  (200 OK)\nDELETE /api/items/7      -> remove one      (204 No Content)', output: '' },
      { t: 'list', items: ['Resources are nouns (/items), actions are verbs (GET/POST/...)', 'Nested paths for sub-resources (/items/7/comments)', 'Client errors 400/401/403/404/409', 'Success 200/201/204; server errors 500/503', 'Consistent JSON shapes across endpoints'] },
      { t: 'p', text: 'The resource id in the path names WHICH item; the verb names WHAT to do. A single resource keeps its path stable across all operations.' },
      { t: 'note', title: 'Why it matters', text: 'REST is the common language between your FastAPI backend and any frontend or Python client — including the ones you will write in the API Clients lesson.' },
    ],
    syntax: [
      { name: 'CRUD map', code: 'Create=POST, Read=GET, Update=PUT/PATCH, Delete=DELETE', desc: 'The four operations map onto four verbs.' },
    ],
    examples: [{ code: 'POST /api/items  {"title": "New"}\nGET  /api/items/1', output: '201 creates the resource; subsequent GET reads it at /api/items/1.' }],
    commonMistakes: [
      { mistake: 'Putting verbs in the URL (/delete_item)', fix: 'Keep resources noun-like and use the HTTP verb: DELETE /api/items/7.' },
    ],
    exercises: exercises(
      {
        id: 'wb-rest-concepts-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which HTTP verb creates a new REST resource?',
        options: [
          { id: 'a', text: 'POST' },
          { id: 'b', text: 'GET' },
          { id: 'c', text: 'DELETE' },
          { id: 'd', text: 'PATCH' },
        ],
        answer: 'a', hint: 'Create.', explanation: 'POST /api/items creates a resource; GET reads, DELETE removes, PATCH partially updates.', xp: 15,
      },
      {
        id: 'wb-rest-concepts-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A DELETE of a resource that exists should typically return which status?',
        options: [
          { id: 'a', text: '204 No Content' },
          { id: 'b', text: '200 with a fresh HTML form' },
          { id: 'c', text: '101 Switching Protocols' },
          { id: 'd', text: '418 Teapot' },
        ],
        answer: 'a', hint: 'The operation succeeded; no body is needed.', explanation: 'A successful DELETE commonly returns 204 (no body). 200 also appears but 204 is the REST convention.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-rest-crud-api',
    stage: 8,
    number: 2,
    title: 'Build a CRUD REST API',
    minutes: 12,
    objectives: [
      'Implement a full CRUD API with validation',
      'Return consistent JSON errors',
      'Structure endpoints with clear status codes',
    ],
    content: [
      { t: 'p', text: 'Here is the shape of a complete CRUD API in FastAPI backed by an in-memory list (later projects move this into SQLite).' },
      { t: 'code', code: 'from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass Item(BaseModel):\n    title: str = Field(min_length=1)\n    done: bool = False\n\nITEMS = []\nnext_id = 1\n\n@app.get("/api/items", status_code=200)\ndef list_items():\n    return ITEMS\n\n@app.post("/api/items", status_code=201)\ndef create_item(item: Item):\n    global next_id\n    record = {"id": next_id, **item.model_dump()}\n    ITEMS.append(record)\n    next_id += 1\n    return record\n\n@app.get("/api/items/{item_id}", status_code=200)\ndef get_item(item_id: int):\n    for it in ITEMS:\n        if it["id"] == item_id:\n            return it\n    raise HTTPException(status_code=404, detail="Item not found")\n\n@app.patch("/api/items/{item_id}", status_code=200)\ndef update_item(item_id: int, changes: Item):\n    for it in ITEMS:\n        if it["id"] == item_id:\n            it.update(changes.model_dump())\n            return it\n    raise HTTPException(status_code=404, detail="Item not found")\n\n@app.delete("/api/items/{item_id}", status_code=204)\ndef delete_item(item_id: int):\n    for i, it in enumerate(ITEMS):\n        if it["id"] == item_id:\n            ITEMS.pop(i)\n            return None\n    raise HTTPException(status_code=404, detail="Item not found")', output: '' },
      { t: 'list', items: ['Field(min_length=1) — automatic validation', 'status_code — matches the REST action', 'HTTPException(status_code=404, detail="...") — consistent errors', 'One function per verb/resource', 'A client sends JSON and receives JSON'] },
      { t: 'p', text: 'Error responses follow one shape: {"detail": "Item not found"}. Clients can rely on that shape and the status code, no matter which endpoint failed.' },
    ],
    syntax: [
      { name: 'Error', code: 'raise HTTPException(status_code=404, detail="Item not found")', desc: 'Returns a structured JSON error with the right status.' },
    ],
    examples: [{ code: 'GET /api/items/99 (missing)', output: '404 {"detail": "Item not found"} — the client sees the missing id.' }],
    commonMistakes: [
      { mistake: 'Returning HTML for API errors', fix: 'APIs answer with JSON and a status code; save HTML for pages.' },
    ],
    exercises: exercises(
      {
        id: 'wb-rest-crud-api-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'How does FastAPI signal a missing resource to the client?',
        options: [
          { id: 'a', text: 'raise HTTPException(status_code=404, detail="...")' },
          { id: 'b', text: 'return "not found" as plain text' },
          { id: 'c', text: 'DELETE the resource automatically' },
          { id: 'd', text: 'redirect to /login' },
        ],
        answer: 'a', hint: 'Structured error + status.', explanation: 'HTTPException renders a JSON error with the 404 status the REST contract expects.', xp: 15,
      },
      {
        id: 'wb-rest-crud-api-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What does a POST success response usually include?',
        options: [
          { id: 'a', text: 'The created resource plus 201 Created' },
          { id: 'b', text: 'Nothing — the server stays silent' },
          { id: 'c', text: 'A 500 error page' },
          { id: 'd', text: 'The entire database dump' },
        ],
        answer: 'a', hint: 'Clients need the new id.', explanation: 'Returning the created object with status 201 lets clients learn the new id without another request.', xp: 20,
      },
    ),
  },
  {
    id: 'wb-api-clients',
    stage: 8,
    number: 3,
    title: 'Python API Clients: urllib & requests',
    minutes: 10,
    objectives: [
      'Call an API from Python',
      'Parse JSON responses with json',
      'Send data and handle errors',
    ],
    content: [
      { t: 'p', text: 'The same APIs you build in FastAPI are called from Python scripts. The standard library gives you urllib; the requests package (if installed) is friendlier.' },
      { t: 'code', code: 'import json\nfrom urllib.request import urlopen, Request\nfrom urllib.error import HTTPError\n\n# GET\nwith urlopen("http://127.0.0.1:8000/api/items") as res:\n    items = json.loads(res.read())\nprint(items)\n\n# POST with JSON body\ndef create():\n    body = json.dumps({"title": "From client"}).encode()\n    req = Request(\n        "http://127.0.0.1:8000/api/items",\n        data=body,\n        headers={"Content-Type": "application/json"},\n        method="POST",\n    )\n    try:\n        with urlopen(req) as res:\n            return json.loads(res.read())\n    except HTTPError as err:\n        print("Server answered", err.code)\n\n# same calls with requests (when installed):\n# requests.get("http://127.0.0.1:8000/api/items").json()\n# requests.post(url, json={"title": "X"})', output: '' },
      { t: 'list', items: ['urlopen — GET request, read the body', 'json.loads — parse JSON text into Python values', 'Request with data + method="POST" — send a body', 'HTTPError — catch non-2xx responses', 'json.dumps — turn a dict into JSON text'] },
      { t: 'p', text: 'The requests package wraps all of this in one line each. If it is not installed in your Python, the urllib approach needs nothing extra. This academy checks for the package and explains setup instead of failing silently.' },
      { t: 'note', title: 'Local + mock APIs', text: 'Every API client exercise targets localhost (your FastAPI app) or the bundled mock API, so they run offline with no accounts.' },
    ],
    syntax: [
      { name: 'requests style', code: 'requests.get(url).json()  /  requests.post(url, json={...})', desc: 'The one-liner form used when requests is available.' },
    ],
    examples: [{ code: 'GET http://127.0.0.1:8000/api/items', output: '[{"id": 1, "title": "Example", "done": false}] as a Python list of dicts.' }],
    commonMistakes: [
      { mistake: 'Calling .json() on urllib responses', fix: 'urllib returns bytes — decode/parse with json.loads; .json() is a requests method.' },
    ],
    exercises: exercises(
      {
        id: 'wb-api-clients-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Given a GET body of JSON text, which standard-library call parses it?',
        options: [
          { id: 'a', text: 'json.loads(body)' },
          { id: 'b', text: 'body.json()' },
          { id: 'c', text: 'json.dumps(body)' },
          { id: 'd', text: 'load.text' },
        ],
        answer: 'a', hint: 'load from string.', explanation: 'json.loads parses JSON text into Python values; json.dumps does the opposite.', xp: 15,
      },
      {
        id: 'wb-api-clients-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A client sends POST JSON using urllib. What must the request carry?',
        options: [
          { id: 'a', text: 'An encoded body plus Content-Type application/json and method POST' },
          { id: 'b', text: 'Only the URL with no body' },
          { id: 'c', text: 'A GET verb inside the JSON' },
          { id: 'd', text: 'A database connection string' },
        ],
        answer: 'a', hint: 'Three things:', explanation: 'The server needs the encoded JSON, the content type so it knows how to read it, and method="POST".', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 9
  {
    id: 'wb-web-security',
    stage: 9,
    number: 1,
    title: 'Defensive Web Security',
    minutes: 12,
    objectives: [
      'Validate and authorize every request',
      'Store passwords safely',
      'Recognize CSRF, XSS and SQL injection concepts',
      'Set secure headers and manage secrets',
    ],
    content: [
      { t: 'p', text: 'Defensive web security is a set of habits applied to your own local apps. Most attacks exploit the gap between what the client sends and what the server trusts.' },
      { t: 'code', code: '# validation first\ndef create_item(request, db):\n    title = request.get("title", "").strip()\n    if not title or len(title) > 200:\n        return error(400, "title required, max 200 chars")\n    # authorization\n    if not request_session_has("user"):\n        return error(401, "log in first")\n    # parameterized insert\n    db.execute("INSERT INTO items (title) VALUES (?)", (title,))', output: '' },
      { t: 'list', items: ['Input validation — check types, length, ranges on the SERVER', 'Authentication — verify who you are; Authorization — verify allowed', 'Password storage — never plaintext; hash with a slow algorithm (bcrypt/argon2)', 'Sessions — signed, HttpOnly, SameSite cookies; secrets for the session key', 'CSRF concept — a trusted browser can be tricked into sending state-changing requests; SameSite + tokens help', 'XSS concept — never render raw user HTML; template auto-escaping blocks it', 'SQL injection concept — prevented by parameterized queries', 'Secure headers — CSP, X-Content-Type-Options, frame/sniffing guards', 'HTTPS in production; secrets in environment variables'] },
      { t: 'code', code: '// safe render: templates escape by default\n<h1>{{ user_input }}</h1>\n// unsafe: building HTML strings with it — do NOT\n# secure header example\nresponse.headers["Content-Security-Policy"] = "default-src self"', output: '' },
      { t: 'note', title: 'Practice boundary', text: 'These concepts are taught and practiced ONLY on localhost training apps and bundled mock servers. Targets are your own code, never others.' },
    ],
    syntax: [
      { name: 'Safe SQL', code: 'db.execute("... = ?", (value,))', desc: 'Parameterized queries make SQL injection structurally impossible.' },
    ],
    examples: [{ code: 'user input: <script>alert(1)</script>\ntemplate render: &lt;script&gt;...', output: 'Escaped — rendered as text, not executed.' }],
    commonMistakes: [
      { mistake: 'Hashing passwords with plain md5/sha1', fix: 'Use a password hashing library (bcrypt or argon2) with salt — never a fast hash alone, and never plaintext.' },
    ],
    exercises: exercises(
      {
        id: 'wb-web-security-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which practice structurally prevents SQL injection?',
        options: [
          { id: 'a', text: 'Parameterized queries with ? placeholders' },
          { id: 'b', text: 'Uppercasing all SQL keywords' },
          { id: 'c', text: 'Adding a semicolon to every insert' },
          { id: 'd', text: 'Validating in the browser only' },
        ],
        answer: 'a', hint: 'Separate structure from data.', explanation: 'Binding values with ? keeps user input as data, so it can never become part of the SQL text.', xp: 15,
      },
      {
        id: 'wb-web-security-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What is the XSS defence in template engines like Jinja?',
        options: [
          { id: 'a', text: 'Auto-escaping values so user text renders as text, not markup' },
          { id: 'b', text: 'Deleting user input entirely' },
          { id: 'c', text: 'Only allowing GET requests' },
          { id: 'd', text: 'Storing a copy in the database' },
        ],
        answer: 'a', hint: 'Render, do not execute.', explanation: 'Auto-escaping turns <script> into harmless text. Never build HTML by concatenating raw user strings.', xp: 20,
      },
    ),
  },
]

export const WEB_LESSONS = webLessons

export function webLessonsByStage(stage) {
  return WEB_LESSONS.filter((lesson) => lesson.stage === stage)
}

export function webLessonById(id) {
  return WEB_LESSONS.find((lesson) => lesson.id === id) || null
}

export const WEB_ACADEMY_STATS = {
  lessonCount: WEB_LESSONS.length,
  stages: [...new Set(WEB_LESSONS.map((l) => l.stage))],
}