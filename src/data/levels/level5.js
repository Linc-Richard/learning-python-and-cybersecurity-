// Level 5 — Files and Errors

const level = {
  number: 5,
  title: 'Files and Errors',
  subtitle: 'Work with files and handle problems gracefully',
  description:
    'Read and write files, structured formats like CSV and JSON, and build programs that handle errors instead of crashing.',
  lessons: [
    {
      id: 'l5-1-reading-and-writing-files',
      number: 1,
      title: 'Reading and Writing Files',
      minutes: 8,
      objectives: [
        'Open files for reading and writing',
        'Use with to manage files safely',
        'Know when to use each mode',
      ],
      content: [
        {
          t: 'p',
          text:
            'open() returns a file object. You tell it the filename and the mode: "r" read, "w" write (creates/overwrites), "a" append, and "+" for both reading and writing.',
        },
        { t: 'code', code: 'with open("notes.txt", "w") as f:\n    f.write("buy milk\\n")' },
        {
          t: 'p',
          text:
            'The with statement closes the file automatically when the block ends — even if an error happens. Always prefer with over calling .close() by hand.',
        },
        { t: 'code', code: 'with open("notes.txt") as f:\n    for line in f:\n        print(line.rstrip())' },
        {
          t: 'note',
          title: 'Watch out for "w"',
          text:
            'Mode "w" erases existing content before writing. If you meant to keep the old data, use "a" or read first.',
        },
      ],
      syntax: [
        { name: 'open()', code: 'open("file", "w")', desc: 'Opens a file; modes: r, w, a, r+.' },
        { name: 'with', code: 'with open("f") as f:', desc: 'Guarantees the file is closed when done.' },
      ],
      examples: [
        { code: 'with open("hi.txt", "w") as f:\n    f.writelines(["one\\n", "two\\n"])' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting the newline in f.write("hi")',
          fix: 'write() writes exactly what you give it — add "\\n" yourself.',
        },
      ],
      exercises: [
        {
          id: 'l5-1-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What does the "w" mode do when the file already exists?',
          options: [
            { id: 'a', text: 'Overwrites the file contents' },
            { id: 'b', text: 'Raises an error' },
            { id: 'c', text: 'Appends to the end' },
            { id: 'd', text: 'Makes the file read-only' },
          ],
          answer: 'a',
          hint: 'The w stands for write, and it starts from scratch.',
          explanation: '"w" truncates existing content and starts fresh.',
          xp: 15,
        },
        {
          id: 'l5-1-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Open "data.txt" for reading inside a with block.',
          starter: 'with `______`("data.txt") as f:\n    content = f.read()',
          expected: 'open',
          hint: 'The function that returns a file object.',
          explanation: 'open("data.txt") opens the file; the default mode is read.',
          xp: 20,
        },
        {
          id: 'l5-1-e3',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'After this code runs, what is different about the file?',
          starter: 'with open("notes.txt", "w") as f:\n    f.write("hi")',
          options: [
            { id: 'a', text: 'notes.txt contains "hi" (and was created if missing)' },
            { id: 'b', text: 'notes.txt still has its old contents' },
            { id: 'c', text: 'Nothing happens — the file is only opened' },
            { id: 'd', text: 'notes.txt is deleted' },
          ],
          answer: 'a',
          hint: '"w" creates or overwrites, and write() puts text inside.',
          explanation: '"w" creates/overwrites the file and write("hi") stores "hi".',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a program that reads a text file called todo.txt and prints each line that is not empty.',
        hint: 'for line in f: if line.strip(): print(line)',
        xp: 30,
      },
    },
    {
      id: 'l5-2-csv-and-json',
      number: 2,
      title: 'CSV and JSON',
      minutes: 9,
      objectives: [
        'Read and write CSV files',
        'Convert between JSON text and Python data',
        'Pick the right format for a job',
      ],
      content: [
        {
          t: 'p',
          text:
            'CSV stores tabular data as comma-separated text. The csv module handles quoting and parsing for you.',
        },
        { t: 'code', code: "import csv\nwith open('people.csv') as f:\n    reader = csv.reader(f)\n    for row in reader:\n        print(row)   # ['name', 'age']..." },
        {
          t: 'p',
          text:
            'JSON is the data interchange format of the web and APIs — nested, typed, and human-readable. json.loads turns JSON text into Python objects; json.dumps turns Python objects into JSON text.',
        },
        { t: 'code', code: 'import json\ndata = json.loads(\'{"name": "Ada", "age": 36}\')\nprint(data["name"])          # Ada\n\nout = json.dumps({"ok": True})\nprint(out)                    # {"ok": true}' },
        {
          t: 'note',
          title: 'loads vs load, dumps vs dump',
          text:
            'The s-forms work with strings: loads (load from string), dumps (dump to string). The plain forms read/write files.',
        },
      ],
      syntax: [
        { name: 'json.loads', code: 'json.loads(text)', desc: 'JSON string → Python object.' },
        { name: 'json.dumps', code: 'json.dumps(obj)', desc: 'Python object → JSON string.' },
      ],
      examples: [
        { code: 'with open("data.json") as f:\n    obj = json.load(f)\nprint(obj["config"]["retries"])' },
      ],
      commonMistakes: [
        {
          mistake: 'Using single quotes inside JSON text',
          fix: 'JSON requires double quotes: {"a": 1}, not {\'a\': 1}.',
        },
      ],
      exercises: [
        {
          id: 'l5-2-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which function converts a string of JSON into a Python dict?',
          options: [
            { id: 'a', text: 'json.loads(s)' },
            { id: 'b', text: 'json.dumps(s)' },
            { id: 'c', text: 'json.stringify(s)' },
            { id: 'd', text: 'json.parse(s)' },
          ],
          answer: 'a',
          hint: '"s" for string — from a string into Python.',
          explanation: 'json.loads parses a JSON string into Python objects.',
          xp: 20,
        },
        {
          id: 'l5-2-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Create a CSV reader from the open file.',
          starter: 'import csv\nwith open("data.csv") as f:\n    reader = csv.`______`(f)',
          expected: 'csv.reader(f)',
          hint: 'The function takes the file object and returns an iterable of rows.',
          explanation: 'csv.reader(f) wraps the file so each row comes back as a list.',
          xp: 20,
        },
        {
          id: 'l5-2-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does json.dumps({"a": 1}) return?',
          options: [
            { id: 'a', text: 'The JSON string {"a": 1}' },
            { id: 'b', text: 'The Python dict {"a": 1}' },
            { id: 'c', text: 'An error' },
            { id: 'd', text: 'The number 1' },
          ],
          answer: 'a',
          hint: 'dumps converts Python to text — the "s" is a string out.',
          explanation: 'json.dumps returns a JSON-formatted string: {"a": 1}.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Turn a Python dict describing a book (title, author, year) into a JSON string and print the string.',
        hint: 'print(json.dumps(book))',
        xp: 30,
      },
    },
    {
      id: 'l5-3-errors-and-exceptions',
      number: 3,
      title: 'Errors and Exceptions',
      minutes: 9,
      objectives: [
        'Handle runtime errors with try / except',
        'Use else and finally correctly',
        'Raise your own exceptions',
      ],
      content: [
        {
          t: 'p',
          text:
            'When something goes wrong at runtime Python raises an exception. Uncaught exceptions crash the program. try / except lets you catch them and respond.',
        },
        { t: 'code', code: 'try:\n    n = int(input("Number: "))\nexcept ValueError:\n    print("That was not a number!")' },
        {
          t: 'list',
          items: [
            'else — runs when the try block succeeded without raising',
            'finally — always runs, whether an exception happened or not; great for cleanup',
            'raise — throws an exception you create on purpose, e.g. raise ValueError("bad input")',
          ],
        },
        { t: 'code', code: 'try:\n    result = 10 / int(input("Divisor: "))\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")\nexcept ValueError:\n    print("Needs an integer")\nelse:\n    print("Result:", result)\nfinally:\n    print("done")' },
        {
          t: 'note',
          title: 'Catch narrowly',
          text:
            'Catch specific exception types (ZeroDivisionError, ValueError) instead of a bare except: that swallows everything and hides bugs.',
        },
      ],
      syntax: [
        { name: 'try/except', code: 'try:\n    risky()\nexcept TypeError:', desc: 'Attempt the block; handle matching errors.' },
        { name: 'raise', code: 'raise ValueError("msg")', desc: 'Raise a deliberate exception.' },
      ],
      examples: [
        { code: 'def age():\n    value = int(input("Age: "))\n    if value < 0:\n        raise ValueError("No negative ages")\n    return value' },
      ],
      commonMistakes: [
        {
          mistake: 'except: with no type — hides every error silently',
          fix: 'Name the type: except ValueError:, and at minimum log what happened.',
        },
      ],
      exercises: [
        {
          id: 'l5-3-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What exception does 1 / 0 raise?',
          options: [
            { id: 'a', text: 'ZeroDivisionError' },
            { id: 'b', text: 'ValueError' },
            { id: 'c', text: 'IndexError' },
            { id: 'd', text: 'No error — it prints infinity' },
          ],
          answer: 'a',
          hint: 'The error message names the division by zero.',
          explanation: 'Dividing by zero raises ZeroDivisionError.',
          xp: 15,
        },
        {
          id: 'l5-3-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Catch the division-by-zero error in this code.',
          starter: 'try:\n    result = 10 / 0\nexcept `______`:\n    print("no dividing by zero")',
          expected: 'ZeroDivisionError:',
          expectedOutput: 'no dividing by zero',
          hint: 'Name the specific error class from the previous exercise.',
          explanation: 'except ZeroDivisionError: catches division by zero specifically.',
          xp: 25,
        },
        {
          id: 'l5-3-e3',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'When does the finally block run?',
          options: [
            { id: 'a', text: 'Only when an exception occurs' },
            { id: 'b', text: 'Only when no exception occurs' },
            { id: 'c', text: 'Always, whether or not an exception occurred' },
            { id: 'd', text: 'Never — it is a placeholder' },
          ],
          answer: 'c',
          hint: 'It exists for cleanup you need regardless of the outcome.',
          explanation: 'finally always runs, which makes it perfect for closing resources.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a divider() function that uses try/except to safely divide two user inputs and prints a friendly message on error.',
        hint: 'except (ValueError, ZeroDivisionError):',
        xp: 30,
      },
    },
  ],
}

export default level