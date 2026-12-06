// ============================================================================
// Stage 8 — Working with Data (modules 18-20)
// ============================================================================

export const stage = {
  number: 8,
  id: 's8',
  slug: 'working-with-data',
  title: 'Working with Data',
  icon: '📊',
  description: 'JSON and CSV for interchange, and SQLite for real databases.',
}

export const lessons = [
  {
    id: 'm18-l2-json-loads-dumps',
    title: 'json.loads() and json.dumps()',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Convert Python objects to JSON with json.dumps',
      'Parse JSON text with json.loads',
      'Handle JSON files on disk',
    ],
    content: [
      {
        t: 'p',
        text: 'JSON is the text format for moving data between systems. Python maps it neatly: objects ↔ dicts, arrays ↔ lists, strings ↔ strings, numbers ↔ int/float, booleans ↔ bool, null ↔ None.',
      },
      {
        t: 'code',
        code: 'import json\n\npayload = {"name": "Ada", "active": True}\ntext = json.dumps(payload)\nprint(text)\nback = json.loads(text)\nprint(back["name"])',
        output: '{"name": "Ada", "active": true}\nAda',
      },
      {
        t: 'code',
        code: 'with open("data.json", "w") as f:\n    json.dump(payload, f, indent=2)\n\nwith open("data.json") as f:\n    loaded = json.load(f)',
        output: '',
      },
    ],
    syntax: [
      { name: 'to JSON', code: 'json.dumps(obj)', desc: 'Python object → JSON string' },
      { name: 'from JSON', code: 'json.loads(text)', desc: 'JSON string → Python object' },
      { name: 'file write', code: 'json.dump(obj, f, indent=2)', desc: 'Write pretty JSON to a file' },
      { name: 'file read', code: 'json.load(f)', desc: 'Read JSON from a file' },
    ],
    examples: [
      { code: 'print(json.dumps([1, True, None]))', output: '[1, true, null]' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting that JSON uses true/false/null (lowercase).', fix: 'dumps/loads handle this for you — never hand-write JSON in strings.' },
      { mistake: 'Trying to serialize a set or datetime → TypeError.', fix: 'Convert to a list/str first, or use a custom default via json.dumps(..., default=...).' },
    ],
    tips: ['indent=2 makes JSON human-readable in files and logs.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'import json\nprint(json.dumps([1, True, None]))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '[1, true, null]' },
          { id: 'b', text: '[1, True, None]' },
          { id: 'c', text: "'[1, True, None]'" },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'json.loads("{\"a\": 1}") returns…',
        options: [
          { id: 'a', text: "A Python dict {'a': 1}" },
          { id: 'b', text: 'A JSON object' },
          { id: 'c', text: 'A string' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Import json, load the JSON string "{\"city\": \"Paris\"}" with loads, and print the city value.',
        expected: 'import json\ndata = json.loads("{\\"city\\": \\"Paris\\"}")\nprint(data["city"])',
        expectedOutput: 'Paris',
        hint: 'json.loads turns the text into a dict you can access by key.',
      },
    ],
  },
  {
    id: 'm19-l1-csv-module-read-write',
    title: 'Reading and writing CSV with csv',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Read a CSV with csv.reader',
      'Write rows with csv.writer',
      'Use dict reading with DictReader',
    ],
    content: [
      {
        t: 'p',
        text: 'A CSV file stores tabular data as comma-separated text. The csv module handles the messy parts: commas inside fields, quoting and line endings.',
      },
      {
        t: 'code',
        code: 'import csv\n\nrows = [["name", "score"], ["Ada", 95], ["Grace", 100]]\nwith open("scores.csv", "w", newline="") as f:\n    csv.writer(f).writerows(rows)\n\nwith open("scores.csv", newline="") as f:\n    for row in csv.reader(f):\n        print(row)',
        output: "['name', 'score']\n['Ada', '95']\n['Grace', '100']",
      },
      {
        t: 'note',
        title: 'DictReader = headers as keys',
        text: 'csv.DictReader(f) treats the first row as headers, so each row is a dict — row["score"] just works.',
      },
    ],
    syntax: [
      { name: 'read', code: 'csv.reader(f)', desc: 'Rows as lists' },
      { name: 'read dict', code: 'csv.DictReader(f)', desc: 'Rows as dicts keyed by header' },
      { name: 'write', code: 'csv.writer(f).writerows(data)', desc: 'Write many rows' },
    ],
    examples: [
      { code: 'import csv\nwith open("s.csv", newline="") as f:\n    for r in csv.DictReader(f):\n        print(r["name"])', output: 'Ada\nGrace' },
    ],
    commonMistakes: [
      { mistake: 'Opening with newline="" missing on write → blank lines between rows.', fix: 'Always use newline="" with csv files on Windows.' },
    ],
    tips: ['Unless you need a big dependency, csv beats pandas for simple tables.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'csv.DictReader(f) returns rows as…',
        options: [
          { id: 'a', text: 'Dicts keyed by the header row' },
          { id: 'b', text: 'Plain strings' },
          { id: 'c', text: 'Sets' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Why open CSV files for writing with newline=""?',
        options: [
          { id: 'a', text: 'To avoid blank lines between rows on Windows' },
          { id: 'b', text: 'To compress the file' },
          { id: 'c', text: 'It is a typo; "" is wrong' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Write the rows [["a","b"], ["1","2"]] to "out.csv" using csv.writer, then read it back with csv.reader and print the second row.',
        expected: 'import csv\nrows = [["a", "b"], ["1", "2"]]\nwith open("out.csv", "w", newline="") as f:\n    csv.writer(f).writerows(rows)\nwith open("out.csv", newline="") as f:\n    for row in csv.reader(f):\n        print(row)',
        expectedOutput: '["a", "b"]\n["1", "2"]',
        hint: 'Write with newline="", then read all rows back.',
      },
    ],
  },
  {
    id: 'm19-l2-data-processing-csv',
    title: 'Processing CSV data',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Sum and average across CSV rows',
      'Filter rows by a condition',
      'Handle numeric conversions',
    ],
    content: [
      {
        t: 'p',
        text: 'CSV processing is: read rows, convert strings to numbers, compute. Careful — csv always gives strings, so float(..)/int(..) conversions are on you.',
      },
      {
        t: 'code',
        code: 'import csv\n\ntotal = 0\ncount = 0\nwith open("scores.csv", newline="") as f:\n    for row in csv.DictReader(f):\n        total += int(row["score"])\n        count += 1\nprint(total / count)',
        output: '97.5',
      },
    ],
    examples: [
      { code: 'high = [r["name"] for r in rows if int(r["score"]) >= 90]\nprint(high)', output: "['Grace']" },
    ],
    commonMistakes: [
      { mistake: 'Adding "95" + 5 without int() → TypeError.', fix: 'Convert numeric CSV fields the moment you read them.' },
    ],
    tips: ['If your CSV math sneaks onto a data pipeline, wrap conversions in float() and skip malformed rows with try/except.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'After csv.reader, every field is a…',
        options: [
          { id: 'a', text: 'String' },
          { id: 'b', text: 'Float' },
          { id: 'c', text: 'Integer guess' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Using csv.DictReader on "rows.csv" whose header is name,score, sum the scores for rows and print the total. Data rows: Ada,95 / Grace,100.',
        expected: 'import csv\ntotal = 0\nwith open("rows.csv", newline="") as f:\n    for row in csv.DictReader(f):\n        total += int(row["score"])\nprint(total)',
        expectedOutput: '195',
        hint: 'Convert row["score"] with int() and add to a running total.',
      },
    ],
  },
  {
    id: 'm20-l2-parameterized-crud',
    title: 'SQLite CRUD with parameters',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Insert, select, update and delete rows in SQLite',
      'Use parameterised queries (?) to avoid SQL injection',
      'Explain why placeholders exist',
    ],
    content: [
      {
        t: 'p',
        text: 'CRUD is Create, Read, Update, Delete — the four operations on stored data. In SQLite, you run SQL strings through cursor.execute().',
      },
      {
        t: 'code',
        code: 'import sqlite3\n\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nc.execute("CREATE TABLE IF NOT EXISTS users (name TEXT, age INT)")\nc.execute("INSERT INTO users VALUES (?, ?)", ("Ada", 36))\nconn.commit()\n\nfor row in c.execute("SELECT name FROM users"):\n    print(row[0])\nconn.close()',
        output: 'Ada',
      },
      {
        t: 'note',
        title: 'Never build SQL with f-strings',
        text: 'f"SELECT * FROM users WHERE name = {name}" lets a crafted name alter your SQL (injection). Always use ? placeholders and pass a tuple.',
      },
    ],
    syntax: [
      { name: 'insert', code: "c.execute('INSERT INTO t VALUES (?, ?)', (a, b))", desc: 'Parameterised insert' },
      { name: 'select', code: 'c.execute("SELECT * FROM t")', desc: 'Query rows' },
      { name: 'save', code: 'conn.commit()', desc: 'Persist the transaction' },
    ],
    examples: [
      { code: 'c.execute("DELETE FROM users WHERE age < ?", (18,))\nconn.commit()', output: '' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting commit() and losing writes.', fix: 'INSERT/UPDATE/DELETE need conn.commit() to persist.' },
      { mistake: 'Concatenating values into SQL.', fix: 'Parameters: values = (x,); execute(sql, values).' },
    ],
    tips: ['conn as context manager (with sqlite3.connect(...) as conn) auto-commits on success.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Why use ? placeholders in SQLite queries?',
        options: [
          { id: 'a', text: 'To prevent SQL injection and keep data as data' },
          { id: 'b', text: 'To make queries run faster than ==' },
          { id: 'c', text: 'Question marks are required syntax' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'After an INSERT, what do you call to make it permanent?',
        options: [
          { id: 'a', text: 'conn.commit()' },
          { id: 'b', text: 'conn.save()' },
          { id: 'c', text: 'conn.close() only' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Insert a user ("Nina", 30) using a parameterised query: sqlite3.connect("db.sqlite3"), execute INSERT with placeholders, commit.',
        expected: 'import sqlite3\nconn = sqlite3.connect("db.sqlite3")\nc = conn.cursor()\nc.execute("CREATE TABLE IF NOT EXISTS users (name TEXT, age INT)")\nc.execute("INSERT INTO users VALUES (?, ?)", ("Nina", 30))\nconn.commit()\nconn.close()',
        expectedOutput: '',
        hint: 'Placeholders are ?, and you pass the values as a tuple.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm18',
    slug: 'json',
    title: 'JSON',
    difficulty: 'easy',
    description: 'JSON basics, loads/dumps, reading and writing JSON files.',
    lessons: ['l5-2-csv-and-json', 'm18-l2-json-loads-dumps'],
    quiz: {
      id: 'quiz-m18',
      xp: 40,
      title: 'JSON quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'json.dumps({"a": 1}) returns…',
          options: [
            { id: 'a', text: 'A JSON string like {"a": 1}' },
            { id: 'b', text: 'A Python dict' },
            { id: 'c', text: 'A compressed file' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'In JSON, Python True becomes…',
          options: [
            { id: 'a', text: 'true' },
            { id: 'b', text: 'True' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'import json\nprint(json.dumps([1, None]))',
          options: [
            { id: 'a', text: '[1, null]' },
            { id: 'b', text: '[1, None]' },
            { id: 'c', text: '[1, nil]' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'json.load(f) vs json.loads(text) — they…',
          options: [
            { id: 'a', text: 'Read from a file vs from a string' },
            { id: 'b', text: 'Are identical' },
            { id: 'c', text: 'Load lists only' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'json.dump with indent=2 produces human-readable multi-line JSON.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'Which Python object cannot be serialised by json.dumps directly?',
          options: [
            { id: 'a', text: 'A datetime object' },
            { id: 'b', text: 'A list' },
            { id: 'c', text: 'A dict' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm19',
    slug: 'csv',
    title: 'CSV',
    difficulty: 'easy',
    description: 'CSV structure, the csv module, and processing tabular data.',
    lessons: ['m19-l1-csv-module-read-write', 'm19-l2-data-processing-csv'],
    quiz: {
      id: 'quiz-m19',
      xp: 40,
      title: 'CSV quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'csv.reader(f) yields each row as…',
          options: [
            { id: 'a', text: 'A list of strings' },
            { id: 'b', text: 'A dict' },
            { id: 'c', text: 'A CSV string' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'csv.DictReader uses which row for keys?',
          options: [
            { id: 'a', text: 'The first row (header)' },
            { id: 'b', text: 'The last row' },
            { id: 'c', text: 'No row — keys are positional' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'When writing CSVs on Windows you should pass…',
          options: [
            { id: 'a', text: 'newline="" to open()' },
            { id: 'b', text: 'encoding="binary"' },
            { id: 'c', text: 'delimiter=";"' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Every field read from a CSV file is a string until you convert it.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'To sum a numeric CSV column you must first…',
          options: [
            { id: 'a', text: 'Convert each value with int() or float()' },
            { id: 'b', text: 'Call csv.sum()' },
            { id: 'c', text: 'Skip the header inside the loop' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'csv.writer(f).writerows(data) with data = a list of lists writes…',
          options: [
            { id: 'a', text: 'One line per inner list' },
            { id: 'b', text: 'One line total' },
            { id: 'c', text: 'A Python object' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm20',
    slug: 'sqlite',
    title: 'SQLite',
    difficulty: 'intermediate',
    description: 'Databases in a single file: tables, CRUD and parameterised queries.',
    lessons: ['l9-2-sqlite-and-databases', 'm20-l2-parameterized-crud'],
    projects: ['s20-sqlite-app'],
    quiz: {
      id: 'quiz-m20',
      xp: 45,
      title: 'SQLite quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'How do you connect to a SQLite database file?',
          options: [
            { id: 'a', text: 'sqlite3.connect("db.sqlite3")' },
            { id: 'b', text: 'sqlite3.open("db")' },
            { id: 'c', text: 'import db; db.run()' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which SQL statement adds a new row?',
          options: [
            { id: 'a', text: 'INSERT INTO … VALUES …' },
            { id: 'b', text: 'UPDATE … SET …' },
            { id: 'c', text: 'SELECT …' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Parameterised queries protect against…',
          options: [
            { id: 'a', text: 'SQL injection' },
            { id: 'b', text: 'Disk full errors' },
            { id: 'c', text: 'Slow queries only' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What persists a transaction in SQLite?',
          options: [
            { id: 'a', text: 'conn.commit()' },
            { id: 'b', text: 'conn.persist()' },
            { id: 'c', text: 'cursor.submit()' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'SELECT * FROM users WHERE age > ? — the ? is…',
          options: [
            { id: 'a', text: 'A placeholder filled by a parameter tuple' },
            { id: 'b', text: 'A wildcard that matches anything' },
            { id: 'c', text: 'Optional SQL you may omit' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'SQLite stores the entire database in a single file, making it great for offline apps.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
      ],
    },
  },
]