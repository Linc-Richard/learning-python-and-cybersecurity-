// Level 9 — Real-World Python

const level = {
  number: 9,
  title: 'Real-World Python',
  subtitle: 'APIs, databases, automation, and domain directions',
  description:
    'Connect programs to the outside world, persist data, and see where Python careers lead across automation, web, data, security and AI.',
  lessons: [
    {
      id: 'l9-1-apis-and-http',
      number: 1,
      title: 'Calling APIs over HTTP',
      minutes: 9,
      objectives: [
        'Make HTTP requests with requests',
        'Read JSON responses',
        'Interpret HTTP status codes',
      ],
      content: [
        {
          t: 'p',
          text:
            'An API is an interface another service exposes, usually over HTTP. The requests library is the standard way to talk to it — GET retrieves data, POST sends data, and the server answers with JSON and a status code.',
        },
        { t: 'code', code: 'import requests\n\nurl = "https://api.example.com/weather?city=Berlin"\nresponse = requests.get(url, timeout=10)\nif response.ok:\n    data = response.json()\n    print(data["temperature"])\nelse:\n    print("Request failed:", response.status_code)' },
        {
          t: 'list',
          items: [
            '200 OK — success',
            '201 Created — POST worked',
            '404 Not Found — the resource does not exist',
            '429 Too Many Requests — slow down',
            '500 Internal Server Error — the server broke',
          ],
        },
        {
          t: 'note',
          title: 'Handling other response types',
          text:
            'response.json() parses JSON bodies. For files, use response.content (bytes) or stream large downloads. Always give requests a timeout so it cannot hang forever.',
        },
      ],
      syntax: [
        { name: 'requests.get', code: 'requests.get(url, timeout=10)', desc: 'Performs an HTTP GET.' },
        { name: '.json()', code: 'response.json()', desc: 'Parses the JSON response body.' },
      ],
      examples: [
        { code: 'r = requests.get("https://api.github.com/zen", timeout=10)\nprint(r.text)', output: '(a short aphorism)' },
      ],
      commonMistakes: [
        {
          mistake: 'Ignoring the HTTP status code',
          fix: 'Check response.ok / status_code before trusting the body.',
        },
      ],
      exercises: [
        {
          id: 'l9-1-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which library is the standard for HTTP requests in Python?',
          options: [
            { id: 'a', text: 'requests' },
            { id: 'b', text: 'sockets' },
            { id: 'c', text: 'http.client only' },
            { id: 'd', text: 'flask' },
          ],
          answer: 'a',
          hint: 'It is the de-facto standard, often pre-installed by requesters.',
          explanation: 'requests is the usual choice for simple, readable HTTP calls.',
          xp: 15,
        },
        {
          id: 'l9-1-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What does the HTTP status code 404 mean?',
          options: [
            { id: 'a', text: 'The requested resource was not found' },
            { id: 'b', text: 'The server crashed internally' },
            { id: 'c', text: 'The request was too slow' },
            { id: 'd', text: 'Authentication is required' },
          ],
          answer: 'a',
          hint: 'It is the most famous "not here" code.',
          explanation: '404 stands for "Not Found".',
          xp: 15,
        },
        {
          id: 'l9-1-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Parse the JSON content of the response.',
          starter: 'import requests\nresponse = requests.get("https://api.example.com/data", timeout=10)\ndata = response.`______`()',
          expected: 'response.json()',
          hint: 'The method name matches the JSON format.',
          explanation: 'response.json() parses the body into a Python object.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a function fetch_quote() that GETs a public quote API (like https://api.quotable.io/random) and prints the content, catching request errors.',
        hint: 'try around requests.get with except requests.RequestException.',
        xp: 30,
      },
    },
    {
      id: 'l9-2-sqlite-and-databases',
      number: 2,
      title: 'SQLite and Databases',
      minutes: 10,
      objectives: [
        'Connect to a SQLite database',
        'Create tables and run queries',
        'Use parameterized queries safely',
      ],
      content: [
        {
          t: 'p',
          text:
            'SQLite stores relational data in a single file with no server. The sqlite3 module is built into Python. You connect, run SQL, and commit changes.',
        },
        { t: 'code', code: 'import sqlite3\n\nconn = sqlite3.connect("app.db")\ncur = conn.cursor()\ncur.execute(\n    "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT)"\n)\ncur.execute("INSERT INTO notes (text) VALUES (?)", ("buy milk",))\nconn.commit()\nconn.close()' },
        {
          t: 'p',
          text:
            'Never build SQL by f-strings: user input could inject SQL. Parameterized queries (the ? placeholders above) keep values safe and syntax valid.',
        },
        {
          t: 'list',
          items: [
            'sqlite3.connect(path) — open/create a database file',
            'cursor.execute(sql, params) — run a statement',
            'conn.commit() — save transactions',
            'cur.fetchall() / fetchone() — read query results',
            'best practice via with: use context-managed transactions',
          ],
        },
        {
          t: 'note',
          title: 'Transactions',
          text:
            'Writes are not permanent until you commit. Use conn.commit() after a group of writes, or rollback() on error to undo.',
        },
      ],
      syntax: [
        { name: 'connect', code: 'sqlite3.connect("app.db")', desc: 'Opens (or creates) a database file.' },
        { name: 'execute', code: 'cur.execute(sql, params)', desc: 'Runs one statement with parameters.' },
      ],
      examples: [
        { code: 'rows = cur.execute("SELECT * FROM notes").fetchall()\nprint(rows)', output: '[(1, "buy milk")]' },
      ],
      commonMistakes: [
        {
          mistake: 'Embedding values with f-strings: f"... VALUES (\'{name}\')"',
          fix: 'Use placeholders: VALUES (?) and pass (name,) as parameters.',
        },
      ],
      exercises: [
        {
          id: 'l9-2-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which module connects to a SQLite database?',
          options: [
            { id: 'a', text: 'sqlite3' },
            { id: 'b', text: 'mysql' },
            { id: 'c', text: 'dbworker' },
            { id: 'd', text: 'sqlalchemy (the only option)' },
          ],
          answer: 'a',
          hint: 'It is part of the standard library.',
          explanation: 'sqlite3 is built into Python for SQLite access.',
          xp: 15,
        },
        {
          id: 'l9-2-e2',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Open the database file "notes.db".',
          starter: 'import sqlite3\nconn = sqlite3.`______`("notes.db")',
          expected: 'sqlite3.connect("notes.db")',
          hint: 'The module function that opens a database file.',
          explanation: 'sqlite3.connect("notes.db") opens (or creates) the file.',
          xp: 20,
        },
        {
          id: 'l9-2-e3',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'Why use parameterized queries with ? instead of f-strings?',
          options: [
            { id: 'a', text: 'It prevents SQL injection and keeps values safely typed' },
            { id: 'b', text: 'It is the only syntax the sqlite3 module supports' },
            { id: 'c', text: 'It makes queries run in parallel' },
            { id: 'd', text: 'It is required for SELECT statements' },
          ],
          answer: 'a',
          hint: 'Beware of user input and special characters.',
          explanation: 'Placeholders bind values safely, preventing injection attacks.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Build a tiny contacts database: create a table people (name, phone), insert two rows with parameters, and print all rows.',
        hint: 'CREATE TABLE, then INSERT with (?, ?), then SELECT.',
        xp: 30,
      },
    },
  ],
}

export default level