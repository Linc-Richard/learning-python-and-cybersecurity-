// Debugging challenges — the Debugging Lab content.
//
// Every challenge follows the flow:
//   ERROR → UNDERSTAND → INVESTIGATE → FIX → LEARN
//
// modes:
//   identify  (Level 1) MCQ: "what kind of error is this?"
//   explain   (Level 2) MCQ: "why does the error happen?"
//   fix       (Level 3) edit the code so the tests pass (single bug)
//   logic     (Level 4) the program RUNS but produces wrong output
//   multi     (Level 5) several bugs in one program
//   app       (Level 6) a small broken application to investigate
//
// fix/logic/multi/app use `tests` (whole-program script tests) OR
// `functionName` + `functionTests` (harness calls a function), exactly like
// the exercise runner.

const IDENTIFY_OPTIONS = (correct, correctLabel) => {
  const WRONG = ['NameError', 'TypeError', 'IndexError', 'KeyError', 'ZeroDivisionError', 'SyntaxError', 'IndentationError', 'AttributeError', 'ValueError', 'FileNotFoundError']
  const options = [correct, ...WRONG.filter((k) => k !== correct)]
  return options.slice(0, 5).map((label) => ({ id: label, text: label }))
}

export const DEBUG_CHALLENGES = [
  // ============================================================ LEVEL 1
  {
    id: 'dbg-identify-name',
    level: 1,
    mode: 'identify',
    category: 'variables',
    difficulty: 'beginner',
    title: 'The misplaced greeting',
    summary: 'Which error is waiting in this code?',
    xp: 15,
    errorType: 'NameError',
    expectedBehavior: 'The greeting should print on its own.',
    actualBehavior: 'The program stops with an error before printing anything.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `greeting = "Hello from Python"
print(greting)`,
    concepts: ['variables', 'names', 'spelling'],
    lessonIds: ['l1-3-variables-and-naming'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does this program produce?',
        options: IDENTIFY_OPTIONS('NameError'),
        answer: 'NameError',
      },
    ],
    hints: [
      'Run the program and read the very last bold line of the traceback.',
      'The message names the missing name: greting versus greeting.',
    ],
  },

  {
    id: 'dbg-identify-type',
    level: 1,
    mode: 'identify',
    category: 'exceptions',
    difficulty: 'beginner',
    title: 'A stubborn total',
    summary: 'The program adds numbers that refuse to combine.',
    xp: 15,
    errorType: 'TypeError',
    expectedBehavior: 'total should hold the value 15.',
    actualBehavior: 'The program crashes while adding.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `count = "10"
total = count + 5
print(total)`,
    concepts: ['types', 'strings', 'numbers'],
    lessonIds: ['l1-4-data-types', 'l1-5-input-and-type-conversion'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does "10" + 5 produce?',
        options: IDENTIFY_OPTIONS('TypeError'),
        answer: 'TypeError',
      },
    ],
    hints: [
      'Look at the operation being performed and the types of both sides.',
      '"10" is text and 5 is a number — mixing them is the tell.',
    ],
  },

  {
    id: 'dbg-identify-index',
    level: 1,
    mode: 'identify',
    category: 'lists',
    difficulty: 'beginner',
    title: 'Counting colours',
    summary: 'Asking for a colour that is not on the list.',
    xp: 15,
    errorType: 'IndexError',
    expectedBehavior: 'The third colour should print.',
    actualBehavior: 'The program crashes fetching an element.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `colors = ["red", "green"]
print(colors[3])`,
    concepts: ['lists', 'indexing'],
    lessonIds: ['l3-3-indexing-and-slicing'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does colors[3] produce?',
        options: IDENTIFY_OPTIONS('IndexError'),
        answer: 'IndexError',
      },
    ],
    hints: [
      'A list of 2 items can only be reached with indexes 0 and 1.',
      'Asking for item 3 on a 2-item list is the classic "out of range" case.',
    ],
  },

  {
    id: 'dbg-identify-div',
    level: 1,
    mode: 'identify',
    category: 'exceptions',
    difficulty: 'beginner',
    title: 'The zero-sized class',
    summary: 'Dividing by a terrible number.',
    xp: 15,
    errorType: 'ZeroDivisionError',
    expectedBehavior: 'Print a message instead of dividing.',
    actualBehavior: 'The program crashes on the division.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `students = 0
print(30 // students)`,
    concepts: ['division', 'zero'],
    lessonIds: ['l1-6-operators', 'l5-3-errors-and-exceptions'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does dividing by zero produce?',
        options: IDENTIFY_OPTIONS('ZeroDivisionError'),
        answer: 'ZeroDivisionError',
      },
    ],
    hints: [
      'The divisor is the number on the bottom (or after the /).',
      'When that number is zero, Python refuses the math.',
    ],
  },

  {
    id: 'dbg-identify-syntax',
    level: 1,
    mode: 'identify',
    category: 'syntax',
    difficulty: 'beginner',
    title: 'A door that will not open',
    summary: 'The if statement is missing a piece of punctuation.',
    xp: 15,
    errorType: 'SyntaxError',
    expectedBehavior: 'The program should print "go".',
    actualBehavior: 'Python cannot even parse the file.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `ready = True
if ready
    print("go")`,
    concepts: ['syntax', 'if', 'colons'],
    lessonIds: ['l2-1-if-elif-else', 'l1-1-what-is-python'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does the missing colon create?',
        options: IDENTIFY_OPTIONS('SyntaxError'),
        answer: 'SyntaxError',
      },
    ],
    hints: [
      'Every if line must end with a colon.',
      'An error happens before the program even starts running — that is the clue.',
    ],
  },

  {
    id: 'dbg-web-import',
    level: 1,
    mode: 'identify',
    category: 'web',
    difficulty: 'beginner',
    title: 'The missing welcome page',
    summary: 'A tiny web app that cannot find its framework.',
    xp: 15,
    errorType: 'ModuleNotFoundError',
    expectedBehavior: 'The app should start a local Flask server on port 5000.',
    actualBehavior: 'Python cannot import flask — the package is not installed.',
    task: 'Run the code (flask is not installed), read the error, and identify its type.',
    broken: `from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "Hello from Flask"

if __name__ == "__main__":
    app.run()`,
    concepts: ['web', 'imports', 'flask', 'packages'],
    lessonIds: ['l6-2-pip-and-virtual-environments', 'wb-flask-intro'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does running this program produce when flask is not installed?',
        options: IDENTIFY_OPTIONS('ModuleNotFoundError'),
        answer: 'ModuleNotFoundError',
      },
    ],
    hints: [
      'The error happens at the very first line, before the app can start.',
      'The import line names the package Python cannot find: flask.',
    ],
  },

  {
    id: 'dbg-data-json',
    level: 1,
    mode: 'identify',
    category: 'files',
    difficulty: 'beginner',
    title: 'The broken config file',
    summary: 'A JSON file that refuses to parse.',
    xp: 15,
    errorType: 'json.JSONDecodeError',
    expectedBehavior: 'The config values should load into a dictionary.',
    actualBehavior: 'The file loads as text but json.load() rejects its shape.',
    task: 'Run the code, read the error, and identify its type.',
    broken: `import json

with open("config.json", "r") as f:
    data = json.load(f)

print(data["theme"])`,
    concepts: ['json', 'files', 'parsing', 'config'],
    lessonIds: ['l5-2-csv-and-json', 'dt-json'],
    phases: [
      {
        kind: 'identify',
        question: 'What kind of error does json.load() raise when the file contains invalid JSON?',
        options: IDENTIFY_OPTIONS('json.JSONDecodeError'),
        answer: 'json.JSONDecodeError',
      },
    ],
    hints: [
      'The failure is inside the json module while it reads the text.',
      'A missing comma or a trailing comma in the JSON text is the classic cause.',
    ],
  },

  // ============================================================ LEVEL 2
  {
    id: 'dbg-explain-key',
    level: 2,
    mode: 'explain',
    category: 'dictionaries',
    difficulty: 'beginner',
    title: 'Missing profile field',
    summary: 'Explain why the lookup fails.',
    xp: 15,
    errorType: 'KeyError',
    expectedBehavior: 'Print the user\u2019s age.',
    actualBehavior: 'The program stops on the dictionary lookup.',
    task: 'Run the code, read the error, and explain WHY it fails.',
    broken: `user = {"name": "Ada"}
print(user["age"])`,
    concepts: ['dictionaries', 'keys'],
    lessonIds: ['l3-2-sets-and-dictionaries'],
    phases: [
      {
        kind: 'explain',
        question: 'Why does user["age"] fail?',
        options: [
          { id: 'a', text: 'The dictionary does not contain the key "age" — only "name" exists.' },
          { id: 'b', text: 'The dictionary is a string, not a collection.' },
          { id: 'c', text: 'The key "age" is saved but in a different order.' },
          { id: 'd', text: 'Dictionary lookups need a number, not text.' },
        ],
        answer: 'a',
      },
    ],
    hints: [
      'Run it and read the message: it quotes the missing key.',
      'Look at the {} literal — which keys were actually added?',
    ],
  },

  {
    id: 'dbg-explain-attr',
    level: 2,
    mode: 'explain',
    category: 'exceptions',
    difficulty: 'beginner',
    title: 'A word that will not grow',
    summary: 'Explain why the method call fails.',
    xp: 15,
    errorType: 'AttributeError',
    expectedBehavior: 'The word should become "hello!".',
    actualBehavior: 'The program stops on the method call.',
    task: 'Run the code, read the error, and explain WHY it fails.',
    broken: `word = "hello"
word.append("!")`,
    concepts: ['strings', 'methods'],
    lessonIds: ['l3-1-lists-and-tuples'],
    phases: [
      {
        kind: 'explain',
        question: 'Why does .append() fail here?',
        options: [
          { id: 'a', text: 'Strings have no .append() — that method belongs to lists.' },
          { id: 'b', text: 'The string is too short to append to.' },
          { id: 'c', text: 'append() only works on numbers.' },
          { id: 'd', text: 'The quotes around the string caused the error.' },
        ],
        answer: 'a',
      },
    ],
    hints: [
      'The error message says: str object has no attribute append.',
      'Which type of value has an append method? Which type builds words?',
    ],
  },

  {
    id: 'dbg-explain-value',
    level: 2,
    mode: 'explain',
    category: 'exceptions',
    difficulty: 'beginner',
    title: 'The half-age reader',
    summary: 'Explain why the number conversion fails.',
    xp: 15,
    errorType: 'ValueError',
    expectedBehavior: 'age should be the number 18.',
    actualBehavior: 'The program stops converting the input.',
    task: 'Run the code, read the error, and explain WHY it fails.',
    broken: `age = int("18.5")
print(age)`,
    concepts: ['conversion', 'int', 'float'],
    lessonIds: ['l1-5-input-and-type-conversion'],
    phases: [
      {
        kind: 'explain',
        question: 'Why does int("18.5") fail?',
        options: [
          { id: 'a', text: 'int() can only convert whole-number text; "18.5" is not a whole number.' },
          { id: 'b', text: 'int() only accepts values above 100.' },
          { id: 'c', text: 'The input must be a string of letters first.' },
          { id: 'd', text: 'Numbers with a dot need quotes around them.' },
        ],
        answer: 'a',
      },
    ],
    hints: [
      'The message says: invalid literal for int().',
      '18.5 has a decimal point — which function handles decimals?',
    ],
  },

  {
    id: 'dbg-explain-indent',
    level: 2,
    mode: 'explain',
    category: 'syntax',
    difficulty: 'beginner',
    title: 'Wobbly blocks',
    summary: 'Explain why Python rejects the indentation.',
    xp: 15,
    errorType: 'IndentationError',
    expectedBehavior: 'The block should print both messages.',
    actualBehavior: 'Python cannot tell where the block is.',
    task: 'Run the code, read the error, and explain WHY it fails.',
    broken: `if True:
    print("a")
  print("b")`,
    concepts: ['indentation', 'blocks'],
    lessonIds: ['l1-2-print-and-comments', 'l2-1-if-elif-else'],
    phases: [
      {
        kind: 'explain',
        question: 'Why does this IndentationError happen?',
        options: [
          { id: 'a', text: 'The two lines inside the if-block are indented differently (4 spaces vs 2).' },
          { id: 'b', text: 'True is not a "real" value.' },
          { id: 'c', text: 'print needs parentheses with a space after them.' },
          { id: 'd', text: 'There are too many lines inside the block.' },
        ],
        answer: 'a',
      },
    ],
    hints: [
      'Compare the number of leading spaces on the two print lines.',
      'Python needs every statement in a block to align at the same indent.',
    ],
  },

  // ============================================================ LEVEL 3
  {
    id: 'dbg-fix-var',
    level: 3,
    mode: 'fix',
    category: 'variables',
    difficulty: 'easy',
    title: 'Fix the greeting',
    summary: 'One typo keeps the meeting from starting.',
    xp: 25,
    errorType: 'NameError',
    expectedBehavior: 'The program prints "Hello, Ada".',
    actualBehavior: 'The program crashes with a NameError.',
    task: 'Make the tests pass by fixing the broken name.',
    broken: `name = "Ada"
message = "Hello, " + nam
print(message)`,
    functionName: null,
    tests: [{ inputs: [], expected: 'Hello, Ada' }],
    concepts: ['variables', 'names', 'typos'],
    lessonIds: ['l1-3-variables-and-naming'],
    hints: [
      'Look carefully at the variable names — the tests expose where it breaks.',
      'Compare the variable used on the second line with the one created on the first.',
      'There is a spelling mismatch: nam vs name.',
    ],
  },

  {
    id: 'dbg-fix-condition',
    level: 3,
    mode: 'fix',
    category: 'conditions',
    difficulty: 'easy',
    title: 'Fix the threshold',
    summary: 'A score of exactly 10 is graded the wrong way.',
    xp: 25,
    errorType: 'None',
    expectedBehavior: 'A score of exactly 10 counts as "big".',
    actualBehavior: 'The program crashes? No — it returns the wrong label for 10.',
    task: 'Make the tests pass by fixing the comparison operator.',
    broken: `def classify(n):
    if n > 10:
        return "big"
    return "small"

print(classify(10))`,
    functionName: 'classify',
    functionTests: [
      { inputs: [7], expected: 'small' },
      { inputs: [10], expected: 'big' },
      { inputs: [11], expected: 'big' },
      { inputs: [0], expected: 'small' },
    ],
    concepts: ['conditions', 'comparison', '>='],
    lessonIds: ['l2-1-if-elif-else'],
    hints: [
      'The failing case is the edge: n == 10. Which comparison includes it?',
      'If n > 10 rejects 10, what operator accepts 10 too?',
      'Use >= so the boundary value is included.',
    ],
  },

  {
    id: 'dbg-fix-loop',
    level: 3,
    mode: 'fix',
    category: 'loops',
    difficulty: 'easy',
    title: 'Fix the total',
    summary: 'The sum misses the last number.',
    xp: 25,
    errorType: 'None',
    expectedBehavior: 'total(5) == 1 + 2 + 3 + 4 + 5 == 15.',
    actualBehavior: 'The loop stops one number too early.',
    task: 'Make the tests pass by fixing the range.',
    broken: `def total(n):
    s = 0
    for i in range(1, n - 1):
        s += i
    return s

print(total(5))`,
    functionName: 'total',
    functionTests: [
      { inputs: [5], expected: 15 },
      { inputs: [1], expected: 1 },
      { inputs: [2], expected: 3 },
    ],
    concepts: ['loops', 'range', 'off-by-one'],
    lessonIds: ['l2-2-for-loops'],
    hints: [
      'range(a, b) includes a but stops before b.',
      'To include n itself, the second argument must be n + 1.',
    ],
  },

  {
    id: 'dbg-fix-list',
    level: 3,
    mode: 'fix',
    category: 'lists',
    difficulty: 'easy',
    title: 'Fix the best score',
    summary: 'The index points past the end of the list.',
    xp: 25,
    errorType: 'IndexError',
    expectedBehavior: 'The best score (78) prints.',
    actualBehavior: 'The program crashes with an IndexError.',
    task: 'Make the tests pass by fixing the index.',
    broken: `scores = [85, 92, 78]
print(scores[3])`,
    functionName: null,
    tests: [{ inputs: [], expected: '78' }],
    concepts: ['lists', 'indexing'],
    lessonIds: ['l3-3-indexing-and-slicing'],
    hints: [
      'The list has three items — which indexes are valid?',
      'The best score is the last item, at len(scores) - 1.',
    ],
  },

  {
    id: 'dbg-fix-dict',
    level: 3,
    mode: 'fix',
    category: 'dictionaries',
    difficulty: 'easy',
    title: 'Fix the grade lookup',
    summary: 'The name is right, the spelling is not.',
    xp: 25,
    errorType: 'KeyError',
    expectedBehavior: 'Bob\u2019s grade (B) prints.',
    actualBehavior: 'The program crashes with a KeyError.',
    task: 'Make the tests pass by fixing the key.',
    broken: `grades = {"Ada": "A", "Bob": "B"}
print(grades["bob"])`,
    functionName: null,
    tests: [{ inputs: [], expected: 'B' }],
    concepts: ['dictionaries', 'keys', 'case'],
    lessonIds: ['l3-2-sets-and-dictionaries'],
    hints: [
      'Dictionary keys are exact — "bob" and "Bob" are different keys.',
      'Change the lookup to match the key exactly as written.',
    ],
  },

  // ============================================================ LEVEL 4
  {
    id: 'dbg-logic-operator',
    level: 4,
    mode: 'logic',
    category: 'operators',
    difficulty: 'intermediate',
    title: 'Order of operations',
    summary: 'No crash — just the wrong answer.',
    xp: 30,
    errorType: null,
    expectedBehavior: 'The program prints 16.',
    actualBehavior: 'It prints 11 because 3 * 2 is computed first.',
    task: 'The program runs fine but the answer is wrong. Fix the calculation.',
    broken: `a = 5 + 3 * 2
print(a)`,
    functionName: null,
    tests: [{ inputs: [], expected: '16' }],
    concepts: ['operators', 'precedence', 'parentheses'],
    lessonIds: ['l1-6-operators'],
    hints: [
      'Python does multiplication BEFORE addition.',
      'What symbol forces 5 + 3 to happen first?',
    ],
  },

  {
    id: 'dbg-logic-count',
    level: 4,
    mode: 'logic',
    category: 'loops',
    difficulty: 'intermediate',
    title: 'The shifted count',
    summary: 'It counts, but starts at the wrong number.',
    xp: 30,
    errorType: null,
    expectedBehavior: 'It prints 1, 2, 3, 4, 5.',
    actualBehavior: 'It prints 2, 3, 4, 5, 6.',
    task: 'The program runs fine but prints the wrong series. Fix it.',
    broken: `for i in range(5):
    print(i + 2)`,
    functionName: null,
    tests: [{ inputs: [], expected: '1\n2\n3\n4\n5' }],
    concepts: ['loops', 'range', 'off-by-one'],
    lessonIds: ['l2-2-for-loops', 'l2-4-break-continue-pass'],
    hints: [
      'i goes 0, 1, 2, 3, 4 inside the loop.',
      'To print 1…5 you need 1 + 0 = 1 for the first value.',
    ],
  },

  {
    id: 'dbg-logic-variable',
    level: 4,
    mode: 'logic',
    category: 'variables',
    difficulty: 'intermediate',
    title: 'The doubled total',
    summary: 'Two variables, but always the same one.',
    xp: 30,
    errorType: null,
    expectedBehavior: 'total is price + tax = 12.',
    actualBehavior: 'total is price + price = 20.',
    task: 'The program runs fine but the total is wrong. Fix it.',
    broken: `price = 10
tax = 2
total = price + price
print(total)`,
    functionName: null,
    tests: [{ inputs: [], expected: '12' }],
    concepts: ['variables', 'calculations'],
    lessonIds: ['l1-3-variables-and-naming', 'l1-6-operators'],
    hints: [
      'Read the line that computes total out loud.',
      'Both addends are price — which variable did you mean?',
    ],
  },

  {
    id: 'dbg-logic-average',
    level: 4,
    mode: 'logic',
    category: 'functions',
    difficulty: 'intermediate',
    title: 'The halved average',
    summary: 'The mean is divided one time too many.',
    xp: 30,
    errorType: null,
    expectedBehavior: 'mean([2, 4, 6]) == 4, mean([10, 20]) == 15.',
    actualBehavior: 'It returns half of the real average.',
    task: 'The function runs fine but returns the wrong value. Fix it.',
    broken: `def mean(nums):
    return sum(nums) / len(nums) / 2

print(mean([2, 4, 6]))`,
    functionName: 'mean',
    functionTests: [
      { inputs: [[2, 4, 6]], expected: 4 },
      { inputs: [[10, 20]], expected: 15 },
      { inputs: [[7]], expected: 7 },
    ],
    concepts: ['functions', 'return', 'calculations'],
    lessonIds: ['l4-1-functions-basics', 'l1-6-operators'],
    hints: [
      'Sum divided by count IS the average — that is one division.',
      'The return line does the division twice.',
    ],
  },

  // ============================================================ LEVEL 5
  {
    id: 'dbg-multi-greet',
    level: 5,
    mode: 'multi',
    category: 'functions',
    difficulty: 'advanced',
    title: 'Two broken names',
    summary: 'A greeting with TWO mistakes to find.',
    xp: 35,
    errorType: 'NameError',
    expectedBehavior: 'greet("Ada") returns "Hello, Ada".',
    actualBehavior: 'The function crashes on its own variable names.',
    task: 'Both errors are name mistakes. Find and fix them both.',
    broken: `def greet(name):
    msg = "Hello, " + nam
    return massege

print(greet("Ada"))
print(greet("Bob"))`,
    functionName: 'greet',
    functionTests: [
      { inputs: ['Ada'], expected: 'Hello, Ada' },
      { inputs: ['Bob'], expected: 'Hello, Bob' },
    ],
    concepts: ['functions', 'variables', 'return', 'scope'],
    lessonIds: ['l4-1-functions-basics', 'l4-2-arguments-and-scope'],
    hints: [
      'Run the code and fix the FIRST NameError, then run again — a second one appears.',
      'One mistake is on the line that builds msg, the other is in the return statement.',
      'Both fixes are about using the right variable names in this function.',
    ],
  },

  {
    id: 'dbg-multi-total',
    level: 5,
    mode: 'multi',
    category: 'lists',
    difficulty: 'advanced',
    title: 'The ballooning total',
    summary: 'Two bugs inflate the sum.',
    xp: 35,
    errorType: null,
    expectedBehavior: 'total_values([1, 2, 3]) == 6.',
    actualBehavior: 'It adds the whole list every step and then adds one extra.',
    task: 'Two separate bugs in one function. Find and fix both.',
    broken: `def total_values(values):
    total = 0
    for value in values:
        total += values
    return total + 1

print(total_values([1, 2, 3]))`,
    functionName: 'total_values',
    functionTests: [
      { inputs: [[1, 2, 3]], expected: 6 },
      { inputs: [[5]], expected: 5 },
    ],
    concepts: ['lists', 'loops', 'functions'],
    lessonIds: ['l2-2-for-loops', 'l1-6-operators'],
    hints: [
      'Inside a loop you usually add the current item, not the whole collection.',
      'The +1 at the end inflates every result — is it needed?',
    ],
  },

  // ============================================================ LEVEL 6
  {
    id: 'dbg-app-tip',
    level: 6,
    mode: 'app',
    category: 'app',
    difficulty: 'advanced',
    title: 'Broken tip calculator',
    summary: 'A small restaurant app with two real-world bugs.',
    xp: 50,
    errorType: null,
    expectedBehavior: 'For 4 people the app prints 34.5; for 3 it prints 46.0.',
    actualBehavior: 'The tip is huge and each person\u2019s share is wrong.',
    task: 'This tiny application runs but is broken. Read it, spot both bugs, and fix them.',
    broken: `# --- Tip calculator ---
people = int(input())
bill = 120
tip_rate = 15

tip = bill * tip_rate
each = tip / people

print(round(each, 2))`,
    functionName: null,
    tests: [
      { inputs: ['4'], expected: '34.5' },
      { inputs: ['3'], expected: '46.0' },
    ],
    concepts: ['apps', 'operators', 'percent', 'division'],
    lessonIds: ['l1-6-operators', 'l1-5-input-and-type-conversion'],
    hints: [
      'Check the tip first: 15% of 120 is 18, not 1800.',
      'Each person pays (bill + tip) / people, not just tip / people.',
    ],
  },
]

export const DEBUG_LEVELS = [
  { number: 1, title: 'Find the Error', mode: 'identify', blurb: 'Spot what kind of error the code contains.', icon: '🔎' },
  { number: 2, title: 'Explain the Error', mode: 'explain', blurb: 'Say WHY the error happens in plain words.', icon: '💬' },
  { number: 3, title: 'Fix the Error', mode: 'fix', blurb: 'Edit the code so the automatic tests pass.', icon: '🛠️' },
  { number: 4, title: 'Find the Logical Bug', mode: 'logic', blurb: 'No crash — the output is silently wrong.', icon: '🧠' },
  { number: 5, title: 'Debug Multiple Errors', mode: 'multi', blurb: 'The program hides several problems at once.', icon: '🕸️' },
  { number: 6, title: 'Realistic Debugging', mode: 'app', blurb: 'Investigate a small broken application.', icon: '🧪' },
]

export default DEBUG_CHALLENGES