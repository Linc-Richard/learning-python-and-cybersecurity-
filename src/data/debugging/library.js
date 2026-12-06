// Error Pattern Library — the offline, searchable catalogue of common Python
// errors. Every entry maps the error to a deterministic lesson in the
// curriculum (no AI: the mapping is written by hand below).
//
// Entry shape:
//   kind      Python exception name (or a synthetic kind like Timeout)
//   name      human-readable title
//   category  syntax | runtime | environment | logical
//   meaning   one-line "what happened"
//   causes    common causes (shown as a bullet list)
//   example   tiny code snippet that produces the error
//   strategy  debugging steps (shown under "Debugging tips")
//   topics    search keywords (indexing, loops, …)
//   lessons   curriculum lesson ids to review
//   practice  optional debugging challenge id to practice on

export const LIBRARY_CATEGORIES = {
  syntax: 'syntax',
  runtime: 'runtime',
  environment: 'environment',
  logical: 'logical',
}

export const ERROR_LIBRARY = [
  {
    kind: 'SyntaxError',
    name: 'Syntax Error',
    category: 'syntax',
    meaning: 'Python could not parse the code — the spelling/punctuation of the statement itself is wrong.',
    causes: [
      'A missing colon after if, for, while, def or class.',
      'An unclosed quote, parenthesis, bracket or brace.',
      'A stray character that does not belong there.',
      'Missing or doubled keywords.',
    ],
    example: 'if count > 5\n    print(count)   # ← missing colon',
    strategy: [
      'Read the flagged line exactly — Python points at the spot with a ^^^^ caret.',
      'Count opening and closing braces/parentheses on that line.',
      'Check that strings are wrapped in matching quotes.',
      'One error is often revealed as the first of several — fix the topmost first.',
    ],
    topics: ['invalid syntax', 'parsing', 'missing colon', 'quotes', 'braces'],
    lessons: ['l1-1-what-is-python', 'l1-2-print-and-comments', 'l1-4-data-types'],
    practice: 'dbg-identify-syntax',
  },
  {
    kind: 'IndentationError',
    name: 'Indentation Error',
    category: 'syntax',
    meaning: 'Lines inside a block are not indented consistently, so Python cannot tell where the block is.',
    causes: [
      'Lines after if/for/while/def are not indented at all.',
      'Different indentation widths used in the same block.',
      'A stray space or tab mixes with spaces.',
    ],
    example: 'if running:\nprint("go")   # ← must be indented',
    strategy: [
      'Use the editor\u2019s Tab → 4 spaces behaviour and never mix tabs with spaces.',
      'Keep every line inside a block at the same indent level.',
      'A common trick: use two (or four) spaces everywhere and count them.',
    ],
    topics: ['indent', 'block', 'whitespace', 'tabs'],
    lessons: ['l1-2-print-and-comments', 'l2-1-if-elif-else', 'l1-1-what-is-python'],
    practice: 'dbg-explain-indent',
  },
  {
    kind: 'NameError',
    name: 'Name Error — unknown variable',
    category: 'runtime',
    meaning: 'The code used a name (variable or function) that does not currently exist.',
    causes: [
      'Misspelled variable or function name.',
      'Mixed-up letter case (Python names are case-sensitive).',
      'The variable is created on a line that never runs (e.g. inside a branch).',
      'Forgot to import a module before using its helper.',
    ],
    example: 'greeting = "hi"\nprint(greting)   # typo → NameError',
    strategy: [
      'Read the flagged line and find every name it uses.',
      'Check the exact spelling on the line that creates that name.',
      'Look above the error: did that line definitely run?',
      'If a function/method is missing, check your import.',
    ],
    topics: ['name', 'variable', 'not defined', 'scope', 'typo'],
    lessons: ['l1-3-variables-and-naming', 'l1-2-print-and-comments', 'l4-2-arguments-and-scope'],
    practice: 'dbg-identify-name',
  },
  {
    kind: 'UnboundLocalError',
    name: 'Unbound Local Error',
    category: 'runtime',
    meaning: 'Inside a function, Python believes a variable is "local" but it is used before it is ever assigned.',
    causes: [
      'A variable is assigned somewhere in the function, so ALL uses of that name are treated as local.',
      'The code order assigns after it reads the variable.',
      'A function parameter name collides with an outer variable.',
    ],
    example: 'def f():\n    print(total)\n    total = 5     # assignment makes total local',
    strategy: [
      'Move the assignment above the read.',
      'If the value must come from outside, pass it as a parameter.',
      'If you genuinely want the outer variable, tell Python with `global` (or return the new value).',
    ],
    topics: ['local', 'global', 'scope', 'function', 'assignment'],
    lessons: ['l4-2-arguments-and-scope', 'l4-1-functions-basics'],
  },
  {
    kind: 'TypeError',
    name: 'Type Error — wrong type used',
    category: 'runtime',
    meaning: 'An operation received a value of the wrong type (e.g. adding a number to text).',
    causes: [
      'Combining incompatible types: "3" + 5, len(5), 1.5 % "x".',
      'Calling a non-function like a function: 5(...).',
      'Passing the wrong number of arguments to a function.',
      'Forgetting .lower()/.strip() returns a string but the original stays as-is.',
    ],
    example: 'price = "25"\ntotal = price + 10    # str + int → TypeError',
    strategy: [
      'Identify the types of BOTH values in the failing operation.',
      "Convert with int(), float() or str() where needed.",
      "Input always arrives as text: convert it before doing math.",
      "Check the function signature \u2014 how many arguments does it expect?",
    ],
    topics: ['type', 'int', 'str', 'float', 'concatenation', 'arguments'],
    lessons: ['l1-4-data-types', 'l1-5-input-and-type-conversion', 'l1-6-operators', 'l4-1-functions-basics'],
    practice: 'dbg-identify-type',
  },
  {
    kind: 'ValueError',
    name: 'Value Error — invalid value',
    category: 'runtime',
    meaning: 'A value had the right type but the wrong content (e.g. int("hello")).',
    causes: [
      'Converting text that is not shaped like a number.',
      'int("18.5") — text with a decimal point cannot become an int directly.',
      'A function rejected a value out of its allowed range.',
    ],
    example: 'number = int("hello")    # ValueError: invalid literal for int()',
    strategy: [
      'Read what the message says was invalid — it often quotes the value.',
      'When reading input, validate before converting.',
      'Wrap fragile conversions in try/except and show a friendly message.',
    ],
    topics: ['value', 'int', 'float', 'conversion', 'input', 'slope'],
    lessons: ['l1-5-input-and-type-conversion', 'l5-3-errors-and-exceptions', 'l2-1-if-elif-else'],
  },
  {
    kind: 'IndexError',
    name: 'Index Error — list index out of range',
    category: 'runtime',
    meaning: 'The index used to reach into a sequence is outside the sequence.',
    causes: [
      'Indexing a list/tuple with a number larger than len(items) - 1.',
      'Off-by-one in a loop that walks a list.',
      'Using a negative index without realising it starts at the end.',
    ],
    example: 'items = [1, 2]\nprint(items[2])    # only indexes 0 and 1 exist',
    strategy: [
      'Remember: the first element is at index 0, the last at len(items) - 1.',
      'If a loop walked too far, check range(len(items)) limits.',
      'Print len(items) and the index to compare them directly.',
    ],
    topics: ['index', 'list', 'range', 'off-by-one', 'sequence'],
    lessons: ['l3-3-indexing-and-slicing', 'l3-1-lists-and-tuples', 'l3-4-comprehensions'],
    practice: 'dbg-identify-index',
  },
  {
    kind: 'KeyError',
    name: 'Key Error — missing dictionary key',
    category: 'runtime',
    meaning: 'A dictionary lookup used a key the dictionary does not contain.',
    causes: [
      'Misspelled key (including wrong capitalisation).',
      'The key was never added to the dictionary.',
      'Keys are not stored as strings, so "1" ≠ 1.',
    ],
    example: 'score = {"Ada": 90}\nprint(score["ada"])    # capitalisation differs',
    strategy: [
      'Check the exact key spelling and type.',
      'Use score.get(key, default) when a missing key is acceptable.',
      'Print the dictionary to see exactly which keys exist.',
    ],
    topics: ['key', 'dictionary', 'get', 'lookup', 'mapping'],
    lessons: ['l3-2-sets-and-dictionaries', 'l3-1-lists-and-tuples'],
    practice: 'dbg-explain-key',
  },
  {
    kind: 'AttributeError',
    name: 'Attribute Error — no such method/property',
    category: 'runtime',
    meaning: 'The value does not have the method or attribute you tried to use.',
    causes: [
      'Using a method that belongs to another type (list has no .push, string has no .append).',
      'Forgetting .get / .keys return objects you must call.',
      'None has no attributes — a function probably returned None.',
    ],
    example: 'letters = "abc"\nletters.append("d")    # strings have no .append()',
    strategy: [
      'Ask: what TYPE is this value, and what methods does that type really have?',
      'Check for a missing return statement that made the value None.',
      'Use print(type(value)) to confirm what you actually have.',
    ],
    topics: ['attribute', 'method', 'object', 'none', 'property'],
    lessons: ['l3-1-lists-and-tuples', 'l7-1-classes-and-objects', 'l4-1-functions-basics'],
    practice: 'dbg-explain-attr',
  },
  {
    kind: 'ZeroDivisionError',
    name: 'Zero Division Error',
    category: 'runtime',
    meaning: 'A division (or %) used zero as the divisor, which is not allowed.',
    causes: [
      'Dividing by a number that can become zero from user input.',
      'An in-place calculation reached 0 (e.g. a count or distance).',
    ],
    example: 'shares = 0\nprint(100 / shares)    # division by zero',
    strategy: [
      'Guard the divisor with an if check before dividing.',
      'Give the divisor a sensible minimum like max(1, count).',
      'Wrap in try/except if the value comes from outside.',
    ],
    topics: ['division', 'zero', 'modulo', 'percent'],
    lessons: ['l1-6-operators', 'l5-3-errors-and-exceptions', 'l2-1-if-elif-else'],
    practice: 'dbg-identify-div',
  },
  {
    kind: 'FileNotFoundError',
    name: 'File Not Found',
    category: 'environment',
    meaning: 'open() could not find a file with the name you gave.',
    causes: [
      'The filename is misspelled or the extension is wrong.',
      'The file lives in a different folder than the code assumes.',
      'The file was expected to already exist, but nothing created it first.',
    ],
    example: 'open("data.csv", "r")    # no such file in the working folder',
    strategy: [
      'Check the spelling and the exact path string.',
      'List the folder (os.listdir(".")) to see what is really there.',
      'Remember the service runs in a fresh temp folder — data files are not kept between runs.',
    ],
    topics: ['file', 'path', 'open', 'read', 'cwd'],
    lessons: ['l5-1-reading-and-writing-files', 'l5-2-csv-and-json'],
  },
  {
    kind: 'PermissionError',
    name: 'Permission Denied',
    category: 'environment',
    meaning: 'Python cannot read/write the file or folder because the OS refused access.',
    causes: [
      'The file is open in another program (lock).',
      'The path points at a folder but is used as a file.',
      'The account lacks permission for that folder.',
    ],
    example: 'open("notes.txt", "w")    # file may be locked by another app',
    strategy: [
      'Close the file in editors/Excel before running again.',
      'Confirm the path is a file, not a folder.',
      'Run in a folder you created for this project.',
    ],
    topics: ['file', 'permission', 'lock', 'write', 'open'],
    lessons: ['l5-1-reading-and-writing-files'],
  },
  {
    kind: 'ImportError',
    name: 'Import Error',
    category: 'environment',
    meaning: 'A module could not be imported because the name is wrong or it is unavailable.',
    causes: [
      'Misspelled module name.',
      'Importing from a module that does not define that name.',
      'A cycle: two of your files import each other.',
    ],
    example: 'from math import squareroot    # it is called sqrt',
    strategy: [
      'Confirm the exact module + exported name (help("modules")).',
      'Only the standard library is guaranteed offline.',
      'Check that your own modules are in the same project folder.',
    ],
    topics: ['import', 'module', 'from', 'name'],
    lessons: ['l6-1-modules-and-imports', 'l6-2-pip-and-virtual-environments'],
  },
  {
    kind: 'ModuleNotFoundError',
    name: 'Module Not Found',
    category: 'environment',
    meaning: 'Python has no module with the name you tried to import.',
    causes: [
      'A typo in the module name.',
      'A third-party library that is not installed.',
      'You meant to import one of your own files but it is not reachable.',
    ],
    example: 'import pygame    # not part of the standard library',
    strategy: [
      'Check the spelling against the documentation.',
      'Standard-library-only: does an equivalent exist offline?',
      'If it is your own file, make sure it is in the same folder and named correctly.',
    ],
    topics: ['module', 'import', 'install', 'package'],
    lessons: ['l6-1-modules-and-imports', 'l6-2-pip-and-virtual-environments', 'wb-fastapi-intro'],
    practice: 'dbg-web-import',
  },
  {
    kind: 'RecursionError',
    name: 'Recursion Error',
    category: 'runtime',
    meaning: 'A function called itself too many times without reaching its stopping condition.',
    causes: [
      'The base case never becomes true.',
      'Each recursive call does not shrink the problem.',
      'Accidentally calling the function inside its own body.',
    ],
    example: 'def countdown(n):\n    return countdown(n)    # no base case',
    strategy: [
      'Write the base case FIRST: the smallest problem that returns without recursing.',
      'Make sure each call moves the argument toward the base case.',
      'Add a temporary print to watch the argument shrink (or not).',
    ],
    topics: ['recursion', 'recursive', 'base case', 'stack', 'depth'],
    lessons: ['l4-3-advanced-functions', 'l4-1-functions-basics'],
  },
  {
    kind: 'Timeout',
    name: 'Program Timed Out',
    category: 'environment',
    meaning: 'The program ran longer than the execution limit (5s by default) and was stopped.',
    causes: [
      'input() waiting for input that was never provided.',
      'A loop that never ends (while True with no exit path).',
      'A very large computation on a small slice of input.',
    ],
    example: 'while True:\n    pass    # never exits',
    strategy: [
      'Add input for every input() call.',
      'Look for while loops whose condition cannot become False.',
      'Check that for loops do not loop far more times than intended.',
    ],
    topics: ['timeout', 'infinite loop', 'hang', 'while', 'input'],
    lessons: ['l2-3-while-loops', 'l2-2-for-loops'],
  },
  {
    kind: 'sqlite3.OperationalError',
    name: 'SQLite Operational Error',
    category: 'runtime',
    meaning: 'SQLite rejected the SQL statement or the database state (missing table, bad column, locked database).',
    causes: [
      'A table name is misspelled or was never created.',
      'A query references a column that does not exist.',
      'A value was inserted into the wrong number of columns.',
      'A parameterized query passes the wrong number of placeholders.',
    ],
    example: 'cur.execute("SELECT * FROM products")   # if products was never created',
    strategy: [
      'Compare the table and column names with the CREATE TABLE statement.',
      'Confirm the cursor re-query uses the same names the schema created.',
      'For INSERT, count the columns in the statement and the values in the tuple.',
      'If the file may be locked, close the previous connection before writing.',
    ],
    topics: ['sqlite', 'sql', 'database', 'table', 'column', 'schema'],
    lessons: ['l1-3-variables-and-naming', 'wb-sqlite-sql', 'wb-sqlite-crud-flask'],
  },
  {
    kind: 'json.JSONDecodeError',
    name: 'JSON Decode Error',
    category: 'runtime',
    meaning: 'The json module read text that is not valid JSON, so it cannot build the Python object.',
    causes: [
      'A missing comma between JSON objects or keys.',
      'A trailing comma after the last item (JSON does not allow it).',
      'Single quotes used instead of double quotes.',
      'The file was actually multi-line plain text or empty.',
    ],
    example: 'data = json.loads(\'{"score": 10,}\')   # trailing comma',
    strategy: [
      'Print the exact text the json module received before it failed.',
      'Check quotes are double quotes and every object/array is balanced.',
      'Remove trailing commas and re-run.',
      'If the file is empty or plain text, fix your writer, not the reader.',
    ],
    topics: ['json', 'parse', 'decode', 'config', 'escapes'],
    lessons: ['l5-2-csv-and-json', 'dt-json'],
    practice: 'dbg-data-json',
  },
]

/**
 * Hand-written entry for logical errors (the program runs but is wrong).
 * Used when a challenge deliberately does not crash.
 */
export const LOGICAL_ENTRY = {
  kind: 'Logical bug',
  name: 'Logical Bug',
  category: 'logical',
  meaning: 'The program runs without crashing but produces the wrong result — the "bug" is in the logic, not the spelling.',
  causes: [
    'Wrong operator (5 + 3 * 2 instead of (5 + 3) * 2).',
    'Wrong condition or threshold (>, <, >=, ==).',
    'Off-by-one in a loop or index.',
    'Using the wrong variable in a calculation.',
    'Returning the wrong value (or nothing) from a function.',
  ],
  example: 'average = total / count / 2    # divides twice',
  strategy: [
    'State the expected result in one sentence, then test the code step by step.',
    'Print intermediate values — the first wrong one shows where the logic breaks.',
    'Check assumptions: is the loop range correct? Is the condition the right comparison?',
    'Make ONE change, re-run, and see whether the output moves closer.',
  ],
  topics: ['logical', 'wrong output', 'off-by-one', 'wrong operator', 'wrong condition'],
  lessons: ['l1-6-operators', 'l2-1-if-elif-else', 'l2-2-for-loops', 'l3-3-indexing-and-slicing'],
}

/** Map by Python kind (also "+ format" side metrics). */
export const ERROR_LIBRARY_INDEX = ERROR_LIBRARY.reduce((acc, entry) => {
  acc[entry.kind] = entry
  return acc
}, {})
ERROR_LIBRARY_INDEX['Logical bug'] = LOGICAL_ENTRY

export function libraryEntryForKind(kind) {
  if (!kind) return null
  return ERROR_LIBRARY_INDEX[kind] || null
}

export function libraryEntries() {
  return ERROR_LIBRARY
}

export default ERROR_LIBRARY