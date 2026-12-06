// Debugging projects — larger broken applications reusing the project system.
//
// Each project has a BROKEN starter program. The learner investigates it in
// the normal project workspace, fixes it, and the milestone/suite tests prove
// the fix. Milestone 1 is always the "identify + explain" manual step; the
// following milestones are real auto-graded behavior tests.
//
// These projects are registered in the catalog's PROJECT_INDEX so
// projectById() + ProjectWorkspace handle them, but they are NOT part of the
// main 36-project catalog list (Projects page does not show them; the
// Debugging Lab does).

function manual(first = '') {
  return { kind: 'check', tasks: [first] }
}

function output(id, inputs, expected, contains = null, { why = '', concept = 'debugging' } = {}) {
  return { kind: 'output', inputs, expected, contains, why, concept }
}

export const DEBUGGING_PROJECTS = [
  // ============================================================ broken calculator
  {
    id: 'dbg-broken-calculator',
    debugging: true,
    tier: 'beginner',
    entry: 'main.py',
    title: 'Broken Calculator',
    tagline: 'One wrong variable wrecks division',
    summary: 'A 4-operation calculator whose division case uses the wrong value.',
    description:
      'A calculator reads two numbers and an operation. Addition, subtraction and multiplication work, but division is broken — it always divides by itself instead of the second number. Find the bug and fix it so every test passes.',
    goal: 'Investigate why division is wrong and repair the broken line.',
    estimatedTime: '15–25 min',
    concepts: ['debugging', 'operators', 'variables', 'division'],
    curriculumTopics: ['debugging', 'operators'],
    prerequisites: { lessons: ['l1-6-operators'], projects: [], exercises: 0 },
    learnObjectives: [
      'Read a failing program and locate the exact broken line',
      'Spot a wrong-variable bug in a branch',
      'Prove the fix with automatic tests',
    ],
    requirements: [
      'Addition, subtraction and multiplication still work',
      'Division returns the correct quotient',
    ],
    hints: [
      'Run "10 / 2" and look at the result — it is not 5.',
      'Compare the division line with the other three operation lines.',
      'The bug is on the division branch: it uses the first number twice.',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken Calculator
# "10 / 2" should print 5.0. Find the bug.
first = int(input())
op = input()
second = int(input())

if op == "+":
    result = first + second
elif op == "-":
    result = first - second
elif op == "*":
    result = first * second
elif op == "/":
    result = first / first   # ??? look closely

print(result)
`,
    },
    reference: {
      'main.py': `# Broken Calculator (fixed)
first = int(input())
op = input()
second = int(input())

if op == "+":
    result = first + second
elif op == "-":
    result = first - second
elif op == "*":
    result = first * second
elif op == "/":
    result = first / second

print(result)
`,
    },
    milestones: [
      {
        id: 'dbg-calc-m1',
        title: 'Describe the bug',
        explanation: 'Run the program with "10 / 2". Write down exactly what is wrong before fixing anything.',
        tasks: [
          'Run the program once with input: 10, /, 2.',
          'Note the wrong result (it should be 5.0).',
          'Identify the line responsible.',
        ],
        hint: 'Only the division branch misbehaves — all other operations work.',
        test: manual('Run 10 / 2, note the wrong result, and point at the broken line.'),
      },
      {
        id: 'dbg-calc-m2',
        title: 'Fix the division',
        explanation: 'Repair the broken line so division uses the second number.',
        tasks: ['Edit main.py so result = first / second on the division branch.'],
        hint: 'The left side uses `first` twice; the right operand should be `second`.',
        test: output('dbg-calc-m2', ['10', '/', '2'], '5.0', null, { concept: 'division' }),
      },
      {
        id: 'dbg-calc-m3',
        title: 'Keep every operation correct',
        explanation: 'All four operations must still pass their tests.',
        tasks: ['Run "All tests" and confirm every case passes.'],
        hint: 'Tests cover +, -, * and / — make sure your fix did not break another branch.',
        test: output('dbg-calc-m3', ['7', '*', '3'], '21', null, { concept: 'multiplication' }),
      },
    ],
    tests: [
      { id: 'dbg-calc-t1', name: 'Division gives quotient', ...output('t1', ['10', '/', '2'], '5.0'), why: 'division of 10 by 2' },
      { id: 'dbg-calc-t2', name: 'Multiplication intact', ...output('t2', ['7', '*', '3'], '21'), why: 'multiplication still works' },
      { id: 'dbg-calc-t3', name: 'Subtraction intact', ...output('t3', ['9', '-', '4'], '5'), why: 'subtraction still works' },
    ],
  },

  // ============================================================ broken quiz
  {
    id: 'dbg-broken-quiz',
    debugging: true,
    tier: 'beginner',
    entry: 'main.py',
    title: 'Broken Quiz',
    tagline: "The quiz rewards the wrong answer",
    summary: 'A one-question quiz that only accepts 43, never 42.',
    description:
      'A science quiz checks whether the answer to "6 × 7" is correct. The expected answer is 42, but the quiz only says "Correct!" for 43. Investigate and fix the check.',
    goal: 'Find the comparison bug and make 42 accepted as correct.',
    estimatedTime: '15–25 min',
    concepts: ['debugging', 'conditions', 'comparison'],
    curriculumTopics: ['debugging', 'conditions'],
    prerequisites: { lessons: ['l2-1-if-elif-else'], projects: [], exercises: 0 },
    learnObjectives: [
      'Trace a condition to find why it rejects the right answer',
      'Use tests to prove the fix',
    ],
    requirements: [
      'Entering 42 prints "Correct!"',
      'Entering anything else prints "Wrong."',
    ],
    hints: [
      'Type 42 and read the output — it says Wrong.',
      'Look at the if condition: what value does it really compare against?',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken Quiz
# The quiz should accept 42.
answer = int(input("6 x 7 = "))
correct = 42

if answer == correct + 1:
    print("Correct!")
else:
    print("Wrong.")
`,
    },
    reference: {
      'main.py': `# Broken Quiz (fixed)
answer = int(input("6 x 7 = "))
correct = 42

if answer == correct:
    print("Correct!")
else:
    print("Wrong.")
`,
    },
    milestones: [
      {
        id: 'dbg-quiz-m1',
        title: 'Reproduce the failure',
        explanation: 'Answer 42 and watch the quiz reject it.',
        tasks: [
          'Run the program and type 42.',
          'Notice that it prints "Wrong." even though 42 is right.',
          'Decide which line to change.',
        ],
        hint: 'The correct answer is stored separately — the condition adds 1 to it.',
        test: manual('Run it with 42, confirm the wrong result, and name the line to fix.'),
      },
      {
        id: 'dbg-quiz-m2',
        title: 'Accept the right answer',
        explanation: 'Fix the condition so a correct answer of 42 is accepted.',
        tasks: ['Edit the if line to compare answer with correct.'],
        hint: 'Remove the "+ 1" — compare directly with the correct value.',
        test: output('dbg-quiz-m2', ['42'], 'Correct!', null, { concept: 'conditions' }),
      },
      {
        id: 'dbg-quiz-m3',
        title: 'Reject wrong answers',
        explanation: 'Confirm wrong answers still print "Wrong."',
        tasks: ['Run the project tests and verify the wrong-answer case too.'],
        hint: 'The else branch already handles wrong answers — do not touch it.',
        test: output('dbg-quiz-m3', ['1'], 'Wrong.', null, { concept: 'conditions' }),
      },
    ],
    tests: [
      { id: 'dbg-quiz-t1', name: 'Accepts 42', ...output('t1', ['42'], 'Correct!'), why: 'the one true answer' },
      { id: 'dbg-quiz-t2', name: 'Rejects wrong value', ...output('t2', ['7'], 'Wrong.'), why: '7 is not 42' },
    ],
  },

  // ============================================================ broken to-do list
  {
    id: 'dbg-broken-todo',
    debugging: true,
    tier: 'beginner',
    entry: 'main.py',
    title: 'Broken To-Do List',
    tagline: 'Prints the whole list instead of one task',
    summary: 'A tiny to-do app that prints the list inside the loop.',
    description:
      'A two-item to-do list should print each task on its own line. Instead it prints the whole list for every line. Find the loop bug and fix it.',
    goal: 'Fix the loop body so each task prints once.',
    estimatedTime: '15–25 min',
    concepts: ['debugging', 'loops', 'lists'],
    curriculumTopics: ['debugging', 'loops'],
    prerequisites: { lessons: ['l2-2-for-loops'], projects: [], exercises: 0 },
    learnObjectives: [
      'Use print-based debugging inside a loop',
      'Fix a loop variable mistake',
    ],
    requirements: [
      'Each task prints on its own line, prefixed with "- "',
      'The program still builds the list the same way',
    ],
    hints: [
      'The output shows the same list three times.',
      'Inside `for task in tasks`, which value should print?',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken To-Do List
tasks = []
tasks.append("buy milk")
tasks.append("call Ada")

print("Today:")
for task in tasks:
    print("  - " + tasks)   # ??? not this
`,
    },
    reference: {
      'main.py': `# Broken To-Do List (fixed)
tasks = []
tasks.append("buy milk")
tasks.append("call Ada")

print("Today:")
for task in tasks:
    print("  - " + task)
`,
    },
    milestones: [
      {
        id: 'dbg-todo-m1',
        title: 'Spot the loop bug',
        explanation: 'Run it and compare each printed line.',
        tasks: [
          'Run the program.',
          'Observe that every line shows the full list.',
          'Explain why (the loop body uses the wrong variable).',
        ],
        hint: 'Ask yourself: in `for task in tasks`, what does `task` equal on each round?',
        test: manual('Run it, note the repeated list, and say why it happens.'),
      },
      {
        id: 'dbg-todo-m2',
        title: 'Print each task once',
        explanation: 'Fix the print inside the loop.',
        tasks: ['Change print("  - " + tasks) to use the loop variable.'],
        hint: 'Concatenate the single `task`, not the whole `tasks` list.',
        test: output('dbg-todo-m2', [], null, '  - buy milk', { concept: 'loops' }),
      },
      {
        id: 'dbg-todo-m3',
        title: 'Verify the full output',
        explanation: 'Both tasks must appear, each on its own line.',
        tasks: ['Run the project tests to confirm.'],
        hint: 'Expected output has two separate dashes lines.',
        test: output('dbg-todo-m3', [], null, '  - call Ada', { concept: 'loops' }),
      },
    ],
    tests: [
      { id: 'dbg-todo-t1', name: 'Lists first task', ...output('t1', [], null, '  - buy milk'), why: 'first task printed' },
      { id: 'dbg-todo-t2', name: 'Lists second task', ...output('t2', [], null, '  - call Ada'), why: 'second task printed' },
    ],
  },

  // ============================================================ broken contact book
  {
    id: 'dbg-broken-contact',
    debugging: true,
    tier: 'beginner',
    entry: 'main.py',
    title: 'Broken Contact Book',
    tagline: 'A lookup that lowercases away the answer',
    summary: 'Looking up "Ada" fails because the code lowercases the name.',
    description:
      'A tiny contact book stores names exactly ("Ada", "Bob"). Looking up a name fails with a KeyError because the code lowercases the input before searching. Fix the lookup.',
    goal: 'Make name lookups match the stored keys.',
    estimatedTime: '15–25 min',
    concepts: ['debugging', 'dictionaries', 'keys', 'exceptions'],
    curriculumTopics: ['debugging', 'dictionaries'],
    prerequisites: { lessons: ['l3-2-sets-and-dictionaries'], projects: [], exercises: 0 },
    learnObjectives: [
      'Relate a KeyError to an over-transformed lookup key',
      'Fix dictionary key matching',
    ],
    requirements: [
      'Looking up "Ada" prints her number',
      'Looking up "Bob" prints his number',
    ],
    hints: [
      'The error names the missing key — read it.',
      'The dictionary was built with capital letters; the lookup lowercases the input.',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken Contact Book
contacts = {"Ada": "111-222", "Bob": "333-444"}
name = input("Who? ")

print(contacts[name.lower()])   # ??? not that
`,
    },
    reference: {
      'main.py': `# Broken Contact Book (fixed)
contacts = {"Ada": "111-222", "Bob": "333-444"}
name = input("Who? ")

print(contacts[name])
`,
    },
    milestones: [
      {
        id: 'dbg-contact-m1',
        title: 'Reproduce the KeyError',
        explanation: 'Look up "Ada" and read the error message.',
        tasks: [
          'Run the program and type Ada.',
          'Read the KeyError — which key does it say is missing?',
          'Compare that key with the keys in the dictionary.',
        ],
        hint: 'The message quotes the key it looked for: "ada".',
        test: manual('Run it with Ada, read the KeyError, and explain the mismatch.'),
      },
      {
        id: 'dbg-contact-m2',
        title: 'Fix the lookup',
        explanation: 'Use the name as typed (no lowercase).',
        tasks: ['Edit the print line so it uses `name` directly.'],
        hint: 'Remove .lower() from the lookup key.',
        test: output('dbg-contact-m2', ['Ada'], '111-222', null, { concept: 'dictionaries' }),
      },
      {
        id: 'dbg-contact-m3',
        title: 'Second contact works',
        explanation: 'Confirm Bob resolves correctly too.',
        tasks: ['Run the project tests.'],
        hint: 'Expected result: 333-444 for Bob.',
        test: output('dbg-contact-m3', ['Bob'], '333-444', null, { concept: 'dictionaries' }),
      },
    ],
    tests: [
      { id: 'dbg-contact-t1', name: 'Ada resolves', ...output('t1', ['Ada'], '111-222'), why: 'exact key match' },
      { id: 'dbg-contact-t2', name: 'Bob resolves', ...output('t2', ['Bob'], '333-444'), why: 'exact key match' },
    ],
  },

  // ============================================================ broken file organizer
  {
    id: 'dbg-broken-files',
    debugging: true,
    tier: 'intermediate',
    entry: 'main.py',
    title: 'Broken Note Saver',
    tagline: 'Reads the file back but prints the original',
    summary: 'A note is written to disk and read back — but the print ignores the read-back.',
    description:
      'The app writes a note to a file and then reads it back to prove persistence. The read-back result is ignored: the program prints the original text instead. Find the bug and fix it so the program prints exactly what was loaded from disk.',
    goal: 'Fix the program so the value read from the file is what gets printed.',
    estimatedTime: '20–30 min',
    concepts: ['debugging', 'files', 'persistence'],
    curriculumTopics: ['debugging', 'files'],
    prerequisites: { lessons: ['l5-1-reading-and-writing-files'], projects: [], exercises: 0 },
    learnObjectives: [
      'Step through a save→load flow',
      'Use the “steps” test to verify persistence',
    ],
    requirements: [
      'The note is saved to a file on disk',
      'The printed text is the value read back from the file, not the original input',
    ],
    hints: [
      'Both write and read happen — which variable holds the read-back value?',
      'The final print uses the original variable, not `loaded`.',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken Note Saver
note = input("Note: ")

with open("note.txt", "w") as f:
    f.write(note)

with open("note.txt", "r") as f:
    loaded = f.read()

print("Saved: " + note)   # ??? reads then ignores
`,
    },
    reference: {
      'main.py': `# Broken Note Saver (fixed)
note = input("Note: ")

with open("note.txt", "w") as f:
    f.write(note)

with open("note.txt", "r") as f:
    loaded = f.read()

print("Saved: " + loaded)
`,
    },
    milestones: [
      {
        id: 'dbg-files-m1',
        title: 'Trace the save/load flow',
        explanation: 'Read the program and explain why the read-back is wasted.',
        tasks: [
          'Read all five parts of the program.',
          'Describe what `loaded` holds and where it is (not) used.',
        ],
        hint: 'A variable that is assigned but never read is a smell.',
        test: manual('Explain where the read-back value should be used.'),
      },
      {
        id: 'dbg-files-m2',
        title: 'Print the loaded value',
        explanation: 'Make the program report what the file actually contains.',
        tasks: ['Change the final print to use `loaded`.'],
        hint: 'The only change is which variable is concatenated.',
        test: { kind: 'steps', path: 'main.py', steps: [['hello world']], after: 'hello world', why: 'persistence after write', concept: 'files' },
      },
    ],
    tests: [
      { id: 'dbg-files-t1', name: 'Prints read-back value', ...{ kind: 'steps', path: 'main.py', steps: [['hello world']], after: 'hello world' }, why: 'file read-back value is printed' },
    ],
  },

  // ============================================================ broken scores app
  {
    id: 'dbg-broken-scores',
    debugging: true,
    tier: 'intermediate',
    entry: 'main.py',
    title: 'Broken Scores App',
    tagline: 'An off-by-one prints scores out of order',
    summary: 'A results app prints each score with a wrong index.',
    description:
      'The app holds three exam scores and should print them in order, then the average. Thanks to an off-by-one index it prints them shuffled: first, last, middle. Investigate the loop and fix it.',
    goal: 'Fix the loop index so scores print in the correct order.',
    estimatedTime: '20–30 min',
    concepts: ['debugging', 'indexing', 'loops', 'off-by-one'],
    curriculumTopics: ['debugging', 'indexing'],
    prerequisites: { lessons: ['l3-3-indexing-and-slicing'], projects: [], exercises: 0 },
    learnObjectives: [
      'Investigate an off-by-one indexing bug',
      'Confirm the average still prints correctly',
    ],
    requirements: [
      'Scores print in their original order: 70, 80, 90',
      'The average line prints 80.0',
    ],
    hints: [
      'With scores[i - 1], i=0 picks the last item.',
      'The loop already walks 0..2 — just use scores[i].',
    ],
    xp: { start: 10, milestone: 15, test: 10, complete: 150 },
    starter: {
      'main.py': `# Broken Scores App
scores = [70, 80, 90]

for i in range(len(scores)):
    print(scores[i - 1])   # ??? off-by-one

print("average:", sum(scores) / len(scores))
`,
    },
    reference: {
      'main.py': `# Broken Scores App (fixed)
scores = [70, 80, 90]

for i in range(len(scores)):
    print(scores[i])

print("average:", sum(scores) / len(scores))
`,
    },
    milestones: [
      {
        id: 'dbg-scores-m1',
        title: 'Notice the shuffled output',
        explanation: 'Run it: the order is wrong but nothing crashes.',
        tasks: [
          'Run the program and write down the order you see.',
          'Explain which index is off and why (hint: i starts at 0).',
        ],
        hint: 'The first line printed is the LAST score — that is i = -1 wrapping around.',
        test: manual('Run it, note the wrong order, and name the offending index.'),
      },
      {
        id: 'dbg-scores-m2',
        title: 'Fix the ordering',
        explanation: 'Make each score print exactly once, in order.',
        tasks: ['Edit print(scores[i - 1]) → print(scores[i]).'],
        hint: 'The loop already produces the right indexes.',
        test: output('dbg-scores-m2', [], '70\n80\n90\naverage: 80.0', null, { concept: 'indexing' }),
      },
    ],
    tests: [
      { id: 'dbg-scores-t1', name: 'Scores in order', ...output('t1', [], '70\n80\n90\naverage: 80.0'), why: 'full expected output' },
    ],
  },
]

export default DEBUGGING_PROJECTS