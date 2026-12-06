// Data Analysis Academy — lessons.
//
// Each lesson reuses the standard curriculum lesson shape so the existing
// ContentBlocks / CodeBlock / ExerciseCard components render them unchanged.
// `stage` maps a lesson onto the data learning roadmap (see roadmap.js).
// NumPy/Pandas examples are written as concepts with the real API surface
// shown for reading; full execution happens in the bundled workspace data
// files, which explain the same steps with plain Python.

const exercises = (...items) => items

const dataLessons = [
  // ============================================================ Stage 2
  {
    id: 'dt-data-lists-dicts',
    stage: 2,
    number: 1,
    title: 'Lists & Dictionaries for Data',
    minutes: 9,
    objectives: [
      'Store ordered records in a list',
      'Store named fields in a dictionary',
      'Move between the two shapes',
    ],
    content: [
      { t: 'p', text: 'Most data work starts with two built-in structures: lists hold ordered values, and dictionaries hold named fields. A CSV table is usually read as a list of dictionaries.' },
      { t: 'code', code: 'scores = [78, 85, 92, 66]        # a list\nada = {"name": "Ada", "math": 92}  # a dictionary', output: '' },
      { t: 'p', text: 'Lists answer "what comes next" and support indexing, slicing and loops. Dictionaries answer "what is the value of this field" and make records readable.' },
      { t: 'list', items: ['Access a list item by position: scores[0]', 'Access a dict field by key: ada["name"]', 'Add a field to a dict: ada["science"] = 95', 'Loop over a list of dicts to process a table'] },
      { t: 'note', title: 'Rows and keys', text: 'Treat every row as one dictionary. When every row has the same keys, you effectively hold a table, and that is the shape Pandas also expects.' },
    ],
    syntax: [
      { name: 'List literal', code: 'numbers = [10, 20, 30]', desc: 'Ordered, mutable, indexable.' },
      { name: 'Dict literal', code: 'person = {"name": "Ada", "age": 36}', desc: 'Named fields, mutable, lookup by key.' },
    ],
    examples: [{ code: 'rows = [\n    {"name": "Ari", "score": 78},\n    {"name": "Bea", "score": 85},\n]\nfirst = rows[0]\nprint(first["name"])', output: 'Ari' }],
    commonMistakes: [
      { mistake: 'Indexing a dict by position', fix: 'Look up by key, never by number: row["field"], not row[0].' },
      { mistake: 'Mixing the two shapes', fix: 'Pick one: a list of dicts for tabular data, a dict of lists for grouped columns.' },
    ],
    exercises: exercises(
      {
        id: 'dt-data-lists-dicts-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which structure stores named fields like "name" and "math"?',
        options: [
          { id: 'a', text: 'A list' },
          { id: 'b', text: 'A dictionary' },
          { id: 'c', text: 'A tuple' },
          { id: 'd', text: 'A set' },
        ],
        answer: 'b', hint: 'Keys pair with values.', explanation: 'Dictionaries map keys to values, which is exactly how named fields work.', xp: 15,
      },
      {
        id: 'dt-data-lists-dicts-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'rows[2]["math"] would give you...',
        options: [
          { id: 'a', text: 'The math field of the third row in the list of dicts' },
          { id: 'b', text: 'The third character of the string rows' },
          { id: 'c', text: 'A count of math rows' },
          { id: 'd', text: 'An error, always' },
        ],
        answer: 'a', hint: 'Chain the index and the key.', explanation: 'rows[2] picks the third dict, then ["math"] reads its math field.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-data-tuples-sets',
    stage: 2,
    number: 2,
    title: 'Tuples & Sets for Data',
    minutes: 8,
    objectives: [
      'Use tuples for fixed, unchangeable values',
      'Use sets to remove duplicates',
      'Spot when each structure is the right choice',
    ],
    content: [
      { t: 'p', text: 'Two smaller structures solve two common annoyances. Tuples are immutable lists; sets are unordered collections with no duplicates. Analysts use tuples for records and sets for deduplication.' },
      { t: 'code', code: 'record = ("Ada", 92)      # tuple - cannot change\ntags = {"csv", "json"}   # set - no duplicates', output: '' },
      { t: 'list', items: ['A tuple cannot be modified after creation', 'A set drops repeated values automatically', 'set(list_of_names) gives the unique names', 'Membership checks are fast on sets'] },
      { t: 'note', title: 'Convert, do not copy', text: 'Turning a list into a set and back is the classic dedupe: set(names) then list(...) when you need order again. Sets do not promise order.', },
    ],
    syntax: [
      { name: 'Tuple', code: 'point = (10, 20)', desc: 'Fixed-size, unchangeable record.' },
      { name: 'Set', code: 'unique = set([1, 2, 2, 3])', desc: 'No duplicates; loses order.' },
    ],
    examples: [{ code: 'names = ["Ari", "Bea", "Ari"]\nunique = set(names)\nprint(list(unique))', output: '["Ari", "Bea"] — order is not guaranteed' }],
    commonMistakes: [
      { mistake: 'Expecting set order to match input order', fix: 'Sets are unordered by design; convert back to a list only when order no longer matters.' },
      { mistake: 'Trying to change a tuple', fix: 'Recreate the tuple instead: (a, b) + (c,) builds a new one.' },
    ],
    exercises: exercises(
      {
        id: 'dt-data-tuples-sets-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which property makes a tuple different from a list?',
        options: [
          { id: 'a', text: 'It can be sorted' },
          { id: 'b', text: 'It cannot be modified after creation' },
          { id: 'c', text: 'It stores key-value pairs' },
          { id: 'd', text: 'It removes duplicates' },
        ],
        answer: 'b', hint: 'Immutable means fixed in place.', explanation: 'Tuples are immutable. Once created their contents stay the same, which is useful for fixed records.', xp: 15,
      },
      {
        id: 'dt-data-tuples-sets-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'set([1, 2, 2, 3, 3, 3]) evaluates to which set?',
        options: [
          { id: 'a', text: '{1, 2, 3}' },
          { id: 'b', text: '{1, 2, 2, 3, 3, 3}' },
          { id: 'c', text: '{3}' },
          { id: 'd', text: 'An error' },
        ],
        answer: 'a', hint: 'Duplicates collapse into one value each.', explanation: 'Sets keep only unique values, so the six-item list becomes three unique values.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 3
  {
    id: 'dt-files-csv',
    stage: 3,
    number: 3,
    title: 'Files & CSV',
    minutes: 10,
    objectives: [
      'Read a text file line by line',
      'Parse a CSV table with the csv module',
      'Skip headers and handle missing cells',
    ],
    content: [
      { t: 'p', text: 'The csv module reads tabular text without manual splitting. The first line is usually a header naming each column; the rows after it are the data.' },
      { t: 'code', code: 'import csv\n\nwith open("data.csv", encoding="utf-8") as f:\n    reader = csv.DictReader(f)\n    for row in reader:\n        print(row["name"], row["score"])', output: 'Each row is printed as a dict with header keys.' },
      { t: 'list', items: ['csv.DictReader uses the header line as keys', 'csv.reader returns plain lists instead', 'Empty cells come back as empty strings', 'encoding="utf-8" avoids most text glitches'] },
      { t: 'note', title: 'Why DictReader', text: 'With DictReader your code stays readable and stable when columns are rearranged, because you always reference fields by name, not position.' },
    ],
    syntax: [
      { name: 'CSV reader', code: 'with open("data.csv", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))', desc: 'Each row becomes a dict.' },
      { name: 'CSV writer', code: 'with open("out.csv", "w", newline="") as f:\n    w = csv.DictWriter(f, fieldnames=keys)\n    w.writeheader(); w.writerows(rows)', desc: 'Write a table from dicts.' },
    ],
    examples: [{ code: 'rows = list(csv.DictReader(open("students.csv", encoding="utf-8")))\nprint(len(rows))\nprint(rows[0])', output: '12\n{"name": "Ada", "math": "92", ...} — note the string values' }],
    commonMistakes: [
      { mistake: 'Assuming cell values are numbers', fix: 'CSV gives strings. Convert with int(row["score"]) when needed.' },
      { mistake: 'Opening without encoding', fix: 'Always pass encoding="utf-8" so file reading is predictable.' },
    ],
    exercises: exercises(
      {
        id: 'dt-files-csv-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does csv.DictReader do with the first line of a CSV file?',
        options: [
          { id: 'a', text: 'Deletes it' },
          { id: 'b', text: 'Treats it as column headers (keys for each row)' },
          { id: 'c', text: 'Sorts the whole file by it' },
          { id: 'd', text: 'Ignores it completely' },
        ],
        answer: 'b', hint: 'The name says it: readers that produce dictionaries.', explanation: 'DictReader uses the header line to name each field, so every row becomes a dict keyed by the headers.', xp: 15,
      },
      {
        id: 'dt-files-csv-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A cell holds 92 but arrives in Python as "92". Why?',
        options: [
          { id: 'a', text: 'CSV files store text for every cell' },
          { id: 'b', text: 'The csv module rounds numbers' },
          { id: 'c', text: 'Encoding="utf-8" forces strings' },
          { id: 'd', text: 'The file is corrupted' },
        ],
        answer: 'a', hint: 'CSV is a text format.', explanation: 'CSV is text, so every value loads as a string. You convert explicitly with int(), float(), or a cleaning step.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-json',
    stage: 3,
    number: 4,
    title: 'Working with JSON',
    minutes: 9,
    objectives: [
      'Read JSON into Python structures',
      'Convert Python structures back to JSON',
      'Handle nested objects',
    ],
    content: [
      { t: 'p', text: 'JSON is the web standard for structured data. Python maps JSON objects to dictionaries and JSON arrays to lists, so parsing feels natural.' },
      { t: 'code', code: 'import json\n\ndata = json.loads(\'{"name": "Ada", "scores": [92, 88]}\')\nprint(data["name"])\nprint(data["scores"][1])\n\nout = json.dumps(data, indent=2)\nprint(out)', output: 'Ada\n88\n{\n  "name": "Ada",\n  "scores": [\n    92,\n    88\n  ]\n}' },
      { t: 'list', items: ['json.loads(text) parses a string', 'json.load(file) parses from a file object', 'json.dumps(data) converts back to text', 'json.dump(data, f) writes to a file'] },
      { t: 'note', title: 'Watch for nested data', text: 'JSON values can be objects or arrays inside other values. Access them with chained keys and indexes, and always check the structure with type() before assuming a shape.' },
    ],
    syntax: [
      { name: 'Parse text', code: 'obj = json.loads(raw_text)', desc: 'String to Python dict/list.' },
      { name: 'Load file', code: 'obj = json.load(open("data.json", encoding="utf-8"))', desc: 'File to Python dict/list.' },
    ],
    examples: [{ code: 'payload = json.loads(api_text)\nprint(payload["items"][0]["name"])', output: 'The first item name from a nested JSON payload' }],
    commonMistakes: [
      { mistake: 'Using loads on a file object', fix: 'json.load takes a file, json.loads takes a string. Mixed them up? Look at the name suffix s.' },
      { mistake: 'Ignoring JSONDecodeError', fix: 'Wrap parsing in try/except and print the offending text so the bad record is findable.' },
    ],
    exercises: exercises(
      {
        id: 'dt-json-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'json.loads converts a JSON object into...',
        options: [
          { id: 'a', text: 'A tuple' },
          { id: 'b', text: 'A dictionary' },
          { id: 'c', text: 'A string' },
          { id: 'd', text: 'A set' },
        ],
        answer: 'b', hint: 'JSON objects use curly braces like Python dicts.', explanation: 'json.loads maps JSON objects to Python dictionaries and JSON arrays to lists.', xp: 15,
      },
      {
        id: 'dt-json-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which call turns a Python dict into indented JSON text?',
        options: [
          { id: 'a', text: 'json.loads(data, indent=2)' },
          { id: 'b', text: 'json.dumps(data, indent=2)' },
          { id: 'c', text: 'str(data, indent=2)' },
          { id: 'd', text: 'repr(data)' },
        ],
        answer: 'b', hint: 'dumps dumps things out as a string.', explanation: 'json.dumps serializes a Python structure to a JSON string; indent makes it human-readable.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 4
  {
    id: 'dt-numpy-arrays',
    stage: 4,
    number: 5,
    title: 'NumPy: Arrays & Shapes',
    minutes: 10,
    objectives: [
      'Understand what an ndarray is',
      'Create arrays and read their shape',
      'Use vectorized math instead of loops',
    ],
    content: [
      { t: 'p', text: 'NumPy adds arrays: blocks of one uniform type with a shape and fast vectorized math. The concept to learn is that operations apply to every element at once.' },
      { t: 'code', code: 'import numpy as np\n\narr = np.array([10, 20, 30, 40])\nprint(arr.shape)   # (4,)\nprint(arr + 5)     # element-wise\nprint(arr.mean())  # 25.0', output: '(4,)\n[15 25 35 45]\n25.0' },
      { t: 'list', items: ['np.array(list) converts a list to an ndarray', 'shape is a tuple describing each dimension', 'Arithmetic on an array is element-wise', 'Vectorized code is faster and shorter than loops'] },
      { t: 'note', title: 'Vectorized thinking', text: 'Instead of "for each element do X", you say "apply X to the array" and NumPy does it for every element. The same idea appears in Pandas and most data tooling.' },
    ],
    syntax: [
      { name: 'Create', code: 'a = np.array([1, 2, 3])', desc: '1D array from a list.' },
      { name: 'Shape', code: 'a.shape', desc: 'Returns (3,).' },
      { name: 'Vectorized', code: 'a * 2', desc: 'Multiplies each element.' },
    ],
    examples: [{ code: 'temps = np.array([12, 15, 9, 20])\nprint(temps + 3)\nprint(temps.max() - temps.min())', output: '[15 18 12 23]\n11' }],
    commonMistakes: [
      { mistake: 'Iterating an array with loops when vectorized ops exist', fix: 'Prefer arr + 5, arr.mean(), arr > 10 — shorter and faster.' },
      { mistake: 'Forgetting shape on 2D arrays', fix: 'shape returns (rows, cols) for 2D; read it before indexing.' },
    ],
    exercises: exercises(
      {
        id: 'dt-numpy-arrays-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'np.array([10, 20, 30]).shape evaluates to...',
        options: [
          { id: 'a', text: '3' },
          { id: 'b', text: '(3,)' },
          { id: 'c', text: '[3]' },
          { id: 'd', text: '(1, 3)' },
        ],
        answer: 'b', hint: 'shape is always a tuple.', explanation: 'A 1D array of three elements has shape (3,) — a one-element tuple.', xp: 15,
      },
      {
        id: 'dt-numpy-arrays-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'np.array([1, 2, 3]) + np.array([10, 20, 30]) gives...',
        options: [
          { id: 'a', text: '[11, 22, 33]' },
          { id: 'b', text: '[1, 2, 3, 10, 20, 30]' },
          { id: 'c', text: 'An error' },
          { id: 'd', text: '66' },
        ],
        answer: 'a', hint: 'Element-wise addition, not concatenation.', explanation: 'Arrays of equal shape add element by element: 1+10, 2+20, 3+30.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-numpy-indexing',
    stage: 4,
    number: 6,
    title: 'NumPy: Indexing & Masks',
    minutes: 9,
    objectives: [
      'Select rows and columns with indexes',
      'Filter with boolean masks',
      'Combine conditions',
    ],
    content: [
      { t: 'p', text: 'Boolean masks are the heart of numerical filtering: a condition over an array produces an array of True/False, and using that mask selects only the True elements.' },
      { t: 'code', code: 'import numpy as np\n\nscores = np.array([78, 92, 66, 85])\nmask = scores >= 80\nprint(mask)\nprint(scores[mask])\nprint(scores[1:3])', output: '[False  True False  True]\n[92 85]\n[92 66]' },
      { t: 'list', items: ['scores[2] picks one element', 'scores[1:3] slices by position', 'scores >= 80 builds a boolean mask', 'scores[mask] keeps only the True positions'] },
      { t: 'note', title: 'Mask math', text: 'Masking is filtering as pure logic. The same pattern later becomes df[df["col"] > n] in Pandas, so mastering masks now pays off twice.' },
    ],
    syntax: [
      { name: 'Slice', code: 'a[1:4]', desc: 'Elements at positions 1, 2, 3.' },
      { name: 'Mask', code: 'a[a > 5]', desc: 'Only elements greater than 5.' },
    ],
    examples: [{ code: 'temps = np.array([12, 15, 9, 20, 14])\nprint(temps[temps > 13])', output: '[15 20 14]' }],
    commonMistakes: [
      { mistake: 'Using a Python list instead of a mask: temps[temps > 13] fails on lists', fix: 'Convert to an array first, or use the comprehension equivalent for plain lists.' },
      { mistake: 'Confusing mask (boolean select) with index (positional select)', fix: 'Masks filter by condition; integers and slices select by position.' },
    ],
    exercises: exercises(
      {
        id: 'dt-numpy-indexing-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Given a = np.array([3, 8, 2, 9]), what does a[a > 4] select?',
        options: [
          { id: 'a', text: '[3, 2]' },
          { id: 'b', text: '[8, 9]' },
          { id: 'c', text: '[2, 3]' },
          { id: 'd', text: '[4]' },
        ],
        answer: 'b', hint: 'Keep only elements greater than 4.', explanation: '8 and 9 satisfy the mask; 3 and 2 are excluded.', xp: 15,
      },
      {
        id: 'dt-numpy-indexing-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'a[1:4] on a = np.array([10, 20, 30, 40, 50]) returns...',
        options: [
          { id: 'a', text: '[20, 30, 40]' },
          { id: 'b', text: '[10, 20, 30]' },
          { id: 'c', text: '[20, 30, 40, 50]' },
          { id: 'd', text: '[40, 50]' },
        ],
        answer: 'a', hint: 'Slicing is start-inclusive, end-exclusive.', explanation: 'a[1:4] covers positions 1, 2 and 3: 20, 30, 40.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 5
  {
    id: 'dt-pandas-series',
    stage: 5,
    number: 7,
    title: 'Pandas: Series Basics',
    minutes: 9,
    objectives: [
      'Understand what a Series is',
      'Build a Series and read its values',
      'Describe a Series with one call',
    ],
    content: [
      { t: 'p', text: 'A Series is a labeled one-dimensional column: values plus an index that names each one. Many single-column operations you already know from lists just work, and describe() summarizes them.' },
      { t: 'code', code: 'import pandas as pd\n\ns = pd.Series([78, 85, 92, 66])\nprint(s.mean())\nprint(s.max())\nprint(s.describe())', output: '80.25\n92\ncount     4.0\nmean     80.25\nstd      11.35\n...' },
      { t: 'list', items: ['A Series pairs values with an index', 'Many NumPy-style ops work directly (mean, max, sum)', 'describe() gives count, mean, std, min, quartiles, max', 'Missing values show as NaN'] },
      { t: 'note', title: 'Index labels matter', text: 'The index is a feature, not a decoration: pandas aligns operations by label, which is what makes merges and joins possible later.' },
    ],
    syntax: [
      { name: 'Build', code: 's = pd.Series(values)', desc: 'Values with a default range index.' },
      { name: 'Describe', code: 's.describe()', desc: 'Summary statistics in one table.' },
    ],
    examples: [{ code: 's = pd.Series([10, 20, 30, 40])\nprint(s[s > 15])', output: '1    20\n2    30\n3    40' }],
    commonMistakes: [
      { mistake: 'Treating a Series like a plain list in every way', fix: 'Use labeled ops (s.idxmax(), s.between()) only after checking the method exists; for plain indexing, .iloc is positional.' },
      { mistake: 'Missing the NaN meaning', fix: 'NaN is the pandas flag for a missing value, not a number or an empty string.' },
    ],
    exercises: exercises(
      {
        id: 'dt-pandas-series-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What can describe() return for a numeric Series?',
        options: [
          { id: 'a', text: 'Only the mean' },
          { id: 'b', text: 'Count, mean, std, min, quartiles and max' },
          { id: 'c', text: 'The raw CSV text' },
          { id: 'd', text: 'A plot only' },
        ],
        answer: 'b', hint: 'It summarizes the whole column.', explanation: 'describe() is a one-call summary of central values, spread and extremes for numeric data.', xp: 15,
      },
      {
        id: 'dt-pandas-series-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What does NaN mean inside a Series?',
        options: [
          { id: 'a', text: 'Not A Number — a missing value' },
          { id: 'b', text: 'Zero' },
          { id: 'c', text: 'A very large number' },
          { id: 'd', text: 'The string "nan"' },
        ],
        answer: 'a', hint: 'It is the flag for absent data.', explanation: 'NaN signals a missing value and must be handled during cleaning before many analyses.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-pandas-dataframes',
    stage: 5,
    number: 8,
    title: 'Pandas: DataFrames',
    minutes: 12,
    objectives: [
      'Load a table into a DataFrame',
      'Inspect columns, shape and head',
      'Select columns and read cells',
    ],
    content: [
      { t: 'p', text: 'A DataFrame is a table: multiple named columns sharing one row index. Everything in this academy funnels toward reading real CSV into a DataFrame and inspecting it.' },
      { t: 'code', code: 'import pandas as pd\n\ndf = pd.read_csv("students.csv")\nprint(df.columns)\nprint(df.shape)\nprint(df.head(2))\nprint(df["math"])', output: 'Index(["name", "math", "reading", "science", "total"], dtype="object")\n(12, 5)\n  name  math ...\n0  Ada   92 ...\n1  Bob   74 ...' },
      { t: 'list', items: ['pd.read_csv(path) loads a table', 'df.shape is (rows, columns)', 'df.columns lists column names', 'df["col"] selects one column; df[["a", "b"]] selects several'] },
      { t: 'note', title: 'Column selection', text: 'df["math"] returns a Series; df[["math"]] returns a DataFrame. The double-bracket version matters when you need to keep the table shape.' },
    ],
    syntax: [
      { name: 'Load CSV', code: 'df = pd.read_csv("data.csv")', desc: 'CSV to DataFrame.' },
      { name: 'Peek', code: 'df.head(), df.info()', desc: 'First rows and column dtypes.' },
    ],
    examples: [{ code: 'df = pd.read_csv("students.csv")\nprint(df["math"].mean())\nprint(df["name"].tolist())', output: '78.92\n["Ada", "Bob", "Clara", ...]' }],
    commonMistakes: [
      { mistake: 'Mixing df["col"] with df.col for odd column names', fix: 'Bracket form works for every column name; the attribute form fails on spaces or reserved words.' },
      { mistake: 'Forgetting shape splits by rows then columns', fix: 'df.shape is always (row_count, column_count).' },
    ],
    exercises: exercises(
      {
        id: 'dt-pandas-dataframes-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'df.shape reports (12, 5). How many columns does the table have?',
        options: [
          { id: 'a', text: '12' },
          { id: 'b', text: '5' },
          { id: 'c', text: '17' },
          { id: 'd', text: '60' },
        ],
        answer: 'b', hint: 'Rows come first, columns second.', explanation: 'shape is (rows, columns), so 5 is the column count.', xp: 15,
      },
      {
        id: 'dt-pandas-dataframes-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'df[["math", "reading"]] returns...',
        options: [
          { id: 'a', text: 'One Series combining both' },
          { id: 'b', text: 'A DataFrame with those two columns' },
          { id: 'c', text: 'A single cell value' },
          { id: 'd', text: 'A pivot table' },
        ],
        answer: 'b', hint: 'A list of names keeps the table shape.', explanation: 'Passing a list of column names selects several columns, returning a DataFrame.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-pandas-filter-sort',
    stage: 5,
    number: 9,
    title: 'Pandas: Filter & Sort',
    minutes: 11,
    objectives: [
      'Filter rows by a condition',
      'Sort by one or more columns',
      'Chain filter and sort',
    ],
    content: [
      { t: 'p', text: 'Filtering keeps the rows that satisfy a condition; sorting reorders them. Both are read-only operations that return new frames.' },
      { t: 'code', code: 'import pandas as pd\n\ndf = pd.read_csv("students.csv")\npassed = df[df["math"] >= 80]\ntop = df.sort_values("total", ascending=False).head(3)\nprint(len(passed))\nprint(top["name"])', output: 'The math-passing count, then the three highest totals' },
      { t: 'list', items: ['df[df["math"] >= 80] keeps qualifying rows', 'sort_values("col") sorts ascending', 'ascending=False reverses to show the top', 'Chain with .head(n) after sorting'] },
      { t: 'note', title: 'Read-only', text: 'Filtering and sorting do not modify your data. If you want the result kept, assign it: filtered = df[...] — the original frame still exists.' },
    ],
    syntax: [
      { name: 'Filter', code: 'df[df["score"] > 70]', desc: 'Conditional row selection.' },
      { name: 'Sort', code: 'df.sort_values("total", ascending=False)', desc: 'Descending by a column.' },
    ],
    examples: [{ code: 'high = df[df["math"] > 85]\nprint(high.sort_values("reading", ascending=False).head(1))', output: 'The highest-reading row among strong math students' }],
    commonMistakes: [
      { mistake: 'Writing df["col"] > 70 as a selector alone', fix: 'The condition must sit inside df[...]: df[df["col"] > 70].' },
      { mistake: 'Sorting in place by accident or forgetting to assign', fix: 'sort_values returns a new frame; assign it or pass inplace=True deliberately.' },
    ],
    exercises: exercises(
      {
        id: 'dt-pandas-filter-sort-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'df[df["math"] >= 80] gives...',
        options: [
          { id: 'a', text: 'All rows where the math score is at least 80' },
          { id: 'b', text: 'One cell with the value 80' },
          { id: 'c', text: 'Exactly 80 random rows' },
          { id: 'd', text: 'A column named math' },
        ],
        answer: 'a', hint: 'The mask selects rows by condition.', explanation: 'The boolean condition inside df[...] keeps exactly the rows that satisfy it.', xp: 15,
      },
      {
        id: 'dt-pandas-filter-sort-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'To list the three lowest totals you would use...',
        options: [
          { id: 'a', text: 'df.sort_values("total").head(3)' },
          { id: 'b', text: 'df["total"].lowest(3)' },
          { id: 'c', text: 'df.sort_values("total", ascending=False).head(3)' },
          { id: 'd', text: 'df.min(axis=1)' },
        ],
        answer: 'a', hint: 'Ascending puts small values first.', explanation: 'Default ascending sort places the smallest totals first, so head(3) grabs the three lowest.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-pandas-group-aggregate',
    stage: 5,
    number: 10,
    title: 'Pandas: Group & Merge',
    minutes: 12,
    objectives: [
      'Group rows with groupby',
      'Aggregate each group with mean/count',
      'Combine two tables with merge',
    ],
    content: [
      { t: 'p', text: 'groupby splits rows into groups by a column, aggregates each group, and gives you one row per group. merge joins two tables on a shared key — the analyst version of a join.' },
      { t: 'code', code: 'import pandas as pd\n\nsales = pd.read_csv("sales.csv")\nby_product = sales.groupby("product")["units"].sum()\nprint(by_product)\n\nmerged = pd.merge(sales, products, on="product_id")\nprint(merged.head(2))', output: 'Per-product totals, then rows enriched with the joined table' },
      { t: 'list', items: ['df.groupby("col")["target"].sum() sums per group', 'Other aggregates: .mean(), .count(), .min(), .max()', 'pd.merge(one, two, on="key") joins on a shared column', 'value_counts() tallies categories quickly'] },
      { t: 'note', title: 'Why group first', text: 'Thinking "split, apply, combine" makes groupby manageable: split rows by key, apply the aggregate, combine the per-group answers into one table.' },
    ],
    syntax: [
      { name: 'Group sum', code: 'df.groupby("cat")["val"].sum()', desc: 'Total per category.' },
      { name: 'Merge', code: 'pd.merge(a, b, on="id")', desc: 'Join rows with a shared key.' },
    ],
    examples: [{ code: 'print(df.groupby("city")["rain_mm"].mean())', output: 'Average rainfall per city' }],
    commonMistakes: [
      { mistake: 'Forgetting the target column in groupby aggregate', fix: 'Use df.groupby("cat")["val"].mean(), not df.groupby("cat").mean() when you want one measured column.' },
      { mistake: 'Merging without a shared key name', fix: 'on="key" needs the same column in both tables, or use left_on and right_on for differing names.' },
    ],
    exercises: exercises(
      {
        id: 'dt-pandas-group-aggregate-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'df.groupby("product")["units"].sum() returns...',
        options: [
          { id: 'a', text: 'One total for the whole table' },
          { id: 'b', text: 'The units total for each product' },
          { id: 'c', text: 'A list of all unit values' },
          { id: 'd', text: 'The number of products' },
        ],
        answer: 'b', hint: 'One row per group, aggregated.', explanation: 'Rows are split by product and units summed within each group, so each product gets one total.', xp: 15,
      },
      {
        id: 'dt-pandas-group-aggregate-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'pd.merge(sales, products, on="product_id") needs...',
        options: [
          { id: 'a', text: 'Both tables to have identical columns' },
          { id: 'b', text: 'A product_id column in both tables' },
          { id: 'c', text: 'Both tables to be sorted identically' },
          { id: 'd', text: 'Equal numbers of rows' },
        ],
        answer: 'b', hint: 'The join key must exist on both sides.', explanation: 'merge matches rows where product_id is equal in the two tables, enriching the left table with the right.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 6
  {
    id: 'dt-cleaning-missing',
    stage: 6,
    number: 11,
    title: 'Cleaning: Missing Values',
    minutes: 10,
    objectives: [
      'Find missing values',
      'Decide between dropping and filling',
      'Apply the right cleaning method',
    ],
    content: [
      { t: 'p', text: 'Real tables arrive with holes. The first step is knowing where they are: isnull().sum() counts them per column. Then you choose: drop the rows or fill them with a value.' },
      { t: 'code', code: 'import pandas as pd\n\nprint(df.isnull().sum())        # per-column missing counts\nclean = df.dropna()              # drop rows with any NaN\nfilled = df["score"].fillna(0)   # or replace with a value', output: 'name      0\nscore     2\ndtype: int64' },
      { t: 'list', items: ['df.isnull() returns a boolean frame; sum() counts the True values', 'dropna() removes rows that contain NaN', 'fillna(value) replaces NaN with a chosen number', 'column.mean() is a common fill for numeric columns'] },
      { t: 'note', title: 'Dropping is a decision', text: 'Dropping rows loses information. Fill with the mean or median when a missing cell is noise; drop only when the row is unusable or the hole is informative.' },
    ],
    syntax: [
      { name: 'Count NaN', code: 'df.isnull().sum()', desc: 'Per-column missing counts.' },
      { name: 'Fill', code: 'df["score"].fillna(df["score"].median())', desc: 'Replace NaN with the median.' },
    ],
    examples: [{ code: 'print(df["score"].mean())\ndf["score"] = df["score"].fillna(df["score"].mean())', output: 'The mean before filling, then the column with holes replaced' }],
    commonMistakes: [
      { mistake: 'Checking for missing with df == 0 or empty strings', fix: 'NaN is not 0 and not "": use isnull()/isna().' },
      { mistake: 'Filling every column so conflicts between rows of data', fix: 'Fill column-wise with a value that makes sense for that column (mean, median, 0, or a category label).' },
    ],
    exercises: exercises(
      {
        id: 'dt-cleaning-missing-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'df.isnull().sum() reports...',
        options: [
          { id: 'a', text: 'The total of every cell' },
          { id: 'b', text: 'The number of missing values per column' },
          { id: 'c', text: 'Rows with zero values' },
          { id: 'd', text: 'The data shape' },
        ],
        answer: 'b', hint: 'sum() adds the True flags from isnull().', explanation: 'isnull() is True exactly where a cell is missing, and sum() counts those True flags per column.', xp: 15,
      },
      {
        id: 'dt-cleaning-missing-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'When is filling with the column mean a sensible choice?',
        options: [
          { id: 'a', text: 'When every value in the column is missing' },
          { id: 'b', text: 'When a few numeric cells are missing and the mean is a reasonable guess' },
          { id: 'c', text: 'Always, for every table' },
          { id: 'd', text: 'Never — filling is always wrong' },
        ],
        answer: 'b', hint: 'Filling is a judgment call for small gaps.', explanation: 'For a mostly-complete numeric column, the mean is a common, defensible stand-in for a few missing cells.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-cleaning-duplicates-types',
    stage: 6,
    number: 12,
    title: 'Cleaning: Duplicates & Types',
    minutes: 10,
    objectives: [
      'Detect and remove duplicate rows',
      'Convert columns to the right type',
      'Treat outliers as a question, not an answer',
    ],
    content: [
      { t: 'p', text: 'Duplicate rows inflate counts. Wrong types break math. Outliers distort summaries. Cleaning means finding each and deciding deliberately.' },
      { t: 'code', code: 'import pandas as pd\n\nprint(df.duplicated().sum())\nclean = df.drop_duplicates()\ndf["score"] = df["score"].astype(int)\nprint(df.dtypes)', output: 'A duplicate count, the deduplicated frame, and the column types' },
      { t: 'list', items: ['df.duplicated() flags rows that repeat earlier ones', 'drop_duplicates() keeps only the first of each', 'astype(int) converts a numeric-text column', 'The constructed dtypes column shows every type at once'] },
      { t: 'note', title: 'Outliers are signals', text: 'A 1000-point score is not automatically garbage. Investigate it: is it a typo, a real extreme, or a measurement error? Cleaning should never silently delete surprises.' },
    ],
    syntax: [
      { name: 'Dedupe', code: 'df.drop_duplicates()', desc: 'Remove repeated rows.' },
      { name: 'Convert', code: 'df["col"] = df["col"].astype(float)', desc: 'Cast the column type.' },
    ],
    examples: [{ code: 'print(df["age"].unique())\ndf["age"] = df["age"].astype(int)', output: 'The unique values, then the column converted to integers' }],
    commonMistakes: [
      { mistake: 'dropping duplicates without checking which rows were dropped', fix: 'Compare row counts before and after, and sample the dropped rows to confirm they are true repeats.' },
      { mistake: 'Deleting outliers automatically', fix: 'Investigate first; document the reason for every extreme-value decision.' },
    ],
    exercises: exercises(
      {
        id: 'dt-cleaning-duplicates-types-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'df.duplicated() flags...',
        options: [
          { id: 'a', text: 'Rows free of missing values' },
          { id: 'b', text: 'Rows that repeat a previous row' },
          { id: 'c', text: 'Columns with the same name' },
          { id: 'd', text: 'The first row of every group' },
        ],
        answer: 'b', hint: 'Duplicates copy an earlier row.', explanation: 'duplicated() is True when the row matches an earlier row, so drop_duplicates() removes exact repeats.', xp: 15,
      },
      {
        id: 'dt-cleaning-duplicates-types-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'An age column came from CSV as text. Before computing a mean you should...',
        options: [
          { id: 'a', text: 'Convert it with astype(int)' },
          { id: 'b', text: 'Sort it alphabetically' },
          { id: 'c', text: 'Delete it' },
          { id: 'd', text: 'Leave it as text' },
        ],
        answer: 'a', hint: 'Math needs numbers.', explanation: 'Numeric work requires numeric types; astype(int) converts the text values once the data is clean enough.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 7
  {
    id: 'dt-exploration-describe',
    stage: 7,
    number: 13,
    title: 'Exploration: describe()',
    minutes: 9,
    objectives: [
      'Run a full summary in one call',
      'Read count vs missing',
      'Compare columns at a glance',
    ],
    content: [
      { t: 'p', text: 'Exploration starts with a snapshot. describe() summarizes numeric columns, and the count line immediately reveals missing data by being smaller than the row count.' },
      { t: 'code', code: 'import pandas as pd\n\ndf = pd.read_csv("students.csv")\nprint(df.describe())\nprint(df["math"].nunique())\nprint(df["name"].unique())', output: 'Stats per numeric column, unique-value counts, and the distinct names' },
      { t: 'list', items: ['describe() shows count, mean, std, min, quartiles, max', 'count less than the row total means missing values', 'nunique() counts distinct values in a column', 'unique() lists them'] },
      { t: 'note', title: 'The count is a trap', text: 'If df.describe() shows a count of 3 for a column with 12 rows, the analysis will be silently based on 3 values until you clean it. Read the count line first.' },
    ],
    syntax: [
      { name: 'Summary', code: 'df.describe()', desc: 'Statistics for all numeric columns.' },
      { name: 'Detail', code: 'df["col"].value_counts()', desc: 'Category tallies.' },
    ],
    examples: [{ code: 'summary = df.describe()\nprint(summary.loc["mean"])', output: 'The mean row of the summary table' }],
    commonMistakes: [
      { mistake: 'Skipping the count row', fix: 'Compare the count to the total rows the moment you see describe().' },
      { mistake: 'Calling describe() on text-only frames', fix: 'describe(include="O") or value_counts() fits categorical data better.' },
    ],
    exercises: exercises(
      {
        id: 'dt-exploration-describe-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'describe() shows count less than the total rows. What does that mean?',
        options: [
          { id: 'a', text: 'Missing values in that column' },
          { id: 'b', text: 'The column is sorted' },
          { id: 'c', text: 'The column is text' },
          { id: 'd', text: 'An error in the file' },
        ],
        answer: 'a', hint: 'The count is how many non-missing values exist.', explanation: 'NaN values are skipped by describe, so a short count is a direct sign of missing data.', xp: 15,
      },
      {
        id: 'dt-exploration-describe-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'df["department"].nunique() answers...',
        options: [
          { id: 'a', text: 'How many employees exist' },
          { id: 'b', text: 'How many distinct departments exist' },
          { id: 'c', text: 'Which department has the most people' },
          { id: 'd', text: 'The average department size' },
        ],
        answer: 'b', hint: 'nunique counts unique values.', explanation: 'nunique() returns the number of distinct values in the column — the department count, not the row count.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-exploration-distributions',
    stage: 7,
    number: 14,
    title: 'Exploration: Distributions',
    minutes: 10,
    objectives: [
      'Summarize a column with describe math',
      'Read skew from the mean vs median',
      'Explain why the median survives outliers',
    ],
    content: [
      { t: 'p', text: 'A distribution is simply "how the values are spread". Mean, median, min and max together describe where values sit, and a big gap between the mean and median signals an outlier pulling the mean.' },
      { t: 'code', code: 'import pandas as pd\n\ns = df["amount"]\nprint(s.mean(), s.median(), s.max())\nhis = s.value_counts(bins=5).sort_index()\nprint(his)', output: 'The central values, then five bins of counts' },
      { t: 'list', items: ['The mean is pulled by extremes; the median is not', 'mean much greater than median suggests high right-tail values', 'bins summarize a distribution into ranges', 'min and max show the full span'] },
      { t: 'note', title: 'The salary trap', text: 'One huge salary inflates the mean while the median stays calm. That is why salary reports quote the median: it describes the typical person, not the average of extremes.' },
    ],
    syntax: [
      { name: 'Centers', code: 's.mean(), s.median()', desc: 'Compare the two centers.' },
      { name: 'Bins', code: 's.value_counts(bins=5)', desc: 'Distribution in five ranges.' },
    ],
    examples: [{ code: 'print("mean:", df["amount"].mean())\nprint("median:", df["amount"].median())', output: 'A far larger mean than median reveals right-tail extremes' }],
    commonMistakes: [
      { mistake: 'Quoting the mean for skewed data', fix: 'Report median plus a spread (quartiles or std) for skewed distributions.' },
      { mistake: 'Forgetting to look at min/max too', fix: 'The centers tell part of the story; extremes and range matter.' },
    ],
    exercises: exercises(
      {
        id: 'dt-exploration-distributions-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which measure is least affected by one extreme value?',
        options: [
          { id: 'a', text: 'The mean' },
          { id: 'b', text: 'The median' },
          { id: 'c', text: 'The sum' },
          { id: 'd', text: 'The range' },
        ],
        answer: 'b', hint: 'It depends only on the middle value.', explanation: 'The median ignores how large the extremes are, so a single outlier does not move it.', xp: 15,
      },
      {
        id: 'dt-exploration-distributions-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Mean 4.1, median 2.0, max 25. This pattern suggests...',
        options: [
          { id: 'a', text: 'Values tightly clustered around 4.1' },
          { id: 'b', text: 'A high-side outlier pulling the mean up' },
          { id: 'c', text: 'No outliers at all' },
          { id: 'd', text: 'A perfectly normal distribution' },
        ],
        answer: 'b', hint: 'The median stays at 2 while the mean climbs above.', explanation: 'A mean well above the median with a max far out indicates right-tail values pulling the mean up.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 8
  {
    id: 'dt-viz-chart-types',
    stage: 8,
    number: 15,
    title: 'Visualization: Choosing a Chart',
    minutes: 11,
    objectives: [
      'Match chart types to questions',
      'Explain line, bar, scatter and histogram',
      'Pick the right chart for the data',
    ],
    content: [
      { t: 'p', text: 'The chart must answer the question. Trends over time need a line; category totals need bars; the relation between two numbers needs a scatter; the shape of one column needs a histogram.' },
      { t: 'code', code: 'import matplotlib.pyplot as plt\n\nplt.plot(months, revenue)      # trend over time\nplt.bar(categories, totals)    # category totals\nplt.scatter(study, score)      # two numeric columns\nplt.hist(scores, bins=6)       # distribution of one column', output: 'Four figures, each fitting its question.' },
      { t: 'list', items: ['line: ordered values over time', 'bar: compare categories', 'scatter: relationship between two numeric columns', 'histogram: distribution of a single column', 'pie: share of a whole (use sparingly)'] },
      { t: 'note', title: 'One chart, one question', text: 'A scatter is wrong for a time trend and a histogram cannot compare categories cleanly. Name your question first, then pick the chart that answers it.' },
    ],
    syntax: [
      { name: 'Histogram', code: 'plt.hist(range_of_numbers, bins=n)', desc: 'Distribution of one numeric column.' },
      { name: 'Scatter', code: 'plt.scatter(x, y)', desc: 'Relationship of two numeric columns.' },
    ],
    examples: [{ code: 'plt.scatter(df["study_hours"], df["score"])\nplt.show()', output: 'A scatter showing how hours and scores move together' }],
    commonMistakes: [
      { mistake: 'Using a line chart for unordered categories', fix: 'Lines imply continuity; use bars for categories.' },
      { mistake: 'Using a pie with too many slices', fix: 'A bar chart reads better once a pie exceeds a handful of categories.' },
    ],
    exercises: exercises(
      {
        id: 'dt-viz-chart-types-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'You want to show profit across twelve months. Best chart?',
        options: [
          { id: 'a', text: 'Histogram' },
          { id: 'b', text: 'Line chart' },
          { id: 'c', text: 'Scatter plot' },
          { id: 'd', text: 'Pie chart' },
        ],
        answer: 'b', hint: 'Time is best understood as a sequence.', explanation: 'Line charts show ordered change over time, which is exactly the monthly-profit question.', xp: 15,
      },
      {
        id: 'dt-viz-chart-types-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'To study whether study hours and exam scores are related, you plot...',
        options: [
          { id: 'a', text: 'Two bar charts' },
          { id: 'b', text: 'A scatter plot of hours against scores' },
          { id: 'c', text: 'A histogram of category names' },
          { id: 'd', text: 'A pie of the score total' },
        ],
        answer: 'b', hint: 'Two numeric variables call for points.', explanation: 'Scatter plots reveal how two numeric columns move together — the classic relationship chart.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-viz-axes-labels',
    stage: 8,
    number: 16,
    title: 'Visualization: Labels & Axes',
    minutes: 9,
    objectives: [
      'Add title, axis labels and legend',
      'Understand why labels are non-negotiable',
      'Clean a small chart with pyplot calls',
    ],
    content: [
      { t: 'p', text: 'A chart without labels lies. Titles, axis labels and legends tell the reader what was measured, in which units, and what each series is.' },
      { t: 'code', code: 'import matplotlib.pyplot as plt\n\nplt.plot(months, revenue, label="revenue")\nplt.title("Monthly revenue")\nplt.xlabel("Month")\nplt.ylabel("Revenue ($)")\nplt.legend()\nplt.grid(True)\nplt.show()', output: 'A titled, labeled, legended and gridded figure.' },
      { t: 'list', items: ['plt.title("...") names the whole figure', 'plt.xlabel/ylabel describe each axis with units', 'plt.legend() ties colors to series names', 'plt.grid(True) helps read values precisely'] },
      { t: 'note', title: 'Units save arguments', text: '"Revenue ($)" beats "Revenue" because it tells the reader the scale. A number without units is just noise — the first thing a reviewer asks about.' },
    ],
    syntax: [
      { name: 'Labels', code: 'plt.title(...); plt.xlabel(...); plt.ylabel(...)', desc: 'Three calls make a chart readable.' },
      { name: 'Legend', code: 'plt.legend()', desc: 'Label each plotted series.' },
    ],
    examples: [{ code: 'plt.plot(x, y, label="scores")\nplt.legend()\nplt.tight_layout()\nplt.show()', output: 'The figure with the series labeled and layout adjusted' }],
    commonMistakes: [
      { mistake: 'Skipping axis labels', fix: 'Every chart gets axis labels with units before it leaves the notebook — no exceptions.' },
      { mistake: 'Forgetting the legend when plotting two series', fix: 'Pass label= at plot time and call plt.legend() once.' },
    ],
    exercises: exercises(
      {
        id: 'dt-viz-axes-labels-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which call names the whole figure?',
        options: [
          { id: 'a', text: 'plt.ylabel' },
          { id: 'b', text: 'plt.title' },
          { id: 'c', text: 'plt.legend' },
          { id: 'd', text: 'plt.grid' },
        ],
        answer: 'b', hint: 'It gives the chart its headline.', explanation: 'plt.title() sets the figure title, the first thing a reader looks at.', xp: 15,
      },
      {
        id: 'dt-viz-axes-labels-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A legend matters most when...',
        options: [
          { id: 'a', text: 'The chart has more than one series' },
          { id: 'b', text: 'The chart uses one color' },
          { id: 'c', text: 'The chart has no title' },
          { id: 'd', text: 'The data is sorted' },
        ],
        answer: 'a', hint: 'Duplicate colors need a key.', explanation: 'With several series, the legend is the only way to tell which color is which.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-viz-reading-honestly',
    stage: 8,
    number: 17,
    title: 'Visualization: Reading Charts Honestly',
    minutes: 10,
    objectives: [
      'Spot truncated-axis tricks',
      'Compare scales fairly',
      'Read what the axes actually say',
    ],
    content: [
      { t: 'p', text: 'The same data can look dramatic or flat depending on the axes. Starting a bar chart at 900 instead of 0 makes small differences look huge. Reading honestly means checking the axis range before believing the visual.' },
      { t: 'code', code: '# Two views of the same numbers:\n# A: bar chart starting the y-axis at 900\n# B: bar chart starting the y-axis at 0\n# Both use value counts of 950 vs 1000.', output: '' },
      { t: 'list', items: ['Check whether the y-axis starts at zero', 'Compare the plotted ranges, not just bar heights', 'Look at axis labels for units', 'Be suspicious when scales differ between side-by-side charts'] },
      { t: 'note', title: 'Distortion beats data?', text: 'A 5% difference plotted from 900 to 1000 looks like a gaping hole. From 0 to 1000 it almost disappears. The numbers are identical — only the honesty changed.' },
    ],
    syntax: [
      { name: 'Set limits', code: 'plt.ylim(0, 1000)', desc: 'Force the honest full range.' },
      { name: 'Read ranges', code: 'ax.set_ylim(...)', desc: 'Inspect what is being shown.' },
    ],
    examples: [{ code: 'plt.bar(labels, values)\nplt.ylim(0, max(values) * 1.1)\nplt.show()', output: 'A bar chart with its axis starting at the true zero' }],
    commonMistakes: [
      { mistake: 'Auto-embedding a nonzero-origin axis and calling it a feature', fix: 'For bar charts, start the axis at zero or clearly annotate the truncated range.' },
      { mistake: 'Comparing two charts with different y-axis scales', fix: 'Use matching limits whenever charts are meant to be compared.' },
    ],
    exercises: exercises(
      {
        id: 'dt-viz-reading-honestly-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'A bar chart whose y-axis starts at 900...',
        options: [
          { id: 'a', text: 'Always shows the full picture' },
          { id: 'b', text: 'Exaggerates differences between bars' },
          { id: 'c', text: 'Is illegal' },
          { id: 'd', text: 'Changes the underlying numbers' },
        ],
        answer: 'b', hint: 'Small gaps become huge visually.', explanation: 'Truncating the axis near the top of the values makes small differences look large. Read the axis range first.', xp: 15,
      },
      {
        id: 'dt-viz-reading-honestly-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Before comparing two charts side by side you should...',
        options: [
          { id: 'a', text: 'Check they use the same axis scale' },
          { id: 'b', text: 'Assume they are comparable' },
          { id: 'c', text: 'Average their heights first' },
          { id: 'd', text: 'Only compare their titles' },
        ],
        answer: 'a', hint: 'Different scales make equal values look unequal.', explanation: 'Matching scales make the comparison fair; mismatched scales silently distort the story.', xp: 20,
      },
    ),
  },

  // ============================================================ Stage 9
  {
    id: 'dt-stats-central-tendency',
    stage: 9,
    number: 18,
    title: 'Statistics: Mean, Median, Mode',
    minutes: 10,
    objectives: [
      'Compute and interpret central tendency',
      'Choose the right center for the data',
      'Explain ties and outliers',
    ],
    content: [
      { t: 'p', text: 'Mean, median and mode answer "what is typical?" in three different ways. The mean balances the total; the median is the middle value; the mode is the most frequent one.' },
      { t: 'code', code: 'values = [10, 12, 12, 14, 100]\n\nmean = sum(values) / len(values)     # one huge value pulls this up\nmedian = sorted(values)[len(values)//2]  # robust middle\nfrom statistics import mode\nprint(mean, median, mode(values))', output: '29.6  12  12' },
      { t: 'list', items: ['mean = sum divided by count', 'median = middle of the sorted values', 'mode = most frequent value (may tie)', 'outliers inflate the mean, barely touch the median'] },
      { t: 'note', title: 'Which center?', text: 'For house prices and salaries, use the median. For most physics-style measurements, the mean. For categorical data, the mode (or a frequency table). The data decides.' },
    ],
    syntax: [
      { name: 'Mean', code: 'avg = sum(vals) / len(vals)', desc: 'The arithmetic average.' },
      { name: 'Median', code: 'sorted(vals)[len(vals)//2]', desc: 'The middle value.' },
    ],
    examples: [{ code: 'avg = sum(vals) / len(vals)\nprint(round(avg, 2))', output: 'A mean, rounded for display' }],
    commonMistakes: [
      { mistake: 'Doing the mean over strings or blanks', fix: 'Convert to numbers first and drop empty cells.' },
      { mistake: 'Reporting only the mean on skewed data', fix: 'Add the median; the gap between them is a finding in itself.' },
    ],
    exercises: exercises(
      {
        id: 'dt-stats-central-tendency-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which measure feels the effect of a single huge value the most?',
        options: [
          { id: 'a', text: 'The median' },
          { id: 'b', text: 'The mean' },
          { id: 'c', text: 'The mode' },
          { id: 'd', text: 'None of them' },
        ],
        answer: 'b', hint: 'The mean uses every value in its total.', explanation: 'The mean divides the sum by the count, so any extreme value changes it; the median stays put.', xp: 15,
      },
      {
        id: 'dt-stats-central-tendency-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'values = [5, 5, 8, 10]. Which statement is true?',
        options: [
          { id: 'a', text: 'Mean and mode are both 7' },
          { id: 'b', text: 'The mode is 5 and the mean is 7' },
          { id: 'c', text: 'The median is 10' },
          { id: 'd', text: 'The mean is 8' },
        ],
        answer: 'b', hint: '5 appears twice; divide 28 by 4.', explanation: '5 is the mode (most frequent), and the mean is 28 / 4 = 7.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-stats-spread',
    stage: 9,
    number: 19,
    title: 'Statistics: Range & Deviation',
    minutes: 10,
    objectives: [
      'Measure spread with range and std dev',
      'Interpret what bigger spread means',
      'Spot when variance is zero',
    ],
    content: [
      { t: 'p', text: 'Center alone lies. Two teams can both average 50 while one is consistent and the other wildly varies. Range and standard deviation measure that spread.' },
      { t: 'code', code: 'import statistics\n\na = [48, 49, 50, 51, 52]\nb = [10, 40, 50, 60, 90]\n\nprint(statistics.mean(a), statistics.mean(b))\nprint(statistics.pstdev(a), statistics.pstdev(b))', output: '50.0 50.0\n1.41 26.8' },
      { t: 'list', items: ['range = max minus min', 'variance = average of squared deviations from the mean', 'std dev = square root of the variance, in data units', 'std dev 0 means every value is identical'] },
      { t: 'note', title: 'Why squared?', text: 'Squaring deviations removes negative signs and punishes far values. Taking the square root afterwards brings the number back to the original units, so a standard deviation is interpretable.' },
    ],
    syntax: [
      { name: 'Range', code: 'spread = max(vals) - min(vals)', desc: 'Ends of the span.' },
      { name: 'Std dev', code: 'import statistics; statistics.pstdev(vals)', desc: 'Spread around the mean.' },
    ],
    examples: [{ code: 'print(statistics.stdev(measured))', output: 'Sample standard deviation of a measured column' }],
    commonMistakes: [
      { mistake: 'Comparing std dev across different units', fix: 'A std dev in dollars cannot be compared to one in degrees; standardize when needed.' },
      { mistake: 'Reading variance as "units"', fix: 'Variance is in squared units; std dev is the interpretable version.' },
    ],
    exercises: exercises(
      {
        id: 'dt-stats-spread-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'range([10, 20, 30]) equals...',
        options: [
          { id: 'a', text: '10' },
          { id: 'b', text: '20' },
          { id: 'c', text: '60' },
          { id: 'd', text: '30' },
        ],
        answer: 'b', hint: 'Max minus min.', explanation: 'Range is 30 - 10 = 20: the width of the data, from the smallest to the largest value.', xp: 15,
      },
      {
        id: 'dt-stats-spread-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A standard deviation of 0 for a column means...',
        options: [
          { id: 'a', text: 'The data is perfectly spread out' },
          { id: 'b', text: 'Every value is the same number' },
          { id: 'c', text: 'The mean is also 0' },
          { id: 'd', text: 'There are no values' },
        ],
        answer: 'b', hint: 'Zero deviation means no deviation at all.', explanation: 'If nothing differs from the mean, every value equals the mean — zero spread.', xp: 20,
      },
    ),
  },
  {
    id: 'dt-stats-correlation-basics',
    stage: 9,
    number: 20,
    title: 'Statistics: Correlation Basics',
    minutes: 11,
    objectives: [
      'Read correlation sign and strength',
      'Use a scatter to confirm correlation',
      'Avoid the correlation-causation trap',
    ],
    content: [
      { t: 'p', text: 'Correlation measures how two numeric columns move together, from -1 (opposite) through 0 (no relation) to +1 (perfectly together). It describes association — it does not prove cause.' },
      { t: 'code', code: 'x = [1, 2, 3, 4, 5]\ny = [10, 8, 6, 4, 2]  # opposite direction\n\nimport math\ndef corr(a, b):\n    am, bm = sum(a)/len(a), sum(b)/len(b)\n    num = sum((i-am)*(j-bm) for i, j in zip(a, b))\n    da = math.sqrt(sum((i-am)**2 for i in a))\n    db = math.sqrt(sum((j-bm)**2 for j in b))\n    return num / (da * db)\n\nprint(corr(x, y))', output: '-1.0 — a perfect inverse relationship' },
      { t: 'list', items: ['near +1: values move together', 'near -1: values move opposite', 'near 0: no linear relation', 'scatter plots can expose a nonlinear or clumped pattern the number hides'] },
      { t: 'note', title: 'Ice cream sells...', text: 'Ice cream sales and drowning rates both rise in summer and look correlated. They share a cause (hot weather) — neither one makes the other happen. Association is not causation.' },
    ],
    syntax: [
      { name: 'Concepts', code: 'r = corr(a, b)', desc: 'r in [-1, 1].' },
      { name: 'Confirm', code: 'plt.scatter(a, b)', desc: 'See the shape before trusting r.' },
    ],
    examples: [{ code: 'print(corr(study, score))', output: 'A positive r, e.g. 0.6, meaning hours and scores trend together' }],
    commonMistakes: [
      { mistake: 'Saying "causes" after finding r = 0.8', fix: 'Say "is associated with"; causation needs experiments or much stronger evidence.' },
      { mistake: 'Trusting r blindly on clumped data', fix: 'Always plot the scatter; a single pattern can hide a nonlinear relationship or an outlier.' },
    ],
    exercises: exercises(
      {
        id: 'dt-stats-correlation-basics-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'A correlation of -0.9 between two columns means...',
        options: [
          { id: 'a', text: 'They move together almost perfectly' },
          { id: 'b', text: 'They move in opposite directions, strongly' },
          { id: 'c', text: 'There is no relationship' },
          { id: 'd', text: 'One causes the other' },
        ],
        answer: 'b', hint: 'The sign sets the direction; the size sets the strength.', explanation: 'Negative and large means a strong inverse relationship: when one rises, the other falls.', xp: 15,
      },
      {
        id: 'dt-stats-correlation-basics-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'r = 0.9 between coffee sales and website visitors. The safest conclusion is...',
        options: [
          { id: 'a', text: 'Coffee sales cause visits' },
          { id: 'b', text: 'The two are strongly associated' },
          { id: 'c', text: 'Visitors cause coffee sales' },
          { id: 'd', text: 'The data is corrupted' },
        ],
        answer: 'b', hint: 'Correlation describes association only.', explanation: 'A strong correlation is a clue for more study, never a proof of cause.', xp: 20,
      },
    ),
  },
]

export const DATA_LESSONS = dataLessons

export function dataLessonsByStage(stage) {
  return DATA_LESSONS.filter((lesson) => lesson.stage === stage)
}

export function dataLessonById(id) {
  return DATA_LESSONS.find((lesson) => lesson.id === id) || null
}

export const DATA_ACADEMY_STATS = {
  lessonCount: DATA_LESSONS.length,
  stages: [...new Set(DATA_LESSONS.map((lesson) => lesson.stage))],
}