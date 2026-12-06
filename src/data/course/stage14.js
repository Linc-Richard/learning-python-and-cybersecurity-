// ============================================================================
// Stage 14 — Career Path: Web Development and Data (electives)
// ============================================================================

export const stage = {
  number: 14,
  id: 's14',
  slug: 'path-web-and-data',
  title: 'Career Path: Web & Data',
  icon: '🧭',
  description: 'Build web apps with FastAPI/Flask and analyse data with pandas. Elective paths unlock near the end of the core course.',
  elective: true,
}

export const lessons = [
  {
    id: 'p-web-l1-web-servers-and-routing',
    title: 'Web servers and routing',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Serve pages from your own machine',
      'Learn routes vs paths',
      'Run a tiny FastAPI app',
    ],
    content: [
      {
        t: 'p',
        text: 'A web framework maps URLs to functions. FastAPI/Flask both do this: @app.get("/") is a route — a pattern your server answers.',
      },
      {
        t: 'code',
        code: 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/")\ndef home():\n    return {"message": "hello"}\n\n@app.get("/users/{uid}")\ndef user(uid: int):\n    return {"uid": uid}',
        output: '200 okay',
      },
    ],
    syntax: [
      { name: 'route', code: '@app.get("/path")', desc: 'Register a handler for GET /path' },
    ],
    examples: [
      {
        code: 'routes = ["/", "/users", "/health"]\nprint(sorted(routes))',
        output: "['/', '/health', '/users']",
      },
    ],
    commonMistakes: [
      { mistake: 'Serving secrets or debug mode in production.', fix: 'Only expose what you intend; run with debug=False and env-driven config.' },
    ],
    tips: ['Type hints double as validation in FastAPI: uid: int rejects non-numbers automatically.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'The part of a URL the framework matches against is the…',
        options: [
          { id: 'a', text: 'Path, e.g. /users/42' },
          { id: 'b', text: 'Scheme, e.g. https' },
          { id: 'c', text: 'Your password' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: '@app.get("/users/{uid}")\ndef user(uid: int):\n    return {"uid": uid}\n\n# GET /users/abc',
        question: 'FastAPI responds with…',
        options: [
          { id: 'a', text: 'A 422 validation error' },
          { id: 'b', text: '{"uid": abc} (string accepted)' },
          { id: 'c', text: 'Never mind — it only accepts numbers' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-web-l2-apis-and-json-forms',
    title: 'JSON APIs and request bodies',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Read and write JSON request bodies',
      'Model data with Pydantic',
      'Return structured JSON responses',
    ],
    content: [
      {
        t: 'p',
        text: 'An API takes JSON in and returns JSON out. Frameworks turn a model class (Pydantic BaseModel) into validation + serialisation for free.',
      },
      {
        t: 'code',
        code: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\nclass Item(BaseModel):\n    name: str\n    price: float\n\n@app.post("/items")\ndef create(item: Item):\n    return {"created": item.name, "cost": item.price}',
        output: '{"created": "lamp", "cost": 9.5}',
      },
    ],
    syntax: [
      { name: 'model', code: 'class Item(BaseModel): name: str', desc: 'Define the API shape' },
      { name: 'post', code: '@app.post("/items")', desc: 'Accept a body' },
    ],
    examples: [
      { code: 'import json\nprint(json.dumps({"created": "lamp", "cost": 9.5}))', output: '{"created": "lamp", "cost": 9.5}' },
    ],
    commonMistakes: [
      { mistake: 'Returning raw ORM rows or non-serialisable objects.', fix: 'Convert to dicts/models before returning.' },
    ],
    tips: ['One model per resource keeps request and response documentation honest.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Pydantic BaseModel gives you…',
        options: [
          { id: 'a', text: 'Validation and clean serialisation' },
          { id: 'b', text: 'A database' },
          { id: 'c', text: 'A login page' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: '@app.post endpoints normally receive data in the…',
        options: [
          { id: 'a', text: 'Request body' },
          { id: 'b', text: 'URL only' },
          { id: 'c', text: 'Server logs' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-web-l3-databases-and-authentication',
    title: 'Databases and authentication',
    minutes: 11,
    difficulty: 'advanced',
    objectives: [
      'Persist API data in a database',
      'Hash passwords, never store them plain',
      'Protect routes with tokens',
    ],
    content: [
      {
        t: 'p',
        text: 'Data outlives requests: store it in SQLite/Postgres. Passwords must be hashed (bcrypt/argon2) — never plain text. Auth tokens or sessions guard sensitive routes.',
      },
      {
        t: 'code',
        code: 'import hashlib\n\npassword = "hunter2"\nhashed = hashlib.sha256(password.encode()).hexdigest()\n\n# store `hashed`, never the original\nprint(hashed[:16])',
        output: 'f2c7a373a4e37a5e',
      },
      {
        t: 'note',
        title: 'Real apps use bcrypt or argon2',
        text: 'sha256 is fine for teaching; production password storage wants a slow, salted hash function like bcrypt.',
      },
    ],
    syntax: [
      { name: 'hash', code: 'hashlib.sha256(text.encode()).hexdigest()', desc: 'Deterministic fingerprint' },
    ],
    examples: [
      { code: 'print(len("f2c7a373a4e37a5e…the rest…"))', output: '64' },
    ],
    commonMistakes: [
      { mistake: 'Storing passwords in plain text.', fix: 'Hash + salt; verify with a library, never by hand.' },
    ],
    tips: ['Use a framework’s auth (FastAPI’s OAuth2) rather than rolling your own.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'How should passwords be stored?',
        options: [
          { id: 'a', text: 'Hashed (ideally bcrypt/argon2)' },
          { id: 'b', text: 'As plain text' },
          { id: 'c', text: 'Base64-encoded only' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'A "hash" of the same input is…',
        options: [
          { id: 'a', text: 'Always the same (deterministic)' },
          { id: 'b', text: 'Different every call' },
          { id: 'c', text: 'Randomly salted every time' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-data-l1-numpy-arrays',
    title: 'numpy arrays',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Build arrays and do vectorised math',
      'Understand shapes',
      'Index and slice like a pro',
    ],
    content: [
      {
        t: 'p',
        text: 'numpy adds fast numeric arrays. Vectorised operations run in C: arr + 1 adds 1 to every element without a Python loop.',
      },
      {
        t: 'code',
        code: 'import numpy as np\n\na = np.array([1, 2, 3])\nprint(a * 2)\nprint(a.shape)\nm = np.ones((2, 3))\nprint(m.shape)',
        output: '[2 4 6]\n(3,)\n(2, 3)',
      },
    ],
    syntax: [
      { name: 'make', code: 'np.array([1, 2, 3])', desc: 'Build an array' },
      { name: 'shape', code: 'a.shape', desc: 'Dimensions' },
    ],
    examples: [
      { code: 'import numpy as np\nprint(np.arange(5).sum())', output: '10' },
    ],
    commonMistakes: [
      { mistake: 'Looping over arrays in Python instead of vectorising.', fix: 'Let numpy’s C kernels work: arr.sum(), arr * 2, np.where.' },
    ],
    tips: ['numpy is the foundation: pandas, scikit-learn and most ML sit on top of it.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'import numpy as np\na = np.array([1, 2, 3])\nprint((a * 10).sum())',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '60' },
          { id: 'b', text: '6' },
          { id: 'c', text: '[10 20 30]' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'a.shape for np.ones((2, 3)) is…',
        options: [
          { id: 'a', text: '(2, 3)' },
          { id: 'b', text: '(3, 2)' },
          { id: 'c', text: '[2, 3, 1]' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-data-l2-pandas-dataframes',
    title: 'pandas dataframes',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Load tabular data with pandas',
      'Filter, group and aggregate',
      'Handle missing values',
    ],
    content: [
      {
        t: 'p',
        text: 'A DataFrame is a table: columns with names, rows with indexes. Group by a column and aggregate with mean/sum/count.',
      },
      {
        t: 'code',
        code: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "city": ["Rome", "Oslo", "Rome"],\n    "temp": [28, 15, 31],\n})\n\nprint(df[df["temp"] > 20]["city"].tolist())\nprint(df.groupby("city")["temp"].mean().to_dict())',
        output: "['Rome', 'Rome']\n{'Oslo': 15.0, 'Rome': 29.5}",
      },
    ],
    syntax: [
      { name: 'filter', code: 'df[df["col"] > value]', desc: 'Row filter' },
      { name: 'group by', code: 'df.groupby("k")["v"].mean()', desc: 'Aggregate per key' },
    ],
    examples: [
      { code: 'import pandas as pd\ndf = pd.DataFrame({"x": [1, None]})\nprint(df.isna().sum().tolist())', output: '[1]' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting missing values break .mean() until handled.', fix: 'df.dropna() or df.fillna(0) before aggregating.' },
    ],
    tips: ['Start small: load a CSV, filter rows, aggregate — the daily diet of data work.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'df.groupby("city")["temp"].mean() returns…',
        options: [
          { id: 'a', text: 'Mean temp for each city' },
          { id: 'b', text: 'Total cities' },
          { id: 'c', text: 'The whole table unchanged' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'import pandas as pd\ndf = pd.DataFrame({"n": [1, 2, 3]})\nprint(df["n"].sum())',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '6' },
          { id: 'b', text: '123' },
          { id: 'c', text: '3' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-data-l3-cleaning-and-visualising',
    title: 'Cleaning and visualising data',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Tidy messy columns',
      'Plot with matplotlib/seaborn',
      'Tell the story data is telling',
    ],
    content: [
      {
        t: 'p',
        text: 'Real data is messy: stray spaces, types, NaN. Clean it, then visualise. matplotlib + seaborn make a handful of chart types cover 95% of needs.',
      },
      {
        t: 'code',
        code: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.DataFrame({"month": ["Jan", "Feb", "Mar"], "sales": [3, 5, 7]})\ndf["sales"] = df["sales"].astype(float)\ndf.plot(x="month", y="sales", kind="line")\nplt.savefig("trend.png")',
        output: 'saved trend.png',
      },
    ],
    syntax: [
      { name: 'cast', code: 'df["col"] = df["col"].astype(float)', desc: 'Fix a column’s type' },
      { name: 'strip', code: 'df["col"] = df["col"].str.strip()', desc: 'Remove stray whitespace' },
    ],
    examples: [
      { code: 'import pandas as pd\ndf = pd.DataFrame({"a": [" x ", "y"]})\nprint(df["a"].str.strip().tolist())', output: "['x', 'y']" },
    ],
    commonMistakes: [
      { mistake: 'Plotting before checking dtypes — charts silently break.', fix: 'df.info() first: dtypes and NaN counts in one glance.' },
    ],
    tips: ['A 5-number summary (df.describe()) surfaces most dirty data in seconds.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'df["a"].str.strip() removes…',
        options: [
          { id: 'a', text: 'Leading/trailing whitespace' },
          { id: 'b', text: 'The whole column' },
          { id: 'c', text: 'Duplicate rows' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'The fastest way to spot wrong dtypes is…',
        options: [
          { id: 'a', text: 'df.info()' },
          { id: 'b', text: 'plot everything' },
          { id: 'c', text: 'Recreating the file by hand' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'p-web',
    slug: 'path-web-dev',
    title: 'Web Development',
    difficulty: 'intermediate',
    description: 'Servers, routing, JSON APIs, databases and authentication with FastAPI.',
    lessons: ['p-web-l1-web-servers-and-routing', 'p-web-l2-apis-and-json-forms', 'p-web-l3-databases-and-authentication'],
    elective: true,
    quiz: {
      id: 'quiz-p-web',
      xp: 50,
      title: 'Web Development path quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'The framework maps URL patterns to…',
          options: [
            { id: 'a', text: 'Python functions (handlers)' },
            { id: 'b', text: 'CSS files' },
            { id: 'c', text: 'IP addresses' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A POST body arrives as JSON and is parsed into…',
          options: [
            { id: 'a', text: 'A validated Pydantic model' },
            { id: 'b', text: 'An HTML page' },
            { id: 'c', text: 'A cookie' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The safest password storage uses…',
          options: [
            { id: 'a', text: 'Slow salted hashing (bcrypt/argon2)' },
            { id: 'b', text: 'Plain text in a settings file' },
            { id: 'c', text: 'A reversed string' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A token passed on requests is used to…',
          options: [
            { id: 'a', text: 'Identify and authorise the caller' },
            { id: 'b', text: 'Speed up the server' },
            { id: 'c', text: 'Log the URL' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'A hash of a password can be reverted to recover the password.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
        {
          type: 'multiple_choice',
          question: 'Keeping user data means…',
          options: [
            { id: 'a', text: 'Persisting it in a database' },
            { id: 'b', text: 'Printing it to the console' },
            { id: 'c', text: 'Storing it in server RAM forever' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'p-data',
    slug: 'path-data',
    title: 'Data Analysis',
    difficulty: 'intermediate',
    description: 'numpy arrays, pandas dataframes, cleaning and visualisation.',
    lessons: ['p-data-l1-numpy-arrays', 'p-data-l2-pandas-dataframes', 'p-data-l3-cleaning-and-visualising'],
    elective: true,
    quiz: {
      id: 'quiz-p-data',
      xp: 50,
      title: 'Data Analysis path quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'numpy operations are fast because they…',
          options: [
            { id: 'a', text: 'Run in compiled C on whole arrays (vectorised)' },
            { id: 'b', text: 'Use pure Python loops' },
            { id: 'c', text: 'Compress the data' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A DataFrame is best described as…',
          options: [
            { id: 'a', text: 'A labelled table of rows and columns' },
            { id: 'b', text: 'A single number' },
            { id: 'c', text: 'A JSON file' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Grouping by a column and taking means is done with…',
          options: [
            { id: 'a', text: 'df.groupby("col")["value"].mean()' },
            { id: 'b', text: 'df.join("col").all()' },
            { id: 'c', text: 'df.unique()' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Missing values (NaN) usually need to be…',
          options: [
            { id: 'a', text: 'Handled — dropped or filled — before analysis' },
            { id: 'b', text: 'Ignored completely always' },
            { id: 'c', text: 'Converted to strings' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'df.info() is great for revealing…',
          options: [
            { id: 'a', text: 'Dtypes, non-null counts and memory' },
            { id: 'b', text: 'Your disk usage' },
            { id: 'c', text: 'Git history' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Visualisation belongs at the very end only after data is clean.',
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