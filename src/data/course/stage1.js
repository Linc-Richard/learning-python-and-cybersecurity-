// ============================================================================
// Stage 1 — Python Foundations (modules 1-4)
// ============================================================================
// Each stage file exports:
//   stage  - stage metadata
//   lessons- NEW lesson objects (legacy lessons referenced by id in modules)
//   modules- module definitions (ordered lesson ids + per-module quiz)

export const stage = {
  number: 1,
  id: 's1',
  slug: 'foundations',
  title: 'Python Foundations',
  icon: '🧱',
  description:
    'What Python is, how to write and run programs, and the building blocks: variables, types, I/O and operators.',
}

export const lessons = [
  {
    id: 'm1-l2-what-can-python-do',
    title: 'What can Python do?',
    minutes: 5,
    difficulty: 'beginner',
    objectives: [
      'List the main areas where Python is used today',
      'Name real-world products built with Python',
      'Understand why Python is everywhere from scripts to AI',
    ],
    content: [
      {
        t: 'p',
        text: 'Python is a general-purpose language: one language is reused for many different jobs instead of needing a separate tool for each.',
      },
      {
        t: 'list',
        items: [
          'Web development — many sites and backend services run on Python (frameworks like Flask and FastAPI).',
          'Data science and analysis — cleaning, exploring and visualising data.',
          'Machine learning and AI — most popular AI tools are Python-first.',
          'Automation — renaming files, scraping data, sending emails, gluing other programs together.',
          'System tooling — command-line applications and scripts for developers and sysadmins.',
          'Education — Python is often the first language taught in schools and universities.',
        ],
      },
      {
        t: 'code',
        code: '# This is a one-line "hello" script\nprint("Hello from Python!")',
        output: 'Hello from Python!',
      },
      {
        t: 'note',
        title: 'Today we focus on the foundation',
        text: 'You do not need web or AI knowledge yet. Every field above shares the same basics you start learning now.',
      },
    ],
    examples: [
      {
        code: 'print("Python", "runs", "anywhere")',
        output: 'Python runs anywhere',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Thinking a Python beginner must pick a specialisation immediately.',
        fix: 'Learn the core language first — specialisation comes later and is much easier.',
      },
    ],
    tips: ['Keep one simple question in mind while learning: "what part of a program does this let me control?"'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'Which area is Python most commonly used for among the options below?',
        options: [
          { id: 'a', text: 'Low-level operating system drivers' },
          { id: 'b', text: 'Data analysis and machine learning' },
          { id: 'c', text: 'Disk firmware' },
          { id: 'd', text: 'Hardware circuit design' },
        ],
        answer: 'b',
        explanation: 'Python dominates data analysis and ML, while lower-level systems are usually built in C or Rust.',
        hint: 'Think about where Python is described as dominant.',
      },
      {
        type: 'true_false',
        difficulty: 'beginner',
        xp: 5,
        question: 'True or False: Python is a general-purpose language, meaning the same language is used across many different domains.',
        options: [
          { id: 't', text: 'True' },
          { id: 'f', text: 'False' },
        ],
        answer: 't',
        explanation: 'Exactly — one language, many domains.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'Which of these is built with Python?',
        code: null,
        options: [
          { id: 'a', text: 'The Python syntax checker itself' },
          { id: 'b', text: 'Popular web backends, data tooling and AI products' },
          { id: 'c', text: 'A compiler that only understands assembly' },
        ],
        answer: 'b',
        explanation: 'Huge parts of the web, data and AI ecosystem run on Python.',
      },
    ],
  },
  {
    id: 'm1-l3-strengths-and-limitations',
    title: "Python's strengths and limitations",
    minutes: 6,
    difficulty: 'beginner',
    objectives: [
      'Name the reasons Python is easy to learn and fast to write',
      'Identify Python’s main weaknesses such as speed',
      'Decide when Python is a good fit',
    ],
    content: [
      { t: 'p', text: 'Every language has trade-offs. Being honest about them makes you a better programmer.' },
      {
        t: 'list',
        items: [
          'Strengths: readable, beginner-friendly code; a huge standard library; a massive ecosystem; automatic memory management; cross-platform.',
          'Strengths: you express an idea in fewer lines, so you build prototypes and projects quickly.',
          'Limitations: slower than compiled languages (C, Rust) for heavy computation.',
          'Limitations: the Global Interpreter Lock (GIL) makes CPU-heavy parallelism harder in pure Python.',
          'Limitation: loosely typed programs can hide errors until run time.',
        ],
      },
      {
        t: 'note',
        title: 'What slows Python down?',
        text: 'Python is interpreted and dynamically typed — the interpreter works out types while running. Compiled languages do much of that work up front, which is why they can be faster.',
      },
    ],
    examples: [
      {
        code: '# Contrast: reading a file is 4 lines in Python\nwith open("data.txt") as f:\n    text = f.read()\nprint("read", len(text), "characters")',
        output: 'read 30 characters',
      },
    ],
    commonMistakes: [
      { mistake: 'Assuming Python cannot be used for anything performance-sensitive.', fix: 'Python is often fine — and for slow hot spots you can call compiled libraries (NumPy, C extensions).' },
    ],
    tips: ['Optimise later. Correct, readable code that runs is worth far more than code that is fast but wrong.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'Which of these is a genuine limitation of Python?',
        options: [
          { id: 'a', text: 'It cannot read files' },
          { id: 'b', text: 'It is slower than compiled languages for heavy computation' },
          { id: 'c', text: 'It does not have a standard library' },
        ],
        answer: 'b',
        explanation: 'Python trades raw speed for readability and development speed.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'Why is Python considered beginner-friendly?',
        options: [
          { id: 'a', text: 'Its syntax is close to plain English and reads clearly' },
          { id: 'b', text: 'It ignores every error silently' },
          { id: 'c', text: 'It requires type declarations before every variable' },
        ],
        answer: 'a',
        explanation: 'Curly braces are replaced by indentation, and code reads like instructions.',
      },
      {
        type: 'true_false',
        difficulty: 'beginner',
        xp: 5,
        question: 'True or False: Python is automatically memory-managed, so you rarely manage memory by hand.',
        options: [
          { id: 't', text: 'True' },
          { id: 'f', text: 'False' },
        ],
        answer: 't',
      },
    ],
  },
  {
    id: 'm1-l4-how-python-programs-work',
    title: 'How Python programs run',
    minutes: 6,
    difficulty: 'beginner',
    objectives: [
      'Explain that Python is interpreted, line by line, top to bottom',
      'Know where errors appear first: wherever the interpreter stops',
      'Understand the difference between a source file and running it',
    ],
    content: [
      {
        t: 'p',
        text: 'When you run a Python file, an interpreter reads your program from top to bottom and executes each instruction in order. If it hits an error, it stops and prints what went wrong (a traceback).',
      },
      {
        t: 'note',
        title: 'Top to bottom, one line at a time',
        text: 'This matters: later lines do not run if an earlier line crashes, and later lines cannot be "known" by earlier lines unless you use functions.',
      },
      {
        t: 'code',
        code: 'print("first")\nprint("second")',
        output: 'first\nsecond',
      },
      {
        t: 'p',
        text: 'A program is usually saved in a file like hello.py. To run it you pass the file to Python: python hello.py.',
      },
    ],
    syntax: [
      { name: 'command line', code: 'python hello.py', desc: 'Runs the file hello.py' },
    ],
    examples: [
      {
        code: 'print("start")\n# after this line the program halts\nmissing_thing\ntext + 1',
        output: 'start\nTraceback (most recent call last):\n  NameError',
      },
    ],
    commonMistakes: [
      { mistake: 'Expecting earlier lines to look ahead at later lines.', fix: 'Code runs in order. For re-use, define functions first and call them later.' },
    ],
    tips: ['Read tracebacks from the bottom line upward — the last line tells you what type of error happened.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'beginner',
        xp: 5,
        starter: 'print("one")\nprint("two")',
        question: 'What does this program print?',
        options: [
          { id: 'a', text: 'one\ntwo' },
          { id: 'b', text: 'two\none' },
          { id: 'c', text: 'onetwo' },
        ],
        answer: 'a',
        explanation: 'Lines run top to bottom, so one comes before two.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'Python is an interpreted language. What does that mean for how your code runs?',
        options: [
          { id: 'a', text: 'The interpreter executes your instructions one at a time and stops on errors' },
          { id: 'b', text: 'Your code is translated once into machine code before it can run at all' },
          { id: 'c', text: 'Your code never runs — it is only checked for style' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'A program crashes on line 4. What happens to lines 5 to 20?',
        options: [
          { id: 'a', text: 'They run afterwards anyway' },
          { id: 'b', text: 'They never run — the program stopped at line 4' },
          { id: 'c', text: 'They run before line 4' },
        ],
        answer: 'b',
        explanation: 'Execution stops at the first error, from that point on.',
      },
    ],
  },
  {
    id: 'm1-l5-python-syntax-basics',
    title: 'Python syntax basics',
    minutes: 7,
    difficulty: 'beginner',
    objectives: [
      'Recognise statements, indentation and comments',
      'Understand that indentation defines blocks',
      'Call simple functions with parentheses',
    ],
    content: [
      {
        t: 'p',
        text: 'Syntax is the grammar of a language — the rules that make text a valid program. Python relies on indentation (spaces) rather than braces to group code.',
      },
      {
        t: 'code',
        code: 'if 3 > 2:\n    print("inside the if block")\nprint("always runs")',
        output: 'inside the if block\nalways runs',
      },
      {
        t: 'note',
        title: 'Consistency matters',
        text: 'Mixed tabs and spaces cause an IndentationError. Use 4 spaces per level — your editor can do this automatically.',
      },
    ],
    syntax: [
      { name: 'statement', code: 'print("hi")', desc: 'An instruction the interpreter executes' },
      { name: 'block', code: 'if x > 0:\n    print("positive")', desc: 'Indented group of lines under a condition' },
    ],
    examples: [
      {
        code: 'price = 10\nif price > 5:\n    print("expensive")\nelse:\n    print("cheap")',
        output: 'expensive',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting the colon (:) after if, else, for and while.',
        fix: 'Any line that opens a block ends with a colon. The block must be indented.',
      },
    ],
    tips: ['When you see "expected an indented block", you probably forgot to indent a line under a colon line.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'What does Python use to define a block of code?',
        options: [
          { id: 'a', text: 'Curly braces {}' },
          { id: 'b', text: 'Indentation (consistent spaces)' },
          { id: 'c', text: 'Square brackets []' },
        ],
        answer: 'b',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'if 1 < 2:\n    print("bigger")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'bigger' },
          { id: 'b', text: 'nothing' },
          { id: 'c', text: 'bigger is printed but indented wrongly' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Fix the block so it is a valid if statement.',
        starter: 'if 10 > 2`______`',
        expected: 'if 10 > 2:\n    print("ok")',
        hint: 'Every if line ends with a colon, and its body is indented.',
      },
    ],
  },
  {
    id: 'm2-l5-multiple-assignment',
    title: 'Multiple assignment',
    minutes: 6,
    difficulty: 'easy',
    objectives: [
      'Assign several variables on one line',
      'Swap two variables without a temp value',
      'Explain unpacking a sequence',
    ],
    content: [
      {
        t: 'p',
        text: 'Python lets you assign several variables at once. The left and right sides must be the same size.',
      },
      {
        t: 'code',
        code: 'a, b, c = 1, 2, 3\nprint(a, b, c)',
        output: '1 2 3',
      },
      {
        t: 'code',
        code: 'x, y = 10, 20\nx, y = y, x\nprint(x, y)   # swapped',
        output: '20 10',
      },
    ],
    examples: [
      {
        code: 'name, score = "Ada", 95\nprint(name, "scored", score)',
        output: 'Ada scored 95',
      },
    ],
    commonMistakes: [
      { mistake: 'Mismatched counts on the two sides.', fix: 'Each value needs a variable: a, b = 1, 2, 3 raises "too many values to unpack".' },
    ],
    tips: ['Unpacking shines with lists and tuples too: first, second = my_list.'],
    exercises: [
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Assign both variables in one line.',
        starter: '`______` = 5, 7',
        expected: 'a, b = 5, 7',
        hint: 'List the variable names separated by commas.',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'p, q = 1, 2\np, q = q, p\nprint(p, q)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '2 1' },
          { id: 'b', text: '1 2' },
          { id: 'c', text: '1 1' },
        ],
        answer: 'a',
        explanation: 'The right side is evaluated first, so p and q get the old values swapped.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which line correctly unpacks the list into two variables?',
        options: [
          { id: 'a', text: 'a, b = [1, 2]' },
          { id: 'b', text: 'a b = [1, 2]' },
          { id: 'c', text: 'a = [1, 2] then a, b unpack' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm2-l6-constants-by-convention',
    title: 'Constants by convention',
    minutes: 5,
    difficulty: 'easy',
    objectives: [
      'State why some values should never change',
      'Write constant names in UPPER_CASE',
      'Explain that Python has no real constant keyword',
    ],
    content: [
      {
        t: 'p',
        text: 'A constant is a value you promise not to change — like PI = 3.14159. Python has no keyword to enforce this; programmers signal "do not change me" by writing the name in UPPER_CASE.',
      },
      {
        t: 'code',
        code: 'VAT_RATE = 0.20\nTAX_FREE_LIMIT = 1000\nprint(VAT_RATE)',
        output: '0.2',
      },
    ],
    examples: [
      { code: 'MAX_ATTEMPTS = 3\npassword_tries = 0', output: '' },
    ],
    commonMistakes: [
      { mistake: 'Changing a "constant" halfway through the code.', fix: 'Keep constant values in one place and refer to them by name.' },
    ],
    tips: ['Upper-case names are a convention, not an enforcement — be disciplined and never assign to a constant again.'],
    exercises: [
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Write the constant name for the speed of light in a style that signals it should not change.',
        starter: '`______` = 299792458',
        expected: 'C = 299792458',
        explanation: 'All-upper-case names signal a constant.',
        hint: 'ALL_CAPS',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Python enforces constants like C does with const. True or False?',
        options: [
          { id: 'a', text: 'False — Python only uses a naming convention' },
          { id: 'b', text: 'True — a const keyword prevents reassignment' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm3-l3-f-strings',
    title: 'f-strings',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Embed variable values directly inside strings',
      'Format numbers with :.2f and widths',
      'Use f-strings instead of messy string concatenation',
    ],
    content: [
      {
        t: 'p',
        text: 'An f-string starts with f before the opening quote and lets you write {expression} inside the string. Python evaluates it and inserts the result.',
      },
      {
        t: 'code',
        code: 'name = "Ada"\nage = 36\nprint(f"{name} is {age} years old")',
        output: 'Ada is 36 years old',
      },
      {
        t: 'code',
        code: 'price = 3.14159\nprint(f"{price:.2f}")',
        output: '3.14',
      },
      {
        t: 'note',
        title: 'Better than +',
        text: 'With + you must convert numbers to strings and manage spaces. f-strings read naturally: f"{total} items".',
      },
    ],
    syntax: [
      { name: 'value', code: 'f"Hello {name}"', desc: 'Inserts the value of name' },
      { name: 'formatting', code: 'f"{score:02d}"', desc: 'Zero-pad an integer to 2 digits' },
      { name: 'decimals', code: 'f"{ratio:.1%}"', desc: 'Show as percent with one decimal' },
    ],
    examples: [
      { code: 'x, y = 4, 9\nprint(f"sum={x + y}")', output: 'sum=13' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting the f before the quote.', fix: "plain 'hello {name}' prints the literal braces; f'hello {name}' interpolates." },
      { mistake: 'Using single quotes inside a single-quoted f-string.', fix: 'Use double quotes for the outer string or escape with \\\\.' },
    ],
    tips: ['In f-strings you can call methods too: f"{user.upper()}".'],
    exercises: [
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Print the sentence "Pi is about 3.14" using an f-string with the value 3.14159265.',
        expected: 'pi = 3.14159265\nprint(f"Pi is about {pi:.2f}")',
        expectedOutput: 'Pi is about 3.14',
        hint: 'Use {pi:.2f} to round to two decimals.',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'name = "Sam"\nprint(f"{name}!" * 2)',
        question: 'What does this print? (Hint: string * int repeats.)',
        options: [
          { id: 'a', text: 'Sam!Sam!' },
          { id: 'b', text: 'Sam! Sam!' },
          { id: 'c', text: 'Sam!' },
        ],
        answer: 'a',
        explanation: 'f"{name}!" is "Sam!", repeated twice gives "Sam!Sam!".',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Complete the f-string so it prints the total.',
        starter: 'a, b = 3, 4\nprint(f"total = `______`")',
        expected: 'a, b = 3, 4\nprint(f"total = {a + b}")',
        hint: 'Inside the f-string you can write a small expression.',
      },
    ],
  },
  {
    id: 'm3-l4-combining-input-output',
    title: 'Combining input and output',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Build programs that read input, process it and print a result',
      'Combine input(), conversion and f-strings in one flow',
      'Handle numbers and text from the same interaction',
    ],
    content: [
      {
        t: 'p',
        text: 'Most useful programs share the same shape: ask for data, do something with it, show the result.',
      },
      {
        t: 'code',
        code: 'name = input("Your name: ")\nyear = int(input("Birth year: "))\nprint(f"Hi {name}, born in {year}.")',
        output: 'Hi Ada, born in 1988.',
      },
    ],
    examples: [
      {
        code: 'hours = int(input("Hours: "))\nrate = float(input("Rate: "))\nprint(f"Pay: {hours * rate:.2f}")',
        output: 'Pay: 320.00',
      },
    ],
    commonMistakes: [
      { mistake: 'Forgetting int()/float() and later doing math on strings.', fix: 'Convert numeric input immediately after reading it.' },
    ],
    tips: ['When you combine steps, test each step: read, print it, then convert, then compute.'],
    exercises: [
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        inputs: ['Ada', '3'],
        question: 'Ask for a name (input()) then a favourite number (also input, convert to int). Print "Ada loves 3".',
        expected: 'name = input()\nnum = int(input())\nprint(f"{name} loves {num}")',
        expectedOutput: 'Ada loves 3',
        hint: 'Read both lines, convert the number, then use an f-string.',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Convert the input to a number and print it doubled.',
        starter: 'n = `______`(input())\nprint(n * 2)',
        expected: 'n = int(input())\nprint(n * 2)',
        hint: 'The conversion function for integers is int().',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'What happens if the user types "abc" and your code calls int(input())?',
        options: [
          { id: 'a', text: 'Python raises a ValueError and the program stops' },
          { id: 'b', text: 'Python silently turns it into 0' },
          { id: 'c', text: 'Python returns the string unchanged' },
        ],
        answer: 'a',
        explanation: 'int() requires a valid integer; it raises ValueError otherwise. You learn to catch this in the exceptions module.',
      },
    ],
  },
  {
    id: 'm4-l4-membership-and-identity',
    title: 'Membership and identity operators',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Test whether a value is inside a collection with in',
      'Test whether a value is not inside with not in',
      'Distinguish is (identity) from == (value)',
    ],
    content: [
      {
        t: 'p',
        text: 'The in operator answers "is this present?" for strings, lists, tuples, sets and dictionary keys. It returns a boolean.',
      },
      {
        t: 'code',
        code: 'fruits = ["apple", "banana"]\nprint("banana" in fruits)\nprint("grape" not in fruits)',
        output: 'True\nTrue',
      },
      {
        t: 'p',
        text: 'The is operator checks whether two names refer to the exact same object. Use == for "equal value" and is only for "literally the same object" (commonly: is None).',
      },
    ],
    syntax: [
      { name: 'in', code: '"x" in "example"', desc: 'True if the left value occurs inside the right one' },
      { name: 'identity', code: 'value is None', desc: 'True when the name points at the exact None object' },
    ],
    examples: [
      { code: 'name = "ada"\nprint("A" not in name)', output: 'True' },
    ],
    commonMistakes: [
      { mistake: 'Using is to compare numbers or strings.', fix: 'For values use ==. is can behave unexpectedly for equal but distinct objects.' },
    ],
    tips: ['Membership checks are the cleanest way to allow a set of valid options, e.g. if choice in ("y", "yes").'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'print("e" in "hello")\nprint("z" in "hello")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'True\nFalse' },
          { id: 'b', text: 'False\nTrue' },
          { id: 'c', text: 'True\nTrue' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which operator tests whether a value is NOT present in a collection?',
        options: [
          { id: 'a', text: 'not in' },
          { id: 'b', text: '!in' },
          { id: 'c', text: 'is not in' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Complete the membership test.',
        starter: 'colors = ["red", "blue"]\nprint("green" `______` colors)',
        expected: 'colors = ["red", "blue"]\nprint("green" not in colors)',
        hint: 'We want the line to print True.',
      },
    ],
  },
  {
    id: 'm4-l5-operator-precedence',
    title: 'Operator precedence',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Explain that Python evaluates operators in a fixed order',
      'Use parentheses to control the order',
      'Predict results of mixed expressions',
    ],
    content: [
      {
        t: 'p',
        text: 'Precedence decides which operation runs first. Multiplication beats addition, so 2 + 3 * 4 is 14, not 20. When in doubt, add parentheses.',
      },
      {
        t: 'code',
        code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 3 ** 2)   # ** is right-associative',
        output: '14\n20\n512',
      },
      {
        t: 'list',
        items: [
          '( ) parentheses — highest',
          '** exponent (right to left)',
          '* / // % multiplication, division',
          '+ - addition, subtraction',
          '== != < > <= >= comparisons',
          'not, and, or boolean logic',
        ],
      },
    ],
    examples: [
      { code: 'print(10 - 2 + 1)\nprint(12 // 5 * 2)', output: '9\n4' },
    ],
    commonMistakes: [
      { mistake: 'Relying on memory for tricky order.', fix: 'Write parentheses explicitly — it is free and removes doubt.' },
    ],
    tips: ['Association direction matters only for ** (right) and chains of and/or (already handled by short-circuit).'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'print(1 + 2 * 3)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '7' },
          { id: 'b', text: '9' },
          { id: 'c', text: '6' },
        ],
        answer: 'a',
        explanation: '2 * 3 = 6, then 1 + 6 = 7.',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Make the expression compute (2 + 3) * 4 = 20 by adding parentheses.',
        starter: 'result = `______`\nprint(result)',
        expected: 'result = (2 + 3) * 4\nprint(result)',
        hint: 'Wrap the addition in parentheses.',
      },
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'print(not False and True or False)',
        question: 'What is printed? (and binds tighter than or)',
        options: [
          { id: 'a', text: 'True' },
          { id: 'b', text: 'False' },
          { id: 'c', text: 'None' },
        ],
        answer: 'a',
        explanation: 'not False -> True; True and True -> True; True or False -> True.',
      },
    ],
  },
  {
    id: 'm4-l6-simple-score-calculator',
    title: 'Simple score calculator',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Apply chained arithmetic and comparison operators to a real problem',
      'Convert a percentage to a rounded whole number',
      'Combine several operators in one expression',
    ],
    content: [
      {
        t: 'p',
        text: 'Let’s put operators together: compute a percentage from a score, then round it with round() for display.',
      },
      {
        t: 'code',
        code: 'correct = 7\ntotal = 10\npercent = round(correct / total * 100)\npassed = percent >= 50\nprint(f"{percent}% passed={passed}")',
        output: '70% passed=True',
      },
    ],
    examples: [
      { code: 'print(round(2 / 3 * 100))', output: '67' },
    ],
    commonMistakes: [
      { mistake: 'Integer division truncating: 7 / 10 in Python 3 is 0.7 (float), fine — but 7 // 10 is 0.' , fix: 'Use / for true division.' },
    ],
    tips: ['round(x) gives the nearest whole number; round(x, 2) keeps two decimals.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'print(round(5 / 20 * 100))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '25' },
          { id: 'b', text: '25.0' },
          { id: 'c', text: '0' },
        ],
        answer: 'a',
        explanation: '5 / 20 = 0.25, * 100 = 25.0, round() → 25.',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'For correct=9 and total=12 print "75%" using round() and an f-string. (9/12*100 = 75)',
        expected: 'correct = 9\ntotal = 12\nprint(f"{round(correct / total * 100)}%")',
        expectedOutput: '75%',
        hint: 'Compute the percent first with round(), then embed it in the f-string.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm1',
    slug: 'introduction-to-python',
    title: 'Introduction to Python',
    difficulty: 'beginner',
    description: 'What Python is, what it can do, and how your first programs run.',
    lessons: [
      'l1-1-what-is-python',
      'm1-l2-what-can-python-do',
      'm1-l3-strengths-and-limitations',
      'm1-l4-how-python-programs-work',
      'm1-l5-python-syntax-basics',
      'l1-2-print-and-comments',
      'l1-7-your-first-programs',
    ],
    projects: ['s1-hello-program'],
    quiz: {
      id: 'quiz-m1',
      xp: 40,
      title: 'Introduction to Python quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which statement best describes Python?',
          options: [
            { id: 'a', text: 'A general-purpose, interpreted, high-level language' },
            { id: 'b', text: 'A compiled language used only for operating systems' },
            { id: 'c', text: 'A language that only runs in browsers' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Python indentation is meaningful and defines blocks of code.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'predict',
          question: 'What does this print?',
          starter: 'print("a")\nprint("b")',
          options: [
            { id: 'a', text: 'a\nb' },
            { id: 'b', text: 'b\na' },
            { id: 'c', text: 'ab' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A program stops at an error on line 3. What happens next?',
          options: [
            { id: 'a', text: 'The rest of the program never runs' },
            { id: 'b', text: 'The program skips the bad line and continues' },
            { id: 'c', text: 'Python restarts from line 1' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which is a real limitation of Python?',
          options: [
            { id: 'a', text: 'It is slower than compiled languages for heavy computation' },
            { id: 'b', text: 'It cannot do arithmetic' },
            { id: 'c', text: 'It has no standard library' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'How do you run a file named hello.py from the command line?',
          options: [
            { id: 'a', text: 'python hello.py' },
            { id: 'b', text: 'run hello.py' },
            { id: 'c', text: 'compile hello.py' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm2',
    slug: 'variables-and-data-types',
    title: 'Variables and Data Types',
    difficulty: 'beginner',
    description: 'Store values in variables and learn the core types: integers, floats, strings, booleans and None.',
    lessons: [
      'l1-3-variables-and-naming',
      'l1-4-data-types',
      'm2-l5-multiple-assignment',
      'm2-l6-constants-by-convention',
    ],
    quiz: {
      id: 'quiz-m2',
      xp: 40,
      title: 'Variables and Data Types quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which name is NOT a valid Python variable name?',
          options: [
            { id: 'a', text: '2fast' },
            { id: 'b', text: 'fast_2' },
            { id: 'c', text: '_fast' },
          ],
          answer: 'a',
          explanation: 'Variable names cannot start with a digit.',
        },
        {
          type: 'multiple_choice',
          question: 'type(3.0) returns…',
          options: [
            { id: 'a', text: 'float' },
            { id: 'b', text: 'int' },
            { id: 'c', text: 'decimal' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 's = "5" then s + 3 works because Python converts for you.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
          explanation: 'Python raises TypeError: you must convert explicitly with int(s).',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'a, b = 1, 2\na, b = b, a\nprint(a, b)',
          options: [
            { id: 'a', text: '2 1' },
            { id: 'b', text: '1 2' },
            { id: 'c', text: '1 1' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which value is the boolean False?',
          options: [
            { id: 'a', text: 'False' },
            { id: 'b', text: '0' },
            { id: 'c', text: '"False"' },
          ],
          answer: 'a',
          explanation: '0 is a number, "False" is a string. Only False (the keyword) is a boolean.',
        },
        {
          type: 'multiple_choice',
          question: 'A name written in ALL_CAPS (like MAX_ATTEMPTS) signals…',
          options: [
            { id: 'a', text: 'A constant that should not be changed' },
            { id: 'b', text: 'A function' },
            { id: 'c', text: 'A built-in module' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm3',
    slug: 'input-and-output',
    title: 'Input and Output',
    difficulty: 'beginner',
    description: 'Read user input, convert it, and build friendly output with f-strings.',
    lessons: [
      'l1-5-input-and-type-conversion',
      'm3-l3-f-strings',
      'm3-l4-combining-input-output',
    ],
    projects: ['s3-personal-greeting', 's3-profile-generator'],
    quiz: {
      id: 'quiz-m3',
      xp: 40,
      title: 'Input and Output quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'What type does input() always return?',
          options: [
            { id: 'a', text: 'str' },
            { id: 'b', text: 'int' },
            { id: 'c', text: 'Whatever was typed' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'To read a whole number reliably you should…',
          options: [
            { id: 'a', text: 'Call int(input())' },
            { id: 'b', text: 'Call str(input())' },
            { id: 'c', text: 'Leave it as a string — ints work in math' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'name = "Sara"\nprint(f"hi {name}!")',
          options: [
            { id: 'a', text: 'hi Sara!' },
            { id: 'b', text: 'hi name!' },
            { id: 'c', text: 'hi {name}!' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(f"{3.14159:.2f}")',
          options: [
            { id: 'a', text: '3.14' },
            { id: 'b', text: '3.1' },
            { id: 'c', text: '3.142' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What happens when a user types "abc" and code runs int(input())?',
          options: [
            { id: 'a', text: 'ValueError is raised' },
            { id: 'b', text: 'It returns 0' },
            { id: 'c', text: 'It returns "abc"' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'f-strings can evaluate expressions inside the braces, like f"{a + b}".',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
      ],
    },
  },
  {
    id: 'm4',
    slug: 'operators',
    title: 'Operators',
    difficulty: 'beginner',
    description: 'Arithmetic, assignment, comparison, logical, membership and identity operators — and the rules that govern them.',
    lessons: [
      'l1-6-operators',
      'm4-l4-membership-and-identity',
      'm4-l5-operator-precedence',
      'm4-l6-simple-score-calculator',
    ],
    quiz: {
      id: 'quiz-m4',
      xp: 40,
      title: 'Operators quiz',
      questions: [
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(10 // 3)',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '3.33' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
          explanation: '// is floor division: 10 // 3 = 3.',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(10 % 3)',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '0' },
            { id: 'c', text: '3' },
          ],
          answer: 'a',
          explanation: '% returns the remainder: 10 = 3*3 + 1.',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print("e" in "hello")',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: 'False' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(1 + 2 * 3)',
          options: [
            { id: 'a', text: '7' },
            { id: 'b', text: '9' },
            { id: 'c', text: '6' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which pairing is correct?',
          options: [
            { id: 'a', text: '== compares values, is compares object identity' },
            { id: 'b', text: '== compares identity, is compares values' },
            { id: 'c', text: '== and is are always identical' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'x = 5\nx += 2\nprint(x)',
          options: [
            { id: 'a', text: '7' },
            { id: 'b', text: '52' },
            { id: 'c', text: '5' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]