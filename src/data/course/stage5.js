// ============================================================================
// Stage 5 — Error Handling and Files (modules 12-13)
// ============================================================================

export const stage = {
  number: 5,
  id: 's5',
  slug: 'errors-and-files',
  title: 'Errors and Files',
  icon: '🧯',
  description: 'Handle failures gracefully with try/except, and work with files on disk.',
}

export const lessons = [
  {
    id: 'm12-l2-raising-exceptions',
    title: 'Raising exceptions',
    minutes: 8,
    difficulty: 'intermediate',
    objectives: [
      'Trigger an error deliberately with raise',
      'Use built-in exception types for common cases',
      'Add useful messages to errors',
    ],
    content: [
      {
        t: 'p',
        text: 'Sometimes your own code detects a problem and should stop — that is raising. You pick the exception type and describe what went wrong.',
      },
      {
        t: 'code',
        code: 'def set_age(age):\n    if age < 0:\n        raise ValueError("age cannot be negative")\n    print("ok", age)\n\nset_age(-1)',
        output: 'Traceback (most recent call last):\nValueError: age cannot be negative',
      },
      {
        t: 'note',
        title: 'Write messages for humans',
        text: 'A message like "age cannot be negative" tells the caller exactly what to fix — far better than a bare raise.',
      },
    ],
    syntax: [
      { name: 'raise', code: 'raise ValueError("message")', desc: 'Stops and raises the error' },
      { name: 're-raise', code: 'except ValueError:\n    raise', desc: 'Propagate the error up unchanged' },
    ],
    examples: [
      {
        code: 'def half(x):\n    if not isinstance(x, (int, float)):\n        raise TypeError("expected a number")\n    return x / 2\n\nprint(half(10))',
        output: '5.0',
      },
    ],
    commonMistakes: [
      { mistake: 'Raising a bare Exception.', fix: 'Use a specific type (ValueError, TypeError, KeyError…) so callers can catch precisely.' },
    ],
    tips: ['A good error is a complete sentence: what broke and why. Future-you will thank past-you.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which is the most specific exception for "the value is not valid"?',
        options: [
          { id: 'a', text: 'ValueError' },
          { id: 'b', text: 'Exception' },
          { id: 'c', text: 'SystemExit' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Write a function check(n) that raises ValueError("n must be positive") if n <= 0, and prints n otherwise. Then call it with -5.',
        expected: 'def check(n):\n    if n <= 0:\n        raise ValueError("n must be positive")\n    print(n)\n\ncheck(-5)',
        expectedOutput: '',
        hint: 'The function stops at raise — the program errors, which is exactly what we want to happen.',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Complete the guard so it raises for a division by zero.',
        starter: 'def safe_div(a, b):\n    if b == 0:\n        `______` ValueError("cannot divide by zero")\n    return a / b',
        expected: 'def safe_div(a, b):\n    if b == 0:\n        raise ValueError("cannot divide by zero")\n    return a / b',
        hint: 'The keyword that triggers an exception is raise.',
      },
    ],
  },
  {
    id: 'm12-l3-try-else-finally',
    title: 'try, else and finally',
    minutes: 8,
    difficulty: 'intermediate',
    objectives: [
      'Run code only when no error occurred using else',
      'Guarantee cleanup with finally',
      'Combine try/except/else/finally in the right order',
    ],
    content: [
      {
        t: 'p',
        text: 'The full error kit: try runs code, except handles a specific error, else runs only when try succeeded, finally always runs — errors or not.',
      },
      {
        t: 'code',
        code: 'try:\n    value = int("7")\nexcept ValueError:\n    print("bad number")\nelse:\n    print("parsed ok", value)\nfinally:\n    print("done")',
        output: 'parsed ok 7\ndone',
      },
      {
        t: 'note',
        title: 'finally = cleanup',
        text: 'Use finally to close files, release locks or "save before exit" — it runs even when a return is hit in try/except.',
      },
    ],
    syntax: [
      { name: 'else', code: 'try: ...\nexcept X: ...\nelse: ...', desc: 'else runs only when no exception occurred' },
      { name: 'finally', code: 'try: ...\nfinally: ...', desc: 'Always runs after the block' },
    ],
    examples: [
      {
        code: 'def divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "nope"\n    finally:\n        print("attempted")',
        output: 'attempted',
      },
    ],
    commonMistakes: [
      { mistake: 'Catching too broadly (bare except) and swallowing bugs.', fix: 'Catch specific exceptions; let unknown errors propagate.' },
    ],
    tips: ['Order matters: except clauses are checked top down — put specific types before general ones.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    print("caught")\nelse:\n    print("ok")\nfinally:\n    print("done")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'caught\ndone' },
          { id: 'b', text: 'ok\ndone' },
          { id: 'c', text: 'caught only' },
        ],
        answer: 'a',
        explanation: 'except runs because 1/0 fails; else is skipped; finally always runs.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'When does the else block run in try/except/else?',
        options: [
          { id: 'a', text: 'Only when the try block finished without an exception' },
          { id: 'b', text: 'Only when an exception was raised' },
          { id: 'c', text: 'Always' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Wrap int("abc") in try/except ValueError that prints "not a number". Also print "cleaning up" in finally.',
        expected: 'try:\n    value = int("abc")\nexcept ValueError:\n    print("not a number")\nfinally:\n    print("cleaning up")',
        expectedOutput: 'not a number\ncleaning up',
        hint: 'Put the failing conversion in try, a ValueError handler in except, cleanup in finally.',
      },
    ],
  },
  {
    id: 'm13-l2-with-open-and-paths',
    title: 'with open() and file paths',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Use with open(...) as f to read and write',
      'Explain why with auto-closes files',
      'Handle paths and encoding',
    ],
    content: [
      {
        t: 'p',
        text: 'open() returns a file object. The with statement guarantees the file is closed when the block ends, even on errors — you never call f.close() yourself.',
      },
      {
        t: 'code',
        code: 'with open("note.txt", "w") as f:\n    f.write("hello")\n\nwith open("note.txt", "r") as f:\n    text = f.read()\nprint(text)',
        output: 'hello',
      },
      {
        t: 'note',
        title: 'Modes',
        text: '"r" read (default), "w" write (overwrites!), "a" append, and "r+"/"w+" read-write. Omitting the mode opens for reading.',
      },
    ],
    syntax: [
      { name: 'read all', code: 'text = f.read()', desc: 'Reads the whole file' },
      { name: 'read lines', code: 'for line in f:', desc: 'Iterates lines lazily' },
      { name: 'write', code: 'f.write("line\\n")', desc: 'Writes a string' },
    ],
    examples: [
      { code: 'lines = [f"{i}\\n" for i in range(3)]\nwith open("nums.txt", "w") as f:\n    f.writelines(lines)', output: '' },
    ],
    commonMistakes: [
      { mistake: 'Open("w") on an existing file wipes it silently.', fix: 'Use "a" to append, or back up before overwriting.' },
      { mistake: 'Forgetting the with (or close) and leaking file handles.', fix: 'Always prefer the with form.' },
    ],
    tips: ['open() without encoding on Windows may use the system code page — pass encoding="utf-8" for predictable results.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'What does open("data.txt", "w") do?',
        options: [
          { id: 'a', text: 'Creates/overwrites data.txt for writing' },
          { id: 'b', text: 'Reads data.txt' },
          { id: 'c', text: 'Appends to data.txt' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Why use with open(...) as f?',
        options: [
          { id: 'a', text: 'It closes the file automatically when the block exits' },
          { id: 'b', text: 'It makes the file read-only forever' },
          { id: 'c', text: 'It compresses the file' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Append the line "more\\n" to report.txt using with + mode "a". A file already exists in the sandbox, so just write it.',
        expected: 'with open("report.txt", "a") as f:\n    f.write("more\\n")',
        expectedOutput: '',
        hint: 'Mode "a" appends without deleting existing content.',
      },
    ],
  },
  {
    id: 'm13-l3-directories-and-listing',
    title: 'Directories and listing files',
    minutes: 8,
    difficulty: 'intermediate',
    objectives: [
      'List directory contents with os.listdir',
      'Check existence with os.path.exists',
      'Work with paths using pathlib',
    ],
    content: [
      {
        t: 'p',
        text: 'Programs frequently scan folders. The os module lists files; the pathlib module gives a friendlier object-based API for paths.',
      },
      {
        t: 'code',
        code: 'import os\nprint(os.path.exists("data"))\nfor name in os.listdir("."):\n    print(name)',
        output: 'False\ndata.txt\nscript.py',
      },
      {
        t: 'code',
        code: 'from pathlib import Path\np = Path("data")\nprint(p.exists())',
        output: 'False',
      },
    ],
    syntax: [
      { name: 'list', code: 'os.listdir("path")', desc: 'Names in a directory' },
      { name: 'exists', code: 'os.path.exists(path)', desc: 'True if a file or folder exists' },
      { name: 'pathlib', code: 'Path("a/b.txt").mkdir(parents=True)', desc: 'Create folders recursively' },
    ],
    examples: [
      { code: 'import pathlib\nfor path in pathlib.Path(".").iterdir():\n    print(path.name)', output: 'data.txt\nscript.py' },
    ],
    commonMistakes: [
      { mistake: 'Hardcoding "C:\\foo\\bar" paths.', fix: 'Use pathlib and relative paths so the script runs anywhere.' },
    ],
    tips: ['pathlib is the modern choice for new code; os is still everywhere in older code you will read.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which function lists the entries of a directory?',
        options: [
          { id: 'a', text: 'os.listdir(path)' },
          { id: 'b', text: 'os.open(path)' },
          { id: 'c', text: 'os.copy(path)' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'os.path.exists("x") returns…',
        options: [
          { id: 'a', text: 'True or False' },
          { id: 'b', text: 'The full path' },
          { id: 'c', text: 'The file size' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Import pathlib and create a Path object for "notes".',
        starter: 'from __`______`__ import pathlib\np = pathlib.Path("notes")',
        expected: 'from os import pathlib\np = pathlib.Path("notes")',
        hint: 'You need the import keyword with the module name.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm12',
    slug: 'exceptions',
    title: 'Exceptions',
    difficulty: 'easy',
    description: 'Understand errors and handle them with try/except/else/finally and raise.',
    lessons: [
      'l5-3-errors-and-exceptions',
      'm12-l2-raising-exceptions',
      'm12-l3-try-else-finally',
    ],
    quiz: {
      id: 'quiz-m12',
      xp: 45,
      title: 'Exceptions quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which error is a syntax error?',
          options: [
            { id: 'a', text: 'print("hi' },
            { id: 'b', text: '1 / 0' },
            { id: 'c', text: 'x = [1,2][5]' },
          ],
          answer: 'a',
          explanation: 'An unclosed quote is invalid before the program even runs.',
        },
        {
          type: 'multiple_choice',
          question: 'int("abc") raises…',
          options: [
            { id: 'a', text: 'ValueError' },
            { id: 'b', text: 'IndexError' },
            { id: 'c', text: 'KeyError' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'try:\n    result = 10 / 0\nexcept ZeroDivisionError:\n    print("zero")\nelse:\n    print("ok")',
          options: [
            { id: 'a', text: 'zero' },
            { id: 'b', text: 'ok' },
            { id: 'c', text: 'zero\nok' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'To signal a problem from your own code you use…',
          options: [
            { id: 'a', text: 'raise ValueError("message")' },
            { id: 'b', text: 'throw new Error()' },
            { id: 'c', text: 'return fail' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'finally always runs, even when…',
          options: [
            { id: 'a', text: 'An exception occurs or a return is hit' },
            { id: 'b', text: 'The program is still running' },
            { id: 'c', text: 'The file was never opened' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'A bare except: is usually better than catching a specific exception because it catches everything.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
      ],
    },
  },
  {
    id: 'm13',
    slug: 'files',
    title: 'Files',
    difficulty: 'easy',
    description: 'Read, write, append and organise files and directories.',
    lessons: [
      'l5-1-reading-and-writing-files',
      'm13-l2-with-open-and-paths',
      'm13-l3-directories-and-listing',
    ],
    projects: ['s13-notes-app', 's13-file-todo', 's13-journal'],
    quiz: {
      id: 'quiz-m13',
      xp: 45,
      title: 'Files quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which mode opens a file for writing without deleting existing content?',
          options: [
            { id: 'a', text: '"a" (append)' },
            { id: 'b', text: '"w" (write)' },
            { id: 'c', text: '"r" (read)' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The recommended way to read a file is…',
          options: [
            { id: 'a', text: 'with open(path) as f: text = f.read()' },
            { id: 'b', text: 'read(path)' },
            { id: 'c', text: 'f = read_file(path)' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What happens to an existing file opened with "w"?',
          options: [
            { id: 'a', text: 'Its contents are replaced' },
            { id: 'b', text: 'Nothing — it is untouched' },
            { id: 'c', text: 'It gets renamed' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'The with statement closes the file automatically when the block ends.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'Which module is the modern path-object API?',
          options: [
            { id: 'a', text: 'pathlib' },
            { id: 'b', text: 'sysv' },
            { id: 'c', text: 'regex' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'For name in os.listdir(".") — what is a "."?',
          options: [
            { id: 'a', text: 'The current directory' },
            { id: 'b', text: 'The home directory' },
            { id: 'c', text: 'The system root' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]