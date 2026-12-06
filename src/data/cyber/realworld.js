// Real-World Python — Part A of the Cybersecurity Academy track.
//
// Eight skill units that teach automation-grade Python: files, JSON, CSV,
// SQLite (parameterized queries only), command-line tools, environment
// configuration, regular expressions and local networking.
//
// Each unit holds two lessons, and every lesson reuses the standard lesson
// shape (objectives / content / syntax / examples / commonMistakes /
// exercises) so the existing ContentBlocks + ExerciseCard renderers work
// unchanged. Exercise ids use the `rw-` prefix so they never collide with
// the main curriculum or the `sec-` lessons.

export const RW_UNITS = [
  {
    id: 'rw-files',
    number: 1,
    title: 'Files & Folders',
    subtitle: 'pathlib, shutil, glob and tempfile',
    description: 'Read, write, copy and organize files and directories the modern, cross-platform way.',
    lessons: [
      {
        id: 'rw-files-1',
        number: 1,
        title: 'Files & Folders with pathlib',
        minutes: 8,
        objectives: [
          'Use pathlib.Path for cross-platform file paths',
          'Read and write text files safely',
          'Explain why context managers close files for you',
        ],
        content: [
          {
            t: 'p',
            text:
              'The pathlib module is Python\u2019s modern answer to file and folder paths. Instead of building strings like "C:\\\\folder\\\\file.txt" or "folder/file.txt", you create a Path object and let Python handle the separators for you.',
          },
          { t: 'code', code: 'from pathlib import Path\np = Path("notes.txt")' },
          {
            t: 'p',
            text: 'Reading a whole text file takes one line:',
          },
          {
            t: 'code',
            code: 'text = Path("notes.txt").read_text(encoding="utf-8")\nprint(text)',
            output: 'Remember to buy tea.\nCall the dentist.',
          },
          { t: 'p', text: 'Writing is just as short:' },
          {
            t: 'code',
            code: 'Path("out.txt").write_text("Hello from Python\\n")',
            output: '',
          },
          {
            t: 'p',
            text:
              'For line-by-line work and guaranteed cleanup, use the built-in open() as a context manager. The with block closes the file automatically \u2014 even when an error happens.',
          },
          {
            t: 'code',
            code: 'with open("notes.txt", encoding="utf-8") as f:\n    for line in f:\n        print(line.strip())',
            output: 'Remember to buy tea.\nCall the dentist.',
          },
          {
            t: 'note',
            title: 'Always read, never hard-code separators',
            text:
              'Windows uses \\ and Linux/macOS use / inside paths. pathlib.Path("data", "notes.txt") builds the right separator for the machine that runs it \u2014 your automation stays portable.',
          },
        ],
        syntax: [
          { name: 'Path("name")', code: 'p = Path("notes.txt")', desc: 'Create a path object for a file or folder.' },
          { name: 'read_text()', code: 'text = Path("notes.txt").read_text()', desc: 'Read a whole text file into a string.' },
          { name: 'write_text()', code: 'Path("out.txt").write_text("Hello")', desc: 'Write a string to a file, truncating it first.' },
          { name: 'open() context manager', code: 'with open("f.txt", encoding="utf-8") as f:\n    data = f.read()', desc: 'Open and auto-close a file for reading.' },
        ],
        examples: [
          {
            code: 'from pathlib import Path\n\npath = Path("hello.txt")\npath.write_text("Hello, world!\\n")\nprint(path.read_text())',
            output: 'Hello, world!',
          },
          {
            code: 'p = Path("data.txt")\nprint(p.name)\nprint(p.exists())',
            output: 'data.txt\nFalse',
          },
        ],
        commonMistakes: [
          { mistake: 'Forgetting the encoding argument: read_text() while a file uses UTF-8 with special characters.', fix: 'Pass encoding="utf-8" for both read_text() and write_text() so text round-trips correctly.' },
          { mistake: 'Building paths with string plus signs: base + "/" + name.', fix: 'Use Path(base) / name. The / operator joins paths properly on every operating system.' },
        ],
        exercises: [
          {
            id: 'rw-files-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which is the portable, modern way to point at a file called \"report.txt\" inside the \"output\" folder?',
            options: [
              { id: 'a', text: 'Path("output\\\\report.txt")' },
              { id: 'b', text: 'Path("output") / "report.txt"' },
              { id: 'c', text: '"output/report.txt"' },
              { id: 'd', text: 'os.sep + "output" + "report.txt"' },
            ],
            answer: 'b',
            hint: 'Look for the operator that joins a folder path and a name.',
            explanation: 'Path("output") / "report.txt" joins two paths portably no matter the operating system. Hand-built string separators break on the other OS.',
            xp: 15,
          },
          {
            id: 'rw-files-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'A file named \"log.txt\" contains the text hello. What does this print?',
            starter: 'from pathlib import Path\nPath("log.txt").write_text("hello")\nprint(Path("log.txt").read_text())',
            options: [
              { id: 'a', text: 'log.txt' },
              { id: 'b', text: 'hello' },
              { id: 'c', text: 'hello\\n' },
              { id: 'd', text: 'An error, because the file is still open' },
            ],
            answer: 'b',
            hint: 'write_text() finishes before read_text() starts.',
            explanation: 'write_text() writes hello and closes. read_text() then returns exactly hello, which print outputs as hello.',
            xp: 20,
          },
          {
            id: 'rw-files-1-e3',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the missing method so the snippet reads the entire file content into a string.',
            starter: 'from pathlib import Path\ntext = Path("notes.txt").______()',
            expected: 'from pathlib import Path\ntext = Path("notes.txt").read_text()',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The method name matches what it returns: a text string from the file.',
            explanation: 'read_text() reads the whole file into a string. write_text() does the opposite.',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-files-2',
        number: 2,
        title: 'Directories, Copy & Cleanup',
        minutes: 9,
        objectives: [
          'List and search directory contents with iterdir() and glob()',
          'Copy and move files with shutil',
          'Create folders and use temporary files safely',
        ],
        content: [
          {
            t: 'p',
            text: 'Folder automation is where Python shines. Start from a Path and explore what it contains:',
          },
          {
            t: 'code',
            code: 'from pathlib import Path\nfolder = Path(".")\nfor item in folder.iterdir():\n    print(item.name, item.is_dir())',
            output: 'notes.txt False\nproject True\nlogs True',
          },
          {
            t: 'p',
            text: 'glob() finds files by pattern \u2014 perfect for "process every .csv":',
          },
          {
            t: 'code',
            code: 'for f in Path("data").glob("*.csv"):\n    print(f.name)',
            output: 'students.csv\nsales.csv',
          },
          {
            t: 'p',
            text: 'The shutil module copies and moves files without writing low-level code:',
          },
          {
            t: 'code',
            code: 'import shutil\nshutil.copy("notes.txt", "backup/notes.txt")\nshutil.move("old.csv", "archive/old.csv")',
          },
          {
            t: 'p',
            text: 'Create folders idempotently (it is fine if they already exist), and use tempfile for scratch files that must not leak into your project:',
          },
          {
            t: 'code',
            code: 'Path("backup").mkdir(exist_ok=True)',
          },
          {
            t: 'code',
            code: 'import tempfile\nwith tempfile.TemporaryDirectory() as tmp:\n    print(tmp)\n    Path(tmp, "work.txt").write_text("data")',
            output: 'C:\\Users\\You\\AppData\\Local\\Temp\\tmp9x1k2a3',
          },
          {
            t: 'note',
            title: 'Test on copies you are allowed to touch',
            text: 'Move and delete operations are destructive. Always test your automation on a copy first \u2014 the same rule real security tooling follows when it cleans up home-lab files.',
          },
        ],
        syntax: [
          { name: 'iterdir()', code: 'for item in Path(".").iterdir(): …', desc: 'List the direct children of a folder.' },
          { name: 'glob(pattern)', code: 'Path("data").glob("*.txt")', desc: 'Find files matching a pattern inside a folder.' },
          { name: 'shutil.copy', code: 'shutil.copy("a.txt", "b.txt")', desc: 'Copy a file to a new location.' },
          { name: 'mkdir', code: 'Path("backup").mkdir(exist_ok=True)', desc: 'Create a folder without failing if it already exists.' },
        ],
        examples: [
          {
            code: 'from pathlib import Path\n\nfiles = list(Path(".").glob("*.txt"))\nprint(f"{len(files)} text files found")\nfor f in files:\n    print(" -", f.name)',
            output: '2 text files found\n - notes.txt\n - out.txt',
          },
        ],
        commonMistakes: [
          { mistake: 'Calling mkdir() twice and crashing with FileExistsError the second time.', fix: 'Pass exist_ok=True so the call is safe to repeat: Path("x").mkdir(exist_ok=True).' },
          { mistake: 'Using glob() and expecting it to visit files inside subfolders too.', fix: 'Use Path(".").rglob("*.txt") for recursive search, or build a loop with iterdir().' },
        ],
        exercises: [
          {
            id: 'rw-files-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'You want every file ending in \"_raw.csv\" in the current folder. Which call is right?',
            options: [
              { id: 'a', text: 'Path(".").glob("*_raw.txt")' },
              { id: 'b', text: 'Path(".").glob("*_raw.csv")' },
              { id: 'c', text: 'Path(".").glob("*")' },
              { id: 'd', text: 'Path(".").iterdir("*_raw.csv")' },
            ],
            answer: 'b',
            hint: 'glob() takes a file-name pattern.',
            explanation: 'Path(".").glob("*_raw.csv") matches every name ending in _raw.csv inside the current folder. iterdir() takes no pattern.',
            xp: 20,
          },
          {
            id: 'rw-files-2-e2',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the missing argument so mkdir never raises FileExistsError when the folder already exists.',
            starter: 'from pathlib import Path\nPath("backup").mkdir(______=True)',
            expected: 'from pathlib import Path\nPath("backup").mkdir(exist_ok=True)',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The keyword reads like a question: is it OK that the folder already exists?',
            explanation: 'exist_ok=True tells mkdir to succeed silently when the folder is already there, which keeps scripts idempotent and safe to rerun.',
            xp: 20,
          },
          {
            id: 'rw-files-2-e3',
            type: 'write_code',
            difficulty: 'hard',
            question: 'Write a snippet that (1) creates a folder named \"output\", (2) writes \"results\" into output/results.txt, and (3) prints the file\u2019s content.',
            starter: 'from pathlib import Path\n',
            expected: 'from pathlib import Path\n\nfolder = Path("output")\nfolder.mkdir(exist_ok=True)\npath = folder / "results.txt"\npath.write_text("results")\nprint(path.read_text())',
            expectedOutput: 'results',
            hint: '(1) mkdir(exist_ok=True), (2) write_text, (3) read_text and print.',
            explanation: 'A correct solution creates the folder safely, writes inside it using Path / name, then reads it back and prints results.',
            xp: 25,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-json',
    number: 2,
    title: 'JSON Data',
    subtitle: 'Reading, writing and shaping real JSON',
    description: 'Exchange data with services and files in the format nearly every API uses.',
    lessons: [
      {
        id: 'rw-json-1',
        number: 1,
        title: 'Working with JSON',
        minutes: 8,
        objectives: [
          'Convert between Python objects and JSON text',
          'Explain which Python types map to which JSON types',
          'Produce readable, indented JSON output',
        ],
        content: [
          {
            t: 'p',
            text: 'JSON is the text format used to exchange data between programs and web services. Python\u2019s json module converts (\"serializes\") Python data into JSON text and back (\"deserializes\").',
          },
          {
            t: 'code',
            code: 'import json\n\ndata = {"name": "Ada", "years": 3}\ntext = json.dumps(data)\nprint(text)',
            output: '{"name": "Ada", "years": 3}',
          },
          {
            t: 'p',
            text: 'To go the other way, parse a JSON string into a Python dict:',
          },
          {
            t: 'code',
            code: 'parsed = json.loads(\'{"name": "Ada", "years": 3}\')\nprint(parsed["name"])',
            output: 'Ada',
          },
          {
            t: 'p',
            text: 'A few mapping rules keep you out of trouble:',
          },
          {
            t: 'list',
            items: [
              'JSON objects {...} become Python dicts',
              'JSON arrays [...] become Python lists',
              'JSON strings become Python str, numbers become int/float',
              'JSON true/false/null become Python True/False/None',
            ],
          },
          {
            t: 'p',
            text: 'Real outputs you paste into files often want to be readable. indent adds spaces so another person can scan the data:',
          },
          {
            t: 'code',
            code: 'print(json.dumps({"a": 1, "b": [1, 2]}, indent=2))',
            output: '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}',
          },
          {
            t: 'note',
            title: 'Volatile data',
            text: 'Dictionaries remember insertion order in Python, but JSON objects are officially unordered. Never rely on key order surviving a round trip through json.dumps/json.loads.',
          },
        ],
        syntax: [
          { name: 'json.dumps()', code: 'json.dumps(obj, indent=2)', desc: 'Serialize a Python object to a JSON string.' },
          { name: 'json.loads()', code: 'json.loads(text)', desc: 'Parse a JSON string into a Python object.' },
        ],
        examples: [
          {
            code: 'import json\n\nuser = {"id": 1, "active": True, "tags": ["admin"]}\nprint(json.dumps(user))\nprint(json.loads(\'"hi"\'))',
            output: '{"id": 1, "active": true, "tags": ["admin"]}\nhi',
          },
        ],
        commonMistakes: [
          { mistake: 'Mixing up dumps() and loads() and calling the wrong one.', fix: 'dumps = dump to string; loads = load from string. Think about the direction of the arrow in the name.' },
          { mistake: 'Forgetting JSON booleans are lowercase true/false and Python uses True/False.', fix: 'Let json.dumps/loads do the conversion; never hand-edit booleans in JSON text.' },
        ],
        exercises: [
          {
            id: 'rw-json-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which call turns the Python list [1, 2, 3] into the JSON text \"[1, 2, 3]\"?',
            options: [
              { id: 'a', text: 'json.loads([1, 2, 3])' },
              { id: 'b', text: 'json.dumps([1, 2, 3])' },
              { id: 'c', text: 'json.stringify([1, 2, 3])' },
              { id: 'd', text: 'json.parse([1, 2, 3])' },
            ],
            answer: 'b',
            hint: 'Think about the direction: Python object to text.',
            explanation: 'dumps() serializes Python to a JSON string. loads() would need a JSON string and returns a Python object.',
            xp: 15,
          },
          {
            id: 'rw-json-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'What does this print?',
            starter: 'import json\nx = json.loads(\'{"ok": true, "count": 5}\')\nprint(type(x).__name__)\nprint(x["ok"])',
            options: [
              { id: 'a', text: 'str\\nTrue' },
              { id: 'b', text: 'dict\\nTrue' },
              { id: 'c', text: 'dict\\ntrue' },
              { id: 'd', text: 'list\\n5' },
            ],
            answer: 'b',
            hint: 'What Python type does a JSON object become?',
            explanation: 'A JSON object deserializes to a dict, and JSON true becomes the Python boolean True. So the output is dict then True.',
            xp: 20,
          },
          {
            id: 'rw-json-1-e3',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the function so the result string is indented two spaces per level.',
            starter: 'import json\npretty = json.dumps({"a": {"b": 1}}, ______=2)',
            expected: 'import json\npretty = json.dumps({"a": {"b": 1}}, indent=2)',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The keyword controls whitespace for human readers.',
            explanation: 'Passing indent=2 makes dumps() pretty-print nested objects instead of producing one long line.',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-json-2',
        number: 2,
        title: 'JSON Files in Practice',
        minutes: 9,
        objectives: [
          'Read JSON files with json.load() and write with json.dump()',
          'Handle missing or unexpected keys gracefully',
          'Build a small JSON data manager',
        ],
        content: [
          {
            t: 'p',
            text: 'Working with whole JSON files is one step beyond strings. A config.json you read at startup is a classic example:',
          },
          {
            t: 'code',
            code: 'import json\n\nwith open("config.json", encoding="utf-8") as f:\n    config = json.load(f)\nprint(config.get("theme", "light"))',
          },
          {
            t: 'p',
            text: 'Notice the pattern: open() as a context manager for cleanup, json.load(f) to parse, and .get() with a default so a missing key does not crash the program.',
          },
          {
            t: 'p',
            text: 'Writing is the reflection:',
          },
          {
            t: 'code',
            code: 'data = {"user": "ada", "roles": ["analyst"]}\nwith open("out.json", "w", encoding="utf-8") as f:\n    json.dump(data, f, indent=2)',
          },
          {
            t: 'p',
            text: 'Real data is messy. Before indexing into a dict, check whether the key exists, or use .get():',
          },
          {
            t: 'code',
            code: 'entry = {"name": "ada"}\nprint(entry.get("email", "no email set"))  # safe\n# entry["email"]                 # this would KeyError',
            output: 'no email set',
          },
          {
            t: 'note',
            title: 'Never trust unfiltered JSON',
            text: 'JSON you load might contain anything. Treat values as data, validate them (type, length, allow-list), and never pass them straight into a shell command or a query string.',
          },
        ],
        syntax: [
          { name: 'json.load(f)', code: 'with open("c.json", encoding="utf-8") as f:\n    data = json.load(f)', desc: 'Parse a JSON file into a Python object.' },
          { name: 'json.dump(obj, f)', code: 'with open("o.json", "w", encoding="utf-8") as f:\n    json.dump(data, f, indent=2)', desc: 'Serialize a Python object to a JSON file.' },
          { name: 'dict.get(key, default)', code: 'config.get("hosts", [])', desc: 'Return a default when the key is missing.' },
        ],
        examples: [
          {
            code: 'import json\n\nscores = {"ada": 90, "lin": 75}\nwith open("scores.json", "w", encoding="utf-8") as f:\n    json.dump(scores, f)\n\nwith open("scores.json", encoding="utf-8") as f:\n    loaded = json.load(f)\nprint(loaded["ada"])',
            output: '90',
          },
        ],
        commonMistakes: [
          { mistake: 'Indexing user data directly: data["email"] and raising KeyError on a missing field.', fix: 'Use .get("email", default) or check "email" in data before indexing.' },
          { mistake: 'Forgetting "w" mode and getting json.dump(ValueError) because the file was opened read-only.', fix: 'Open for writing string explicitly: open("out.json", "w", encoding="utf-8").' },
        ],
        exercises: [
          {
            id: 'rw-json-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'config.json may or may not contain the key \"timeout\". Which line never raises?',
            options: [
              { id: 'a', text: 't = config["timeout"]' },
              { id: 'b', text: 't = config.get("timeout", 30)' },
              { id: 'c', text: 't = config.lookup("timeout")' },
              { id: 'd', text: 't = config("timeout", 30)' },
            ],
            answer: 'b',
            hint: 'Only .get() supplies a fallback value.',
            explanation: '.get(key, default) returns default when the key is absent, so the line never raises KeyError.',
            xp: 20,
          },
          {
            id: 'rw-json-2-e2',
            type: 'write_code',
            difficulty: 'hard',
            question: 'Write code that reads \"config.json\", prints the value of the \"host\" key, or prints \"localhost\" if it is missing.',
            starter: 'import json\n',
            expected: 'import json\n\nwith open("config.json", encoding="utf-8") as f:\n    config = json.load(f)\nprint(config.get("host", "localhost"))',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'Parse with json.load(f) and print with .get("host", "localhost").',
            explanation: 'The solution opens the file read-only, parses with json.load, and uses .get with a default so a missing host prints localhost.',
            xp: 25,
          },
          {
            id: 'rw-json-2-e3',
            type: 'predict',
            difficulty: 'medium',
            question: 'What does this print?',
            starter: 'import json\ndata = {"user": "ada"}\nwith open("user.json", "w", encoding="utf-8") as f:\n    json.dump(data, f)\nwith open("user.json", encoding="utf-8") as f:\n    print(json.load(f).get("user"))',
            options: [
              { id: 'a', text: 'ada' },
              { id: 'b', text: '{"user": "ada"}' },
              { id: 'c', text: 'None' },
              { id: 'd', text: 'An error because the file is open twice' },
            ],
            answer: 'a',
            hint: 'Follow the round trip: dict to file, then file back to dict.',
            explanation: 'The dict round-trips through a file, and .get("user") returns the stored value: ada.',
            xp: 20,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-csv',
    number: 3,
    title: 'CSV Data',
    subtitle: 'The csv module for tables and logs',
    description: 'Read, filter, summarize and write spreadsheet-style data with Python.',
    lessons: [
      {
        id: 'rw-csv-1',
        number: 1,
        title: 'Reading CSV Data',
        minutes: 8,
        objectives: [
          'Read CSV files with csv.reader',
          'Use DictReader for header-aware access',
          'Filter rows while streaming a file',
        ],
        content: [
          {
            t: 'p',
            text: 'CSV (comma-separated values) is the simplest tabular format \u2014 used for exports, reports and analysis. Python\u2019s csv module parses the quoting and commas for you.',
          },
          {
            t: 'code',
            code: 'import csv\n\nwith open("students.csv", encoding="utf-8") as f:\n    reader = csv.reader(f)\n    for row in reader:\n        print(row)',
            output: "['name', 'grade']\n['ada', 'A']\n['lin', 'B']",
          },
          {
            t: 'p',
            text: 'csv.reader gives back each line as a list. When a file has a header, DictReader returns dicts keyed by the header \u2014 code reads much better:',
          },
          {
            t: 'code',
            code: 'with open("students.csv", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        print(row["name"], "got", row["grade"])',
            output: 'ada got A\nlin got B',
          },
          {
            t: 'p',
            text: 'Because you loop row by row, you can filter as you read without loading the whole file into memory \u2014 important for logs with tens of thousands of lines:',
          },
          {
            t: 'code',
            code: 'with open("events.csv", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        if row["level"] == "error":\n            print(row["message"])',
          },
          {
            t: 'note',
            title: 'Low-level vs high-level readers',
            text: 'csv.reader (list rows) is ideal when many tools must share the parsing. csv.DictReader (named columns) is better when you know the header and want readable code. Both stream \u2014 they never load the whole file at once.',
          },
        ],
        syntax: [
          { name: 'csv.reader(f)', code: 'for row in csv.reader(f):\n    print(row[0])', desc: 'Parse rows as lists.' },
          { name: 'csv.DictReader(f)', code: 'for row in csv.DictReader(f):\n    print(row["name"])', desc: 'Parse rows as dicts keyed by the header.' },
        ],
        examples: [
          {
            code: 'import csv\n\nwith open("students.csv", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))\nprint(len(rows), "students")\nprint(rows[0]["name"])',
            output: '2 students\nada',
          },
        ],
        commonMistakes: [
          { mistake: 'Splitting lines on "," yourself and breaking on quoted fields that contain commas.', fix: 'Always use csv.reader/DictReader; they respect quoting ("a, b" stays one field).' },
          { mistake: 'Assuming every row has the same column order when headers vary.', fix: 'Prefer DictReader so you read by column name, not index.' },
        ],
        exercises: [
          {
            id: 'rw-csv-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which reader returns each CSV row as a dict keyed by the header row?',
            options: [
              { id: 'a', text: 'csv.reader(f)' },
              { id: 'b', text: 'csv.DictReader(f)' },
              { id: 'c', text: 'csv.rows(f)' },
              { id: 'd', text: 'csv.table(f)' },
            ],
            answer: 'b',
            hint: 'The name mentions a specific Python type.',
            explanation: 'DictReader maps the header row to keys and returns each following row as a dict.',
            xp: 15,
          },
          {
            id: 'rw-csv-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'students.csv has a header row (name,grade) and the rows ada/A and lin/B. What prints?',
            starter: 'import csv\nwith open("students.csv", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        print(row["grade"])',
            options: [
              { id: 'a', text: 'name\\ngrade' },
              { id: 'b', text: 'A\\nB' },
              { id: 'c', text: "['name', 'grade']" },
              { id: 'd', text: 'ada\\nlin' },
            ],
            answer: 'b',
            hint: 'DictReader skips the header row and reads by column name.',
            explanation: 'The header row names the columns, so iteration returns A for ada and B for lin.',
            xp: 20,
          },
          {
            id: 'rw-csv-1-e3',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the function so each row exposes columns by name.',
            starter: 'import csv\nwith open("students.csv", encoding="utf-8") as f:\n    for row in csv.______(f):\n        print(row["name"])',
            expected: 'import csv\nwith open("students.csv", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        print(row["name"])',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'Named columns come from a reader that uses the header row.',
            explanation: 'csv.DictReader keys rows by the header, letting you read row["name"] directly.',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-csv-2',
        number: 2,
        title: 'Writing & Analyzing CSVs',
        minutes: 9,
        objectives: [
          'Write rows with csv.writer and DictWriter',
          'Explain the newline="" requirement on Windows',
          'Summarize column values while reading',
        ],
        content: [
          {
            t: 'p',
            text: 'Writing CSV mirrors reading. csv.writer takes lists; DictWriter takes dicts and writes the header for you:',
          },
          {
            t: 'code',
            code: 'import csv\n\nwith open("out.csv", "w", encoding="utf-8", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["name", "grade"])\n    writer.writerow(["ada", "A"])',
          },
          {
            t: 'p',
            text: 'The newline="" argument stops Windows from inserting blank lines between rows, because csv handles line endings itself:',
          },
          {
            t: 'code',
            code: 'with open("out.csv", "w", encoding="utf-8", newline="") as f:\n    fieldnames = ["name", "grade"]\n    writer = csv.DictWriter(f, fieldnames=fieldnames)\n    writer.writeheader()\n    writer.writerow({"name": "ada", "grade": "A"})',
          },
          {
            t: 'p',
            text: 'Analyzing a CSV while streaming it is a matter of accumulating counters in the loop:',
          },
          {
            t: 'code',
            code: 'with open("events.csv", encoding="utf-8") as f:\n    counts = {}\n    for row in csv.DictReader(f):\n        level = row["level"]\n        counts[level] = counts.get(level, 0) + 1\nprint(counts)',
            output: '{"info": 12, "error": 3, "warn": 5}',
          },
          {
            t: 'note',
            title: 'Write to new files or temp files first',
            text: 'When a script rewrites a CSV it also read, prefer writing to a temporary file and then moving it into place (shutil.move). That way a crash mid-write cannot leave a half-written CSV behind.',
          },
        ],
        syntax: [
          { name: 'csv.writer(f)', code: 'writer = csv.writer(f)\nwriter.writerow(["a", 1])', desc: 'Write rows as lists.' },
          { name: 'csv.DictWriter', code: 'w = csv.DictWriter(f, fieldnames=["a","b"])\nw.writeheader()', desc: 'Write dict rows plus a header row.' },
          { name: 'newline=""', code: 'open("out.csv", "w", newline="")', desc: 'Prevent extra blank lines between rows on Windows.' },
        ],
        examples: [
          {
            code: 'import csv\n\nrows = [["name", "grade"], ["ada", "A"]]\nwith open("out.csv", "w", encoding="utf-8", newline="") as f:\n    csv.writer(f).writerows(rows)\n\nwith open("out.csv", encoding="utf-8") as f:\n    print(list(csv.reader(f)))',
            output: "[['name', 'grade'], ['ada', 'A']]",
          },
        ],
        commonMistakes: [
          { mistake: 'Opening a CSV for writing without newline="" and getting blank rows between lines on Windows.', fix: 'Always pass newline="" when opening CSV files for writing.' },
          { mistake: 'Counting with counts[level] += 1 before the key exists, causing KeyError.', fix: 'Seed with counts.get(level, 0) + 1 or initialize every key you care about first.' },
        ],
        exercises: [
          {
            id: 'rw-csv-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Why does CSV writing on Windows require newline=""?',
            options: [
              { id: 'a', text: 'To encrypt the file' },
              { id: 'b', text: 'To stop extra blank lines appearing between rows' },
              { id: 'c', text: 'To force UTF-8 encoding' },
              { id: 'd', text: 'To raise an error if the file exists' },
            ],
            answer: 'b',
            hint: 'Think about how the OS handles line endings compared with the csv module.',
            explanation: 'The csv module manages its own line endings, so Python\u2019s default newline translation would add a blank line per row. newline="" disables it.',
            xp: 20,
          },
          {
            id: 'rw-csv-2-e2',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the missing method so the file opens with a header row before any data rows.',
            starter: 'import csv\nwith open("out.csv", "w", encoding="utf-8", newline="") as f:\n    w = csv.DictWriter(f, fieldnames=["name", "grade"])\n    w.______()\n    w.writerow({"name": "ada", "grade": "A"})',
            expected: 'import csv\nwith open("out.csv", "w", encoding="utf-8", newline="") as f:\n    w = csv.DictWriter(f, fieldnames=["name", "grade"])\n    w.writeheader()\n    w.writerow({"name": "ada", "grade": "A"})',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The method writes the field names as the first row.',
            explanation: 'writeheader() writes the fieldnames tuple as the top row of the CSV.',
            xp: 20,
          },
          {
            id: 'rw-csv-2-e3',
            type: 'predict',
            difficulty: 'medium',
            question: 'events.csv has five rows with level values error, info, error, warn, error. What prints?',
            starter: 'import csv\nwith open("events.csv", encoding="utf-8") as f:\n    c = {}\n    for row in csv.DictReader(f):\n        level = row["level"]\n        c[level] = c.get(level, 0) + 1\nprint(c["error"])',
            options: [
              { id: 'a', text: '5' },
              { id: 'b', text: '1' },
              { id: 'c', text: '3' },
              { id: 'd', text: '2' },
            ],
            answer: 'c',
            hint: 'Count how many rows have level = error.',
            explanation: 'The contribution of the counter counts three error rows, so c["error"] is 3.',
            xp: 20,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-sqlite',
    number: 4,
    title: 'SQLite Databases',
    subtitle: 'Parameterized queries only',
    description: 'Store and query structured data with SQLite – always through safe parameterized queries.',
    lessons: [
      {
        id: 'rw-sqlite-1',
        number: 1,
        title: 'SQLite & Parameterized Queries',
        minutes: 9,
        objectives: [
          'Connect to a SQLite database and create tables',
          'Insert rows with placeholder parameters',
          'Explain why parameterized queries stop SQL injection',
        ],
        content: [
          {
            t: 'p',
            text: 'SQLite stores data in a single file on disk. Python ships the sqlite3 module, so there is nothing to install. A database handle comes from sqlite3.connect:',
          },
          {
            t: 'code',
            code: 'import sqlite3\nconn = sqlite3.connect("app.db")\ncur = conn.cursor()',
          },
          {
            t: 'p',
            text: 'Create a table and insert rows. Note the ? placeholders \u2014 values each go into the tuple argument:',
          },
          {
            t: 'code',
            code: 'cur.execute("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT)")\ncur.execute("INSERT INTO users (name) VALUES (?)", ("ada",))\ncur.execute("INSERT INTO users (name) VALUES (?)", ("lin",))\nconn.commit()',
          },
          {
            t: 'p',
            text: 'This is the whole point of parameterized queries: user input is data, never code. Compare the two forms below \u2014 only the first is safe:',
          },
          {
            t: 'code',
            code: '# SAFE \u2014 input is passed as a parameter\ncur.execute("SELECT * FROM users WHERE name = ?", (user_input,))\n\n# UNSAFE \u2014 input is pasted into the SQL string\n# cur.execute(f"SELECT * FROM users WHERE name = \'{user_input}\'")',
            output: '',
          },
          {
            t: 'p',
            text: 'The example marked UNSAFE is how SQL injection happens. A crafted value could change what the query does. Never build SQL by string-f-strings with user data.',
          },
          {
            t: 'note',
            title: 'PythonNexus policy',
            text: 'Only parameterized queries are taught and exercised in this academy. String-built SQL with external data is treated as a defect everywhere in the curriculum \u2014 including in the security labs.',
          },
        ],
        syntax: [
          { name: 'connect()', code: 'conn = sqlite3.connect("app.db")', desc: 'Open (or create) a database file.' },
          { name: 'execute with ?', code: 'cur.execute("INSERT INTO t (name) VALUES (?)", ("ada",))', desc: 'Run SQL with placeholders and a value tuple.' },
          { name: 'commit()', code: 'conn.commit()', desc: 'Save the changes to disk.' },
        ],
        examples: [
          {
            code: 'import sqlite3\n\nconn = sqlite3.connect("users.db")\ncur = conn.cursor()\ncur.execute("CREATE TABLE IF NOT EXISTS users (name TEXT)")\ncur.execute("INSERT INTO users (name) VALUES (?)", ("ada",))\nconn.commit()\ncur.execute("SELECT name FROM users")\nprint([r[0] for r in cur.fetchall()])\nconn.close()',
            output: "['ada']",
          },
        ],
        commonMistakes: [
          { mistake: 'Formatting user input straight into SQL with an f-string.', fix: 'Always write the SQL with ? placeholders and pass values in the execute tuple, even for known-good input.' },
          { mistake: 'Forgetting to commit() inserts, then wondering why the data vanished on restart.', fix: 'Call conn.commit() after a batch of writes, or start an explicit transaction.' },
        ],
        exercises: [
          {
            id: 'rw-sqlite-1-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Why is parameterized SQL with ? preferred over f-string SQL?',
            options: [
              { id: 'a', text: 'It runs faster on all databases' },
              { id: 'b', text: 'It prevents SQL injection by keeping data separate from the query' },
              { id: 'c', text: 'It is the only syntax SQLite accepts' },
              { id: 'd', text: 'It makes columns uppercase automatically' },
            ],
            answer: 'b',
            hint: 'Think about what happens if a value contains quote characters or SQL keywords.',
            explanation: 'Placeholders bind values as data, so a crafted input cannot change the meaning of the SQL \u2014 the definition of SQL injection defense.',
            xp: 20,
          },
          {
            id: 'rw-sqlite-1-e2',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the placeholder symbol (and matching value tuple order) for a safe insert.',
            starter: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nc.execute("INSERT INTO users (name) VALUES (___)", ("ada",))\nconn.commit()',
            expected: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nc.execute("INSERT INTO users (name) VALUES (?)", ("ada",))\nconn.commit()',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'SQLite uses a question mark as its placeholder.',
            explanation: 'The ? marks where a value is bound, and the tuple ("ada",) supplies it. This is the parameterized form that stops injection.',
            xp: 20,
          },
          {
            id: 'rw-sqlite-1-e3',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'After executing several INSERT statements, which call saves them to the file?',
            options: [
              { id: 'a', text: 'conn.close()' },
              { id: 'b', text: 'conn.commit()' },
              { id: 'c', text: 'cur.fetchall()' },
              { id: 'd', text: 'sqlite3.flush()' },
            ],
            answer: 'b',
            hint: 'Without this call the changes stay in memory.',
            explanation: 'commit() writes pending transactions to disk. close() ends the connection; processes that open the file afterwards expect committed data.',
            xp: 15,
          },
        ],
      },
      {
        id: 'rw-sqlite-2',
        number: 2,
        title: 'SQLite in Practice',
        minutes: 9,
        objectives: [
          'Query with WHERE filters using parameters',
          'Use fetchone() and fetchall() correctly',
          'Build a small parameterized CRUD loop',
        ],
        content: [
          {
            t: 'p',
            text: 'Reading data is execute + fetch. fetchone() returns the next row (or None), fetchall() returns a list of rows:',
          },
          {
            t: 'code',
            code: 'cur.execute("SELECT id, name FROM users WHERE name = ?", ("ada",))\nrow = cur.fetchone()\nprint(row)  # (1, "ada")  \u2014 or None if missing',
            output: '(1, \'ada\')',
          },
          {
            t: 'p',
            text: 'Every user-supplied value in the WHERE clause goes through a ? parameter. Here the search term is data, not SQL:',
          },
          {
            t: 'code',
            code: 'term = input("Search: ")\ncur.execute("SELECT name FROM users WHERE name LIKE ?", (f"%{term}%",))\nfor (name,) in cur.fetchall():\n    print(name)',
          },
          {
            t: 'p',
            text: 'A complete CRUD shape (Create, Read, Update, Delete) for a notes table:', 
          },
          {
            t: 'code',
            code: 'cur.execute("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, body TEXT)")\n\ncur.execute("INSERT INTO notes (body) VALUES (?)", ("buy tea",))\ncur.execute("UPDATE notes SET body = ? WHERE id = ?", ("buy coffee", 1))\ncur.execute("DELETE FROM notes WHERE id = ?", (2,))\nconn.commit()',
          },
          {
            t: 'p',
            text: 'The pattern is identical for each operation: SQL text with ?, values as a tuple, and a commit after writes.',
          },
          {
            t: 'note',
            title: 'Close connections when done',
            text: 'conn.close() releases the file lock. Combine this with commit() \u2014 and when a term or 1990s-era pattern appears in data, treat it as data, never as query text.',
          },
        ],
        syntax: [
          { name: 'fetchone()', code: 'row = cur.execute("SELECT * FROM t WHERE id = ?", (1,)).fetchone()', desc: 'Return the next row or None.' },
          { name: 'fetchall()', code: 'rows = cur.execute("SELECT name FROM t").fetchall()', desc: 'Return all remaining rows as a list of tuples.' },
          { name: 'UPDATE/DELETE', code: 'cur.execute("UPDATE t SET body = ? WHERE id = ?", (v, i))', desc: 'Modify or remove rows, always parameterized.' },
        ],
        examples: [
          {
            code: 'import sqlite3\n\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nc.execute("CREATE TABLE IF NOT EXISTS users (name TEXT)")\nc.execute("INSERT INTO users (name) VALUES (?)", ("ada",))\nconn.commit()\nc.execute("SELECT name FROM users WHERE name = ?", ("ada",))\nprint(c.fetchone()[0])\nconn.close()',
            output: 'ada',
          },
        ],
        commonMistakes: [
          { mistake: 'Calling fetchall() twice and getting an empty list the second time.', fix: 'A cursor advances; capture the results once. Use a fresh cursor/query if you need the data again.' },
          { mistake: 'Comparing numbers that arrive as strings from input() against an INTEGER column.', fix: 'Convert with int() before comparing, or parameterize and let SQLite compare correctly.' },
        ],
        exercises: [
          {
            id: 'rw-sqlite-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'The query returns rows, and you need just the first one (or None). Which call?',
            options: [
              { id: 'a', text: 'cur.fetchone()' },
              { id: 'b', text: 'cur.fetchmany(0)' },
              { id: 'c', text: 'cur.fetchall()[0]' },
              { id: 'd', text: 'cur.one()' },
            ],
            answer: 'a',
            hint: 'One row, handled safely even when nothing matches.',
            explanation: 'fetchone() returns the next row or None, which is the natural way to handle "at most one result".',
            xp: 20,
          },
          {
            id: 'rw-sqlite-2-e2',
            type: 'fill_in',
            difficulty: 'hard',
            question: 'Fill in the placeholder used for the LIKE pattern so the search term is passed safely as data.',
            starter: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nterm = "ada"\nc.execute("SELECT name FROM users WHERE name LIKE ?", ("%______%",))',
            expected: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nterm = "ada"\nc.execute("SELECT name FROM users WHERE name LIKE ?", ("%{term}%",))',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The pattern string is built outside the SQL and then bound.',
            explanation: 'f"%{term}%" builds the LIKE pattern as a Python string, and ? still carries it as data \u2014 the value never becomes SQL.',
            xp: 25,
          },
          {
            id: 'rw-sqlite-2-e3',
            type: 'write_code',
            difficulty: 'hard',
            question: 'Write a snippet that counts rows in the users table whose name equals a variable name_v, using a parameterized query, and prints the count.',
            starter: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nname_v = "ada"\n',
            expected: 'import sqlite3\nconn = sqlite3.connect("app.db")\nc = conn.cursor()\nname_v = "ada"\nrow = c.execute("SELECT COUNT(*) FROM users WHERE name = ?", (name_v,)).fetchone()\nprint(row[0])',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'COUNT(*) returns one row with one number; bind name_v via a ? placeholder.',
            explanation: 'SELECT COUNT(*) with a ? placeholder returns one row, and row[0] is the count \u2014 fully parameterized and injection-safe.',
            xp: 25,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-cli',
    number: 5,
    title: 'Command-Line Tools',
    subtitle: 'sys.argv and argparse',
    description: 'Turn scripts into real command-line tools that accept arguments and flags.',
    lessons: [
      {
        id: 'rw-cli-1',
        number: 1,
        title: 'Command-Line Arguments',
        minutes: 8,
        objectives: [
          'Read arguments with sys.argv',
          'Convert string arguments to numbers',
          'Build a small argument-driven tool',
        ],
        content: [
          {
            t: 'p',
            text: 'Most real Python tools are run from a terminal with arguments, like python report.py logs/ --format json. The sys.argv list holds everything typed after the script name:',
          },
          {
            t: 'code',
            code: 'import sys\nprint(sys.argv)',
          },
          {
            t: 'p',
            text: 'Run as python tool.py a b --count 3, and sys.argv is:',
          },
          {
            t: 'code',
            code: "['tool.py', 'a', 'b', '--count', '3']",
          },
          {
            t: 'p',
            text: 'Element 0 is always the script name, so user arguments start at index 1. And everything arrives as a string \u2014 numbers need converting:',
          },
          {
            t: 'code',
            code: 'import sys\nname = sys.argv[1] if len(sys.argv) > 1 else "world"\nprint(f"Hello, {name}!")',
            output: 'Hello, ada!',
          },
          {
            t: 'code',
            code: 'import sys\ntry:\n    n = int(sys.argv[1])\nexcept (IndexError, ValueError):\n    n = 1\nprint(n * 2)',
          },
          {
            t: 'note',
            title: 'Validate everything a human can type',
            text: 'Arguments come from a keyboard. Guard against missing ones (IndexError), wrong types (ValueError) and bad values, then fall back or print a helpful message rather than a traceback.',
          },
        ],
        syntax: [
          { name: 'sys.argv', code: 'args = sys.argv[1:]', desc: 'The list of command-line arguments (excluding the script name).' },
          { name: 'int() conversion', code: 'count = int(sys.argv[1])', desc: 'Convert a numeric argument string to an integer.' },
        ],
        examples: [
          {
            code: 'import sys\n\nargs = sys.argv[1:]\nif not args:\n    print("No arguments given")\nelse:\n    print(len(args), "argument(s):", " ".join(args))',
            output: '3 argument(s): a b --count',
          },
        ],
        commonMistakes: [
          { mistake: 'Using sys.argv[1] without checking length, crashing on IndexError when the user passes nothing.', fix: 'Guard with len(sys.argv) > n or wrap the access in try/except IndexError.' },
          { mistake: 'Forgetting arguments are strings, then doing math on "3" and mixing types or printing concatenations.', fix: 'Convert with int()/float() explicitly and validate the result.' },
        ],
        exercises: [
          {
            id: 'rw-cli-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'You run python tool.py alice. What is the value of sys.argv[1]?',
            options: [
              { id: 'a', text: 'python' },
              { id: 'b', text: 'tool.py' },
              { id: 'c', text: 'alice' },
              { id: 'd', text: '[alice]' },
            ],
            answer: 'c',
            hint: 'Index 0 is the script path; user arguments start at index 1.',
            explanation: 'sys.argv[0] is "tool.py" and sys.argv[1] is the first user argument: "alice".',
            xp: 15,
          },
          {
            id: 'rw-cli-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'python add.py 4 6 runs this script. What prints?',
            starter: 'import sys\nargs = sys.argv[1:]\ntotal = sum(int(a) for a in args)\nprint(total)',
            options: [
              { id: 'a', text: '4 6' },
              { id: 'b', text: '46' },
              { id: 'c', text: '10' },
              { id: 'd', text: 'An error' },
            ],
            answer: 'c',
            hint: 'Each argument string is converted to int, then summed.',
            explanation: "int(\"4\") + int(\"6\") is 10, so print(total) outputs 10.",
            xp: 20,
          },
          {
            id: 'rw-cli-1-e3',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the slicing expression that captures all user arguments (everything after the script name).',
            starter: 'import sys\nargs = sys.argv______()',
            expected: 'import sys\nargs = sys.argv[1:]',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'You want every item except the first one.',
            explanation: 'sys.argv[1:] is everything after the script name, which is exactly the user-supplied arguments.',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-cli-2',
        number: 2,
        title: 'argparse for Real Tools',
        minutes: 9,
        objectives: [
          'Define positional and optional arguments with argparse',
          'Generate help text and typed values automatically',
          'Convert a sys.argv script into an argparse tool',
        ],
        content: [
          {
            t: 'p',
            text: 'Once a script grows several flags, argparse replaces the manual sys.argv parsing \u2014 it validates types, generates --help and writes clean usage messages.',
          },
          {
            t: 'code',
            code: 'import argparse\n\nparser = argparse.ArgumentParser(prog="report")\nparser.add_argument("folder", help="folder to scan")\nparser.add_argument("--format", default="txt", help="output format")\nparser.add_argument("--verbose", action="store_true")\nargs = parser.parse_args()\n\nprint(args.folder, args.format, args.verbose)',
          },
          {
            t: 'p',
            text: 'Positional arguments (folder) are required; optionals (--format, --verbose) have defaults. Call it with --help and argparse writes a usage screen for free:',
          },
          {
            t: 'code',
            code: 'python report.py --help\npython report.py logs --format json --verbose',
            output: 'logs json True',
          },
          {
            t: 'p',
            text: 'Type conversions happen at parse time. Declare type=int and invalid input raises a clean error instead of a traceback:',
          },
          {
            t: 'code',
            code: 'parser.add_argument("--level", type=int, default=3)\nargs = parser.parse_args()\nprint(args.level + 1)',
          },
          {
            t: 'note',
            title: 'Help text is documentation',
            text: 'Write helpful help= strings for every argument. A tool whose --help reads well is used correctly; a tool with bare flags is used wrongly.',
          },
        ],
        syntax: [
          { name: 'ArgumentParser', code: 'parser = argparse.ArgumentParser(prog="tool")', desc: 'Create a parser for a named tool.' },
          { name: 'add_argument', code: 'parser.add_argument("folder")\nparser.add_argument("--format", default="txt")', desc: 'Declare a positional and an optional flag.' },
          { name: 'parse_args', code: 'args = parser.parse_args()', desc: 'Parse sys.argv into typed attributes.' },
        ],
        examples: [
          {
            code: 'import argparse\n\np = argparse.ArgumentParser(prog="greet")\np.add_argument("name")\np.add_argument("--times", type=int, default=1)\na = p.parse_args()\nprint((a.name + "\\n") * a.times, end="")',
            output: 'ada\nada',
          },
        ],
        commonMistakes: [
          { mistake: 'Hand-writing option parsing with sys.argv and breaking on flags, --foo=value and quoting.', fix: 'Use argparse \u2014 it handles flags, equals-sign values and quoting consistently.' },
          { mistake: 'Forgetting type=int and then comparing the flag to a number, which never matches because it is a string.', fix: 'Declare type=int on numeric flags so args.level is already an int.' },
        ],
        exercises: [
          {
            id: 'rw-cli-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Which parser.add_argument line makes --level a required integer?',
            options: [
              { id: 'a', text: 'parser.add_argument("--level", type=int)' },
              { id: 'b', text: 'parser.add_argument("level", type=str)' },
              { id: 'c', text: 'parser.add_argument("--level", type=int, default=1)' },
              { id: 'd', text: 'parser.add_argument("--level = int")' },
            ],
            answer: 'a',
            hint: 'Required arguments have no default, and ints need type=int.',
            explanation: 'Without a default, an option is required; type=int makes parse-time conversion raise clean errors for non-numbers.',
            xp: 20,
          },
          {
            id: 'rw-cli-2-e2',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the missing method that parses argv and returns the namespace.',
            starter: 'import argparse\np = argparse.ArgumentParser()\np.add_argument("base", type=int)\nargs = p.______()',
            expected: 'import argparse\np = argparse.ArgumentParser()\np.add_argument("base", type=int)\nargs = p.parse_args()',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'The phrase mirrors "parse the arguments".',
            explanation: 'parse_args() reads sys.argv, applies declared types/defaults, and returns a namespace whose attributes you read as args.base.',
            xp: 20,
          },
          {
            id: 'rw-cli-2-e3',
            type: 'predict',
            difficulty: 'hard',
            question: 'The parser declares parser.add_argument("--limit", type=int, default=5). The user runs python tool.py --limit abc. What happens?',
            options: [
              { id: 'a', text: 'args.limit becomes "abc"' },
              { id: 'b', text: 'argparse prints a usage error and the program stops' },
              { id: 'c', text: 'args.limit becomes 5' },
              { id: 'd', text: 'Python raises ZeroDivisionError' },
            ],
            answer: 'b',
            hint: 'type=int values that fail conversion are reported at parse time.',
            explanation: 'argparse tries int("abc"), fails, and exits with a usage error instead of letting the buggy value reach your code \u2014 a key advantage over manual parsing.',
            xp: 25,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-env',
    number: 6,
    title: 'Environment & Config',
    subtitle: 'Environment variables and secrets',
    description: 'Configure tools without hard-coding values, and keep secrets out of source code.',
    lessons: [
      {
        id: 'rw-env-1',
        number: 1,
        title: 'Environment Variables',
        minutes: 8,
        objectives: [
          'Read environment variables with os.environ',
          'Provide sensible defaults with os.getenv',
          'Explain why configuration does not belong in code',
        ],
        content: [
          {
            t: 'p',
            text: 'Environment variables are key/value pairs set outside your program \u2014 by the shell, a system service, or a container. Reading them is the standard way to configure a deployment without editing code:',
          },
          {
            t: 'code',
            code: 'import os\n\nprint(os.environ.get("USERNAME"))',
          },
          {
            t: 'p',
            text: 'Prefer os.getenv(name, default) so a missing variable never crashes the script:',
          },
          {
            t: 'code',
            code: 'mode = os.getenv("APP_MODE", "development")\nhost = os.getenv("DB_HOST", "localhost")\nprint(mode, host)',
            output: 'development localhost',
          },
          {
            t: 'p',
            text: 'Boolean-ish checks deserve care \u2014 "false" is a non-empty string, and in Python that is truthy:',
          },
          {
            t: 'code',
            code: 'raw = os.getenv("DEBUG", "0")\ndebug = raw.lower() in {"1", "true", "yes"}\nprint(debug)',
          },
          {
            t: 'note',
            title: 'Never hard-code secrets',
            text: 'A database password hard-coded in a script ends up in every copy of the source and in every git history. Read credentials from environment variables (or a secrets store), never from the code.',
          },
        ],
        syntax: [
          { name: 'os.getenv', code: 'value = os.getenv("KEY", "fallback")', desc: 'Read an environment variable with a default.' },
          { name: 'os.environ', code: 'if "KEY" in os.environ: …', desc: 'Check whether a variable exists.' },
        ],
        examples: [
          {
            code: 'import os\n\nport = os.getenv("APP_PORT", "8080")\nprint("binding on", port)',
            output: 'binding on 8080',
          },
        ],
        commonMistakes: [
          { mistake: 'Reading os.environ["KEY"] directly and raising KeyError on machines without that variable.', fix: 'Use os.getenv("KEY", default) or check "KEY" in os.environ first.' },
          { mistake: 'Treating the string "false" from an env var as a false value.', fix: 'Compare lowered values against {"1","true","yes"} instead of trusting truthiness.' },
        ],
        exercises: [
          {
            id: 'rw-env-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which line reads the env var \"LOG_LEVEL\" and defaults to \"info\" safely?',
            options: [
              { id: 'a', text: 'level = os.environ["LOG_LEVEL"] or "info"' },
              { id: 'b', text: 'level = os.getenv("LOG_LEVEL", "info")' },
              { id: 'c', text: 'level = os.environ.getvalue("LOG_LEVEL")' },
              { id: 'd', text: 'level = os.env("LOG_LEVEL")' },
            ],
            answer: 'b',
            hint: 'The name says it all: get environment value with a fallback.',
            explanation: 'os.getenv(name, default) returns default when the variable is not set, which avoids KeyError entirely.',
            xp: 15,
          },
          {
            id: 'rw-env-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'DEBUG is exported as the string "false". What prints?',
            starter: 'import os\ndebug = bool(os.getenv("DEBUG", ""))\nprint(debug)',
            options: [
              { id: 'a', text: 'False' },
              { id: 'b', text: 'True' },
              { id: 'c', text: '"false"' },
              { id: 'd', text: 'An error' },
            ],
            answer: 'b',
            hint: 'Any non-empty string is truthy in Python — including the word "false".',
            explanation: 'bool("false") is True, because only the empty string (and a few others) are falsy. This is exactly why you parse flags explicitly.',
            xp: 20,
          },
          {
            id: 'rw-env-1-e3',
            type: 'fill_in',
            difficulty: 'easy',
            question: 'Fill in the function call reading \"APP_PORT\" with fallback \"8080\".',
            starter: 'import os\nport = os.______("APP_PORT", "8080")',
            expected: 'import os\nport = os.getenv("APP_PORT", "8080")',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'get + environment value',
            explanation: 'os.getenv("APP_PORT", "8080") returns the variable or the default string "8080".',
            xp: 15,
          },
        ],
      },
      {
        id: 'rw-env-2',
        number: 2,
        title: 'Config & Secrets Best Practice',
        minutes: 8,
        objectives: [
          'Separate configuration from code',
          'Keep secrets out of repositories',
          'Apply the principle of least privilege to tooling',
        ],
        content: [
          {
            t: 'p',
            text: 'Configuration that lives in code forces a redeploy for every small change. The professional pattern is a recorded set of inputs \u2014 environment variables, a local .env-style file that is never committed, or a config file read at startup:',
          },
          {
            t: 'code',
            code: 'import os\nimport json\n\nport = os.getenv("APP_PORT", "8080")\nwith open("config.json", encoding="utf-8") as f:\n    settings = json.load(f)\nprint(port, settings.get("region", "local"))',
          },
          {
            t: 'p',
            text: 'Secrets deserve three rules:',
          },
          {
            t: 'list',
            items: [
              'Never type a password or API token into source code',
              'Use environment variables or a secrets manager at runtime',
              'Keep credential files out of version control (see .gitignore)',
            ],
          },
          {
            t: 'code',
            code: '# .gitignore (kept in the repo)\n.env\n*.key\nsecrets.json',
          },
          {
            t: 'p',
            text: 'Least privilege applies to automation as much as people. A log parser does not need database credentials; a reporting script does not need write access to a whole disk:',
          },
          {
            t: 'list',
            items: [
              'Grant the narrowest permission set the task needs',
              'Prefer read-only where possible',
              'Rotate credentials when a scope grows or a tool is retired',
            ],
          },
          {
            t: 'note',
            title: 'Leaked secrets cannot be un-leaked',
            text: 'Once a token is in a public repo or external log, assume it is compromised and rotate it. Prevention (git history checks, protection rules) beats clean-up.',
          },
        ],
        syntax: [
          { name: '.gitignore', code: '.env\n*.key', desc: 'Exclude secret files from version control.' },
          { name: 'Config at startup', code: 'settings = json.load(open("config.json"))', desc: 'Read non-secret configuration from a file.' },
        ],
        examples: [
          {
            code: 'import os\n\napi = os.getenv("API_TOKEN")\nif not api:\n    print("API_TOKEN not set \u2014 refusing to start")\nelse:\n    print("starting with a provided token")',
            output: 'API_TOKEN not set \u2014 refusing to start',
          },
        ],
        commonMistakes: [
          { mistake: 'Committing secrets and only removing them later while they stay in git history.', fix: 'Prevent the commit (protection rules / secret scanning) and rotate anything that slipped through.' },
          { mistake: 'One script holding access to everything because "it might need it later".', fix: 'Scope permissions to the script\u2019s actual job and add more only when the job changes.' },
        ],
        exercises: [
          {
            id: 'rw-env-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'A friend committed a file with an API key to a repository. What is the correct first step?',
            options: [
              { id: 'a', text: 'Nothing \u2014 it is committed, so it is safe' },
              { id: 'b', text: 'Delete the file in the next commit and rotate the key' },
              { id: 'c', text: 'Rename the key string slightly' },
              { id: 'd', text: 'Remove the file from disk locally' },
            ],
            answer: 'b',
            hint: 'Assume anything in history is exposed forever.',
            explanation: 'The key is already exposed in history; the fix is to rotate the credential and remove it going forward.',
            xp: 20,
          },
          {
            id: 'rw-env-2-e2',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which is the best home for a database password used at runtime?',
            options: [
              { id: 'a', text: 'A constant at the top of the script' },
              { id: 'b', text: 'An environment variable or secrets manager' },
              { id: 'c', text: 'A file named passwords.txt in the repo' },
              { id: 'd', text: 'The README, for visibility' },
            ],
            answer: 'b',
            hint: 'Separate secrets from source code and version control.',
            explanation: 'Environment variables or a secrets manager keep credentials out of code and history, and let deployments vary by environment.',
            xp: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-regex',
    number: 7,
    title: 'Regular Expressions',
    subtitle: 'The re module',
    description: 'Search, extract and replace text patterns \u2014 essential for log analysis and data cleaning.',
    lessons: [
      {
        id: 'rw-regex-1',
        number: 1,
        title: 'Regex Essentials',
        minutes: 9,
        objectives: [
          'Use re.search, re.match and re.findall',
          'Build patterns with classes, quantifiers and anchors',
          'Use raw strings for patterns',
        ],
        content: [
          {
            t: 'p',
            text: 'Regular expressions describe a pattern of characters. Python\u2019s re module applies that pattern to text. Patterns are written as raw strings (r"...") so backslashes stay literal:',
          },
          {
            t: 'code',
            code: 'import re\n\nlog = "user ada logged in"\nif re.search(r"logged in", log):\n    print("login event found")',
            output: 'login event found',
          },
          {
            t: 'list',
            items: [
              're.search(pattern, text) \u2014 find the pattern anywhere',
              're.match(pattern, text) \u2014 match only at the start',
              're.findall(pattern, text) \u2014 return every match as a list',
            ],
          },
          {
            t: 'p',
            text: 'Building blocks: character classes [abc], ranges [0-9], shortcuts \\d (digit) and \\s (whitespace), quantifiers + (one or more) and * (zero or more), and the anchors ^ (start) and $ (end):',
          },
          {
            t: 'code',
            code: 'print(re.findall(r"\\d+", "orders: 3, 14, and 271"))',
            output: '[\'3\', \'14\', \'271\']',
          },
          {
            t: 'code',
            code: 'print(re.match(r"^admin", "admin panel"))\nprint(re.match(r"^admin", "the admin panel"))',
            output: '<re.Match object; span=(0, 5), match=\'admin\'>\nNone',
          },
          {
            t: 'note',
            title: 'Raw strings matter',
            text: 'r"\\d" is a two-character pattern (backslash, d). A normal string "\\d" is Python\u2019s escape for d \u2014 wrong. When a pattern contains a backslash, always use an r-string.',
          },
        ],
        syntax: [
          { name: 're.search', code: 're.search(r"[0-9]+", text)', desc: 'Return the first match anywhere in the text.' },
          { name: 're.findall', code: 're.findall(r"\\w+@example\\w*", text)', desc: 'Return all non-overlapping matches.' },
          { name: 'Character classes', code: 're.findall(r"[A-Za-z]+", text)', desc: 'Match any character in a set.' },
        ],
        examples: [
          {
            code: 'import re\n\ntext = "server restarted at 08:42, then at 09:15"\nprint(re.findall(r"\\d{2}:\\d{2}", text))',
            output: "['08:42', '09:15']",
          },
        ],
        commonMistakes: [
          { mistake: 'Forgetting the r prefix and having "\\d" interpreted by Python before regex sees it.', fix: 'Write patterns as raw strings: r"\\d+" keeps backslashes intact.' },
          { mistake: 'Expecting re.match to search anywhere.', fix: 're.match anchors at the start; use re.search for "find anywhere".' },
        ],
        exercises: [
          {
            id: 'rw-regex-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which function returns a list of every pattern occurrence in the text?',
            options: [
              { id: 'a', text: 're.match' },
              { id: 'b', text: 're.findall' },
              { id: 'c', text: 're.search' },
              { id: 'd', text: 're.locate' },
            ],
            answer: 'b',
            hint: 'The name suggests finding all the matches.',
            explanation: 're.findall returns a list of every non-overlapping match; search and match return a single Match object at most.',
            xp: 15,
          },
          {
            id: 'rw-regex-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'What does this print?',
            starter: 'import re\nprint(re.findall(r"h+", "h hello hh"))',
            options: [
              { id: 'a', text: '["h", "h", "hh"]' },
              { id: 'b', text: '["h", "hh"]' },
              { id: 'c', text: '["hello", "hh"]' },
              { id: 'd', text: '["hh"]' },
            ],
            answer: 'a',
            hint: 'Each separate run of one-or-more h characters is its own match.',
            explanation: 'findall returns every match in order: the leading "h", the "h" in "hello" (the run stops at "e"), and the final "hh". So the list is ["h", "h", "hh"].',
            xp: 20,
          },
          {
            id: 'rw-regex-1-e3',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the raw pattern that captures every group of one-or-more digits from the text.',
            starter: 'import re\nnumbers = re.findall(r"______+", "items: 7, 42, 1000")',
            expected: 'import re\nnumbers = re.findall(r"\\d+", "items: 7, 42, 1000")',
            expectedOutput: '',
            runnableOnly: false,
            hint: '\\d is the digit shortcut; + means one or more.',
            explanation: 'r"\\d+" matches every run of digits: "7", "42", "1000".',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-regex-2',
        number: 2,
        title: 'Regex in Practice',
        minutes: 9,
        objectives: [
          'Extract data with capture groups',
          'Replace text with re.sub',
          'Parse lines from a log file',
        ],
        content: [
          {
            t: 'p',
            text: 'Parentheses create capture groups \u2014 the parts of a match you want to pull out and reuse:',
          },
          {
            t: 'code',
            code: 'import re\n\nline = "2026-09-25 08:42 ERROR failed login for ada"\nm = re.search(r"(\\d{4}-\\d{2}-\\d{2}) (\\d{2}:\\d{2}) (\\w+)", line)\nprint(m.group(1), m.group(2), m.group(3))',
            output: '2026-09-25 08:42 ERROR',
          },
          {
            t: 'p',
            text: 're.sub replaces matched text:',
          },
          {
            t: 'code',
            code: 'clean = re.sub(r"\\s+", " ", "too   many    spaces")\nprint(clean)',
            output: 'too many spaces',
          },
          {
            t: 'p',
            text: 'A real parsing loop reads a log line by line, applies a compiled pattern, and records hits. Compiling once with re.compile makes the loop fast:',
          },
          {
            t: 'code',
            code: 'pattern = re.compile(r"Failed password for (\\w+) from (\\d+\\.\\d+\\.\\d+\\.\\d+)")\nfor line in open("auth.log", encoding="utf-8"):\n    m = pattern.search(line)\n    if m:\n        print(m.group(1), "from", m.group(2))',
            output: 'root from 203.0.113.5\nanalyst from 198.51.100.77',
          },
          {
            t: 'note',
            title: 'Validate, and keep patterns simple',
            text: 'Regexes are powerful but brittle against surprising input. For security work, prefer widely accepted patterns, test against example lines, and always layer real validation on top where it matters.',
          },
        ],
        syntax: [
          { name: 'Capture groups', code: 'm = re.search(r"id=(\\d+)", text)\nm.group(1)', desc: 'Extract the portion inside parentheses.' },
          { name: 're.sub', code: 're.sub(r"\\d{4}", "****", text)', desc: 'Replace every match with a replacement string.' },
          { name: 're.compile', code: 'pat = re.compile(r"…")\npat.findall(text)', desc: 'Reuse a pattern object.' },
        ],
        examples: [
          {
            code: 'import re\n\nip = "server at 192.168.1.23"\nm = re.search(r"(\\d+\\.\\d+\\.\\d+\\.\\d+)", ip)\nprint(m.group(1))',
            output: '192.168.1.23',
          },
        ],
        commonMistakes: [
          { mistake: 'Calling .group(1) when the pattern had no capturing group or the match was None.', fix: 'Guard with `if m:` and count your parentheses before indexing groups.' },
          { mistake: 'Re-compiling the same pattern inside a huge loop.', fix: 'Compile once before the loop with re.compile and reuse it.' },
        ],
        exercises: [
          {
            id: 'rw-regex-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Pattern r"user=(\\w+)" runs against "user=ada session=4". What does m.group(1) give?',
            options: [
              { id: 'a', text: '"user=ada"' },
              { id: 'b', text: '"ada"' },
              { id: 'c', text: '"session"' },
              { id: 'd', text: '"4"' },
            ],
            answer: 'b',
            hint: 'The parentheses define what group 1 captures.',
            explanation: 'Group 1 is the \\w+ inside the parentheses, which captures "ada".',
            xp: 20,
          },
          {
            id: 'rw-regex-2-e2',
            type: 'fill_in',
            difficulty: 'medium',
            question: 'Fill in the function and pattern so repeated whitespace becomes one space.',
            starter: 'import re\nclean = re.______(r"\\s+", " ", "a   b")',
            expected: 'import re\nclean = re.sub(r"\\s+", " ", "a   b")',
            expectedOutput: '',
            runnableOnly: false,
            hint: 'sub stands for substitute.',
            explanation: 're.sub(pattern, replacement, text) replaces every whitespace run with one space, giving "a b".',
            xp: 20,
          },
          {
            id: 'rw-regex-2-e3',
            type: 'predict',
            difficulty: 'medium',
            question: 'What does this print?',
            starter: 'import re\nprint(re.sub(r"[0-9]", "#", "plan 9 from 1986"))',
            options: [
              { id: 'a', text: '"plan # from ####"' },
              { id: 'b', text: '"plan 9 from #"' },
              { id: 'c', text: '"plan#from#"'},
              { id: 'd', text: '"plan # from ###"' },
            ],
            answer: 'a',
            hint: 'Every single digit character is replaced, not the whole words.',
            explanation: 'Each digit becomes # individually: "9" -> #, and "1986" -> four # signs, giving "plan # from ####".',
            xp: 20,
          },
        ],
      },
    ],
  },
  {
    id: 'rw-net',
    number: 8,
    title: 'Local Networking',
    subtitle: 'ipaddress, sockets and HTTP',
    description: 'Understand IPs, addresses, and tiny local servers \u2014 strictly on your own machine.',
    lessons: [
      {
        id: 'rw-net-1',
        number: 1,
        title: 'IP Addresses',
        minutes: 8,
        objectives: [
          'Represent IP addresses with the ipaddress module',
          'Validate addresses and understand loopback',
          'Explain why this academy only inspects local traffic',
        ],
        content: [
          {
            t: 'p',
            text: 'The ipaddress module models IPv4/IPv6 addresses and networks so you can validate and reason about them:',
          },
          {
            t: 'code',
            code: 'import ipaddress\n\nip = ipaddress.ip_address("192.168.1.10")\nprint(ip)\nprint(ip.is_private)\nprint(ip.is_loopback)',
            output: '192.168.1.10\nTrue\nFalse',
          },
          {
            t: 'p',
            text: 'Loopback (127.0.0.1, "localhost") is your own machine. is_loopback tells it apart from other addresses:',
          },
          {
            t: 'code',
            code: 'print(ipaddress.ip_address("127.0.0.1").is_loopback)\nprint(ipaddress.ip_address("203.0.113.5").is_global)',
            output: 'True\nTrue',
          },
          {
            t: 'p',
            text: 'ip_interface pairs an address with a mask so you can compute the network it belongs to:',
          },
          {
            t: 'code',
            code: 'net = ipaddress.ip_interface("192.168.1.10/24")\nprint(net.network)',
            output: '192.168.1.0/24',
          },
          {
            t: 'p',
            text: 'A string that is not a valid address raises ValueError \u2014 the module does the validating for you:',
          },
          {
            t: 'code',
            code: 'for value in ["10.0.0.1", "999.1.1.1"]:\n    try:\n        print(ipaddress.ip_address(value))\n    except ValueError:\n        print("invalid:", value)',
            output: '10.0.0.1\ninvalid: 999.1.1.1',
          },
          {
            t: 'note',
            title: 'Learning on your own machine only',
            text: 'Every network exercise in this academy runs against localhost, private documentation ranges, or sample data. Inspecting or probing systems you do not own is unauthorized access \u2014 outside this lab it can be illegal.',
          },
        ],
        syntax: [
          { name: 'ip_address', code: 'ip = ipaddress.ip_address("127.0.0.1")', desc: 'Parse and validate an IP string.' },
          { name: 'Properties', code: 'ip.is_private / ip.is_loopback / ip.is_global', desc: 'Ask an address about its role.' },
          { name: 'ip_interface', code: 'n = ipaddress.ip_interface("192.168.1.10/24")\nn.network', desc: 'Compute the network of an address with a mask.' },
        ],
        examples: [
          {
            code: 'import ipaddress\n\nfor host in ["127.0.0.1", "24.199.80.1"]:\n    ip = ipaddress.ip_address(host)\n    print(host, "loopback" if ip.is_loopback else "other")',
            output: '127.0.0.1 loopback\n24.199.80.1 other',
          },
        ],
        commonMistakes: [
          { mistake: 'Comparing "127.0.0.1" with substrings when checking loopback.', fix: 'Parse with ipaddress and use is_loopback \u2014 robust and readable.' },
          { mistake: 'Forgetting that an invalid string raises ValueError.', fix: 'wrap parsing in try/except ValueError or validate before converting.' },
        ],
        exercises: [
          {
            id: 'rw-net-1-e1',
            type: 'multiple_choice',
            difficulty: 'easy',
            question: 'Which attribute tells you an address is your own machine\u2019s localhost?',
            options: [
              { id: 'a', text: 'is_loopback' },
              { id: 'b', text: 'is_internet' },
              { id: 'c', text: 'is_global' },
              { id: 'd', text: 'is_docker' },
            ],
            answer: 'a',
            hint: 'Loopback = traffic that never leaves your machine.',
            explanation: 'is_loopback is True for 127.0.0.0/8 addresses — the machine talking to itself.',
            xp: 15,
          },
          {
            id: 'rw-net-1-e2',
            type: 'predict',
            difficulty: 'medium',
            question: 'What does this print?',
            starter: 'import ipaddress\nprint(ipaddress.ip_interface("10.0.0.5/24").network)',
            options: [
              { id: 'a', text: '"10.0.0.0/24"' },
              { id: 'b', text: '"10.0.0.5/24"' },
              { id: 'c', text: '"10.0.0.24"' },
              { id: 'd', text: '[10, 0, 0, 5]' },
            ],
            answer: 'a',
            hint: 'A /24 mask zeros out the last octet of the address.',
            explanation: 'With a /24 mask the network is the first three octets followed by 0: 10.0.0.0/24.',
            xp: 20,
          },
          {
            id: 'rw-net-1-e3',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Why does this academy only work with localhost, documentation ranges and sample data?',
            options: [
              { id: 'a', text: 'Because the network tools are too slow otherwise' },
              { id: 'b', text: 'To keep learning on machines you own and avoid unauthorized access' },
              { id: 'c', text: 'Because public IPs do not exist' },
              { id: 'd', text: 'To reduce typing' },
            ],
            answer: 'b',
            hint: 'Think about ownership, consent and the law.',
            explanation: 'Probing systems you do not own is unauthorized access and can be illegal. The academy keeps every exercise on your own machine or synthetic data.',
            xp: 20,
          },
        ],
      },
      {
        id: 'rw-net-2',
        number: 2,
        title: 'Sockets & HTTP Locally',
        minutes: 9,
        objectives: [
          'Explain what a socket is',
          'Connect to a service on localhost',
          'Fetch local data with urllib',
        ],
        content: [
          {
            t: 'p',
            text: 'A socket is an endpoint of a network connection \u2014 a process on one machine talking to a process on another (or the same) machine. Python\u2019s socket module is the raw interface:',
          },
          {
            t: 'code',
            code: 'import socket\n\nname = socket.gethostname()\nprint(name)\nprint(socket.gethostbyname("localhost"))',
            output: 'my-pc\n127.0.0.1',
          },
          {
            t: 'p',
            text: 'Connecting to a service means pairing an address and a port. This connects to a service on your own machine:',
          },
          {
            t: 'code',
            code: 'with socket.create_connection(("127.0.0.1", 8000), timeout=2) as sock:\n    print(sock.recv(64))',
          },
          {
            t: 'p',
            text: 'Higher up the stack, urllib fetches HTTP. For local development you often request a server running on localhost:',
          },
          {
            t: 'code',
            code: 'from urllib.request import urlopen\nwith urlopen("http://127.0.0.1:8000/health", timeout=3) as r:\n    print(r.status)\n    print(r.read().decode("utf-8"))',
          },
          {
            t: 'p',
            text: 'The tiny server you practice against should bind to localhost (127.0.0.1), meaning only your machine can reach it \u2014 never 0.0.0.0 unless you truly want the machine exposed:',
          },
          {
            t: 'code',
            code: 'from http.server import HTTPServer, SimpleHTTPRequestHandler\nserver = HTTPServer(("127.0.0.1", 8000), SimpleHTTPRequestHandler)\nprint("serving on localhost:8000 ...")\nserver.serve_forever()',
            output: 'serving on localhost:8000 ...',
          },
          {
            t: 'note',
            title: 'Localhost only',
            text: 'Bind demo servers to 127.0.0.1 and set short timeouts. After a session, stop the server \u2014 an open listener is a listening attack surface, even on your own machine.',
          },
        ],
        syntax: [
          { name: 'create_connection', code: 'sock = socket.create_connection(("127.0.0.1", 8000), timeout=2)', desc: 'Connect to an address+port with a timeout.' },
          { name: 'urlopen', code: 'urlopen("http://127.0.0.1:8000/health", timeout=3)', desc: 'Fetch a URL, local or remote (use short timeouts).' },
          { name: 'HTTPServer', code: 'HTTPServer(("127.0.0.1", 8000), SimpleHTTPRequestHandler)', desc: 'Serve a folder over HTTP on localhost only.' },
        ],
        examples: [
          {
            code: 'import socket\n\nprint(socket.gethostbyname(socket.gethostname()))',
            output: '127.0.0.1',
          },
        ],
        commonMistakes: [
          { mistake: 'Binding demo servers to 0.0.0.0 and exposing them to the local network.', fix: 'Bind to ("127.0.0.1", port) so only your machine can connect.' },
          { mistake: 'Connecting without a timeout and hanging forever when nothing answers.', fix: 'Always pass a short timeout to create_connection and urlopen.' },
        ],
        exercises: [
          {
            id: 'rw-net-2-e1',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'For a practice server you run locally, which bind host is the safe choice?',
            options: [
              { id: 'a', text: '("0.0.0.0", 8000)' },
              { id: 'b', text: '("127.0.0.1", 8000)' },
              { id: 'c', text: '("localhost", 0)' },
              { id: 'd', text: '("", 8000)' },
            ],
            answer: 'b',
            hint: 'Loopback only is reachable from your machine alone.',
            explanation: '("127.0.0.1", 8000) binds to loopback so only local processes connect. 0.0.0.0 opens the port to the network.',
            xp: 20,
          },
          {
            id: 'rw-net-2-e2',
            type: 'predict',
            difficulty: 'easy',
            question: 'What does socket.gethostbyname("localhost") typically return?',
            options: [
              { id: 'a', text: '"127.0.0.1"' },
              { id: 'b', text: '"0.0.0.0"' },
              { id: 'c', text: '"192.168.1.1"' },
              { id: 'd', text: '"localhost"' },
            ],
            answer: 'a',
            hint: 'localhost resolves to the loopback address by convention.',
            explanation: '"localhost" maps to 127.0.0.1, the loopback address of your own machine.',
            xp: 15,
          },
          {
            id: 'rw-net-2-e3',
            type: 'multiple_choice',
            difficulty: 'medium',
            question: 'Why should demo HTTP clients pass a short timeout like timeout=3 to urlopen?',
            options: [
              { id: 'a', text: 'To speed up the network' },
              { id: 'b', text: 'So the program fails fast instead of hanging on an unreachable service' },
              { id: 'c', text: 'To encrypt the request' },
              { id: 'd', text: 'It is required by the HTTP spec' },
            ],
            answer: 'b',
            hint: 'Consider what happens when nothing is listening on the other end.',
            explanation: 'Without a timeout a blocking connect or read can hang indefinitely. A short timeout makes the failure explicit and quick.',
            xp: 20,
          },
        ],
      },
    ],
  },
]

export const RW_LESSONS = RW_UNITS.flatMap((unit) =>
  unit.lessons.map((lesson) => ({ ...lesson, unitId: unit.id, unitTitle: unit.title, unitNumber: unit.number }))
)

export function rwUnitById(id) {
  return RW_UNITS.find((u) => u.id === id) || null
}

export function rwLessonById(id) {
  return RW_LESSONS.find((l) => l.id === id) || null
}