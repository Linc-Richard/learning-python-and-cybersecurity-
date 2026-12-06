// Beginner project tier — full hand-crafted projects with real milestones and
// auto-graded tests that run through the local Python engine.
//
// Milestone tests execute the learner's CURRENT main.py via the sidecar:
//   kind 'output'  -> run with stdin `inputs`, stdout must CONTAIN `contains`
//                     (forgiving on prompts/formatting) or EQUAL `expected`.
//   kind 'static'  -> the learner's main.py must contain `contains` text.
//   kind 'steps'   -> run the program several times in the SAME temp folder so
//                     save/load behavior is really tested. `after` must be
//                     visible in the LAST step's output.
//   kind 'check'   -> manual self-verification (used in higher tiers).
//
// The starter only contains TODOs. The learner writes the program.

function o(id, inputs, contains, { why = '', concept = 'python' } = {}) {
  return { kind: 'output', inputs, contains, why, concept }
}
function s(id, contains, { why = '', concept = 'python' } = {}) {
  return { kind: 'static', path: 'main.py', contains, why, concept }
}
function st(id, steps, after, { why = '', concept = 'python' } = {}) {
  return { kind: 'steps', steps, after, why, concept }
}

export const BEGINNER_PROJECTS = [
  // ================================================================== p01
  {
    id: 'p01-hello-python',
    tier: 'beginner',
    title: 'Hello Python',
    tagline: 'Your very first program',
    summary: 'Print your first message and greet the user by name.',
    description:
      'The classic first program. Print a welcome message, ask for a name and greet them back.',
    goal: 'Build a small program that prints a welcome message and a personal greeting.',
    estimatedTime: '30 min',
    concepts: ['print()', 'input()', 'f-strings'],
    curriculumTopics: ['output', 'variables', 'input'],
    prerequisites: { lessons: [], projects: [], exercises: 2 },
    learnObjectives: [
      'Print text to the screen with print()',
      'Read typed input with input()',
      'Combine variables into sentences with f-strings',
    ],
    requirements: [
      'Print a welcome message',
      'Ask for the user’s name',
      'Print a personal greeting using the name',
    ],
    hints: [
      'print() prints whatever you put between its parentheses.',
      'input("Question? ") waits for the user to type and returns the text.',
      'You can print a greeting with f"Hello, {name}!" — the {name} is filled in.',
    ],
    starter: {
      'main.py': `# Hello Python
# Complete the milestones below. Run the program after each step!

# MILESTONE 1: print a welcome message
#   print("Welcome to Python!")

# MILESTONE 2: ask for the user's name
#   name = input("What is your name? ")

# MILESTONE 3: print a personal greeting
#   print(f"Hello, {name}!")
`,
    },
    reference: {
      'main.py': `print("Welcome to Python!")

name = input("What is your name? ")
print(f"Hello, {name}!")
`,
    },
    milestones: [
      {
        id: 'p01-m1',
        title: 'Print a welcome message',
        explanation: 'The first thing every program does is show the user something.',
        tasks: ['Use print("Welcome to Python!") on its own line.'],
        hint: 'print(...) shows the text between its quotes.',
        test: o('p01-m1', [''], 'Welcome to Python!', { concept: 'output' }),
      },
      {
        id: 'p01-m2',
        title: 'Ask for a name',
        explanation: 'input() pauses the program and lets the user type.',
        tasks: ['Save the answer into a variable: name = input("What is your name? ")'],
        hint: 'A variable is a box with a name. name = input(...) stores the typed text.',
        test: o('p01-m2', ['Ada'], 'Hello, Ada!', { concept: 'input' }),
      },
      {
        id: 'p01-m3',
        title: 'Greet the user',
        explanation: 'f-strings let you put variables inside text.',
        tasks: ['Print f"Hello, {name}!" so the name appears in the greeting.'],
        hint: 'Start the string with f and put the variable inside curly braces { }.',
        test: o('p01-m3', ['Bob'], 'Hello, Bob!', { concept: 'f-strings' }),
      },
    ],
    tests: [
      { id: 'p01-t1', name: 'Greets the user', ...o('p01-t1', ['Ada'], 'Hello, Ada!'), concept: 'input/print' },
      { id: 'p01-t2', name: 'Shows the welcome message', ...o('p01-t2', ['Bob'], 'Welcome to Python!'), concept: 'print()' },
    ],
  },

  // ================================================================== p02
  {
    id: 'p02-calculator',
    tier: 'beginner',
    title: 'Personal Calculator',
    tagline: 'A calculator that never breaks on bad input',
    summary: 'A command-line calculator with +, -, *, / and safe division.',
    description:
      'Read a calculation like "5 + 3", compute the result, and keep asking until the user quits. Handle division by zero and malformed input.',
    goal: 'Build a loop-driven calculator that handles every kind of bad input gracefully.',
    estimatedTime: '45 min',
    concepts: ['while loops', 'if/elif/else', 'float()', 'try/except'],
    curriculumTopics: ['conditions', 'loops', 'exceptions'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 8 },
    learnObjectives: [
      'Write a menu-style while loop',
      'Split user text with str.split()',
      'Convert text to numbers with float()',
      'Catch bad input with try/except',
    ],
    requirements: [
      'Read calculations in the form "number operator number"',
      'Support +, -, * and /',
      'Handle division by zero',
      'Reject malformed input with a clear message',
      'Quit when the user types q',
    ],
    hints: [
      'cmd.split() turns "5 + 3" into ["5", "+", "3"].',
      'Use float() to convert text into a number you can do math with.',
      'Wrap the number conversion in try/except ValueError to catch mistakes.',
      'Check the operator with if/elif, and guard division with a b == 0 test.',
    ],
    starter: {
      'main.py': `# Personal Calculator
# MILESTONE 1: write a main() function and a loop that keeps asking.
#   while True:
#       cmd = input("Calculation (or q to quit): ")
#       if cmd.lower() in ("q", "quit"):
#           print("Goodbye!")
#           break
# MILESTONE 2: split the input and read the two numbers.
#   parts = cmd.split()
#   a, op, b = parts
#   a = float(a)
#   b = float(b)
# MILESTONE 3: apply the operator and print the result.
# MILESTONE 4: protect division with a check for b == 0.
# MILESTONE 5: wrap float() in try/except and show a friendly error.
`,
    },
    reference: {
      'main.py': `def main():
    while True:
        cmd = input("Calculation (or q to quit): ").strip()
        if cmd.lower() in ("q", "quit"):
            print("Goodbye!")
            break

        parts = cmd.split()
        if len(parts) != 3:
            print("Please use the format: number operator number")
            continue

        a, op, b = parts
        try:
            a = float(a)
            b = float(b)
        except ValueError:
            print("Please enter numbers.")
            continue

        if op == "+":
            print(a + b)
        elif op == "-":
            print(a - b)
        elif op == "*":
            print(a * b)
        elif op == "/":
            if b == 0:
                print("Cannot divide by zero.")
            else:
                print(a / b)
        else:
            print("Unknown operator.")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p02-m1',
        title: 'Structure and loop',
        explanation: 'The program keeps running until the user asks to quit.',
        tasks: ['Create main(), then a while True loop that breaks on "q".'],
        hint: 'while True runs forever until break stops it.',
        test: s('p02-m1', 'while True', { concept: 'loops' }),
      },
      {
        id: 'p02-m2',
        title: 'Read two numbers',
        explanation: 'Split the input and turn each number into a float.',
        tasks: ['Parse cmd.split() into a, op, b and convert with float().'],
        hint: '"5 + 3".split() gives ["5", "+", "3"].',
        test: o('p02-m2', ['5 + 3', 'q'], '8.0', { concept: 'float()' }),
      },
      {
        id: 'p02-m3',
        title: 'Add, subtract and multiply',
        explanation: 'Branch on the operator with if/elif/else.',
        tasks: ['Compute and print the result for +, - and *.'],
        hint: 'print(a + b) for +, print(a - b) for -, print(a * b) for *.',
        test: o('p02-m3', ['10 - 4', '2 * 3', 'q'], '6.0', { concept: 'conditions' }),
      },
      {
        id: 'p02-m4',
        title: 'Safe division',
        explanation: 'Dividing by zero crashes a program; guard it.',
        tasks: ['Handle the / operator and print a friendly message when b is 0.'],
        hint: 'if b == 0: print a message, otherwise print a / b.',
        test: o('p02-m4', ['8 / 2', '1 / 0', 'q'], 'Cannot divide by zero.', { concept: 'exceptions' }),
      },
      {
        id: 'p02-m5',
        title: 'Handle bad input',
        explanation: 'Real programs must survive mistakes the user types.',
        tasks: ['Catch ValueError and tell the user their input was wrong.'],
        hint: 'try: float(a) ... except ValueError: print("Please enter numbers.")',
        test: o('p02-m5', ['hello', '5 + 3', 'q'], 'Please', { concept: 'exceptions' }),
      },
    ],
    tests: [
      { id: 'p02-t1', name: 'Adds two numbers', ...o('p02-t1', ['7 + 2', 'q'], '9.0'), concept: 'operators' },
      { id: 'p02-t2', name: 'Handles division by zero', ...o('p02-t2', ['1 / 0', 'q'], 'Cannot divide by zero.'), concept: 'exceptions' },
      { id: 'p02-t3', name: 'Rejects malformed input', ...o('p02-t3', ['x y', 'q'], 'Please'), concept: 'exceptions' },
      { id: 'p02-t4', name: 'Quits gracefully', ...o('p02-t4', ['q'], 'Goodbye'), concept: 'loops' },
    ],
  },

  // ================================================================== p03
  {
    id: 'p03-guessing-game',
    tier: 'beginner',
    title: 'Number Guessing Game',
    tagline: 'Guess the secret number',
    summary: 'The computer picks a number; the player guesses with high/low hints.',
    description:
      'Pick a random number between 1 and 100, let the player guess, give higher/lower hints, and count attempts.',
    goal: 'Build a complete game loop using random numbers, conditions and attempt counting.',
    estimatedTime: '45 min',
    concepts: ['random', 'while True', 'if/elif/else', 'int()'],
    curriculumTopics: ['loops', 'conditions', 'modules', 'input'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 10 },
    learnObjectives: [
      'Generate random numbers with random.randint()',
      'Write a game loop with a quit escape',
      'Compare values and branch with if/elif',
      'Track a running counter',
    ],
    requirements: [
      'Pick a random number between 1 and 100',
      'Let the player guess repeatedly',
      'Print "Higher." or "Lower." after each wrong guess',
      'Allow quitting with q',
      'Count attempts and report them at the end',
    ],
    hints: [
      'secret = random.randint(1, 100) picks the number once, before the loop.',
      'Convert input with int(); catch ValueError when the player types text.',
      'Compare guess to secret with < and > to choose the hint.',
      "Count attempts with attempts = 0 at the start and attempts += 1 each loop.",
    ],
    starter: {
      'main.py': `# Number Guessing Game
# MILESTONE 1: import random and pick a secret number.
#   secret = random.randint(1, 100)
# MILESTONE 2: greet the player and start a loop.
# MILESTONE 3: read a guess, convert it with int().
# MILESTONE 4: print Higher./Lower. based on the guess.
# MILESTONE 5: allow 'q' to quit, and count attempts.
`,
    },
    reference: {
      'main.py': `import random

def main():
    secret = random.randint(1, 100)
    print("I picked a number between 1 and 100.")
    attempts = 0

    while True:
        line = input("Your guess (or 'q' to quit): ").strip()
        if line.lower() == "q":
            print(f"The number was {secret}.")
            break
        try:
            guess = int(line)
        except ValueError:
            print("Please enter a number.")
            continue
        attempts += 1
        if guess < secret:
            print("Higher.")
        elif guess > secret:
            print("Lower.")
        else:
            print(f"You got it in {attempts} attempts!")
            break


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p03-m1',
        title: 'Pick a secret number',
        explanation: 'The game is random, so every play is different.',
        tasks: ['import random and choose secret = random.randint(1, 100)'],
        hint: 'random.randint(1, 100) returns a whole number in that range.',
        test: s('p03-m1', 'randint', { concept: 'modules' }),
      },
      {
        id: 'p03-m2',
        title: 'Game loop with a quit escape',
        explanation: 'The player needs a way out besides guessing.',
        tasks: ['Loop forever but break when the player types q.'],
        hint: 'Check line.lower() == "q" before trying to convert it.',
        test: s('p03-m2', 'break', { concept: 'loops' }),
      },
      {
        id: 'p03-m3',
        title: 'Handle text input',
        explanation: 'int("abc") crashes — catch it.',
        tasks: ['Convert guesses with int() inside try/except ValueError, print a friendly message.'],
        hint: "except ValueError: print('Please enter a number.') and continue.",
        test: o('p03-m3', ['abc', 'q'], 'Please enter a number.', { concept: 'exceptions' }),
      },
      {
        id: 'p03-m4',
        title: 'Higher / lower hints',
        explanation: 'Help the player converge on the answer.',
        tasks: ['Print "Higher." when the guess is too small and "Lower." when too big.'],
        hint: 'if guess < secret: Higher. elif guess > secret: Lower. else: got it.',
        test: s('p03-m4', 'attempts', { concept: 'conditions' }),
      },
      {
        id: 'p03-m5',
        title: 'Quitting reveals the number',
        explanation: 'Count attempts and let the player give up gracefully.',
        tasks: ['On q, print the secret; count attempts and show them when the game ends.'],
        hint: 'attempts += 1 inside the loop; print it in the winning message.',
        test: o('p03-m5', ['q'], 'The number was', { concept: 'loops' }),
      },
    ],
    tests: [
      { id: 'p03-t1', name: 'Starts cleanly', ...o('p03-t1', ['q'], 'The number was'), concept: 'game loop' },
      { id: 'p03-t2', name: 'Rejects non-numbers', ...o('p03-t2', ['abc', 'q'], 'Please enter a number.'), concept: 'exceptions' },
      { id: 'p03-t3', name: 'Uses a random secret', ...o('p03-t3', ['q'], 'I picked a number', { concept: 'random' }) },
    ],
  },

  // ================================================================== p04
  {
    id: 'p04-quiz',
    tier: 'beginner',
    title: 'Simple Quiz Game',
    tagline: 'Ask questions, score answers',
    summary: 'A multiple-choice quiz with a final score out of the total.',
    description:
      'Store questions as data, ask each one, accept answers case-insensitively and print the final score.',
    goal: 'Turn structured data (a list of dicts) into an interactive game.',
    estimatedTime: '45 min',
    concepts: ['lists', 'dictionaries', 'for loops', 'case-insensitive compare'],
    curriculumTopics: ['lists', 'dictionaries', 'loops', 'input'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 12 },
    learnObjectives: [
      'Model a question as a dictionary',
      'Loop over a list of questions',
      'Compare answers case-insensitively',
      'Accumulate a score',
    ],
    requirements: [
      'Store at least 3 questions with text, options and answer',
      'Show each question and its options numbered',
      'Accept answers ignoring capitalization',
      'Print the final score as "Score: x/y"',
    ],
    hints: [
      'A question is a dict: {"q": "...", "options": ["a","b","c"], "answer": "b"}.',
      'Loop with for item in questions:, then print item["q"].',
      'Compare with choice.lower() == item["answer"].lower() for case-insensitive checking.',
      'Score with score += 1 for each correct answer.',
    ],
    starter: {
      'main.py': `# Simple Quiz Game
# MILESTONE 1: create a questions list of dicts.
# MILESTONE 2: loop through questions and print each one.
# MILESTONE 3: print the options с a number in front of each.
# MILESTONE 4: read the answer and compare case-insensitively.
# MILESTONE 5: count correct answers and print "Score: x/y".
`,
    },
    reference: {
      'main.py': `questions = [
    {"q": "What is 2 + 2?", "options": ["3", "4", "5"], "answer": "4"},
    {"q": "What is the capital of France?", "options": ["Paris", "Rome", "Berlin"], "answer": "Paris"},
    {"q": "What do red and blue make?", "options": ["Purple", "Green", "Orange"], "answer": "Purple"},
]

def main():
    score = 0
    for item in questions:
        print(item["q"])
        for i, option in enumerate(item["options"], 1):
            print(f"{i}. {option}")
        choice = input("Your answer: ").strip()
        if choice.lower() == item["answer"].lower():
            score += 1
            print("Correct!")
        else:
            print(f"Wrong. The answer is {item['answer']}.")
    print(f"Score: {score}/{len(questions)}")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p04-m1',
        title: 'Describe one question',
        explanation: 'Data structures make the quiz data-driven.',
        tasks: ['Create the questions list with at least 3 dicts.'],
        hint: 'Each dict has "q", "options" and "answer" keys.',
        test: s('p04-m1', 'questions', { concept: 'dictionaries' }),
      },
      {
        id: 'p04-m2',
        title: 'Loop through the questions',
        explanation: 'The same code runs for every question.',
        tasks: ['for item in questions: print the question text.'],
        hint: 'item["q"] reads the question text from the dict.',
        test: s('p04-m2', 'for item in questions', { concept: 'loops' }),
      },
      {
        id: 'p04-m3',
        title: 'Number the options',
        explanation: 'enumerate() gives each item an index starting at 1.',
        tasks: ['Print each option as "1. Paris", "2. Rome" and so on.'],
        hint: 'for i, option in enumerate(item["options"], 1): print(f"{i}. {option}")',
        test: s('p04-m3', 'enumerate', { concept: 'loops' }),
      },
      {
        id: 'p04-m4',
        title: 'Check answers',
        explanation: 'Compare answers without caring about capitals.',
        tasks: ['Read the answer and mark it correct with a case-insensitive comparison.'],
        hint: 'if choice.lower() == item["answer"].lower(): score += 1',
        test: o('p04-m4', ['4', 'Paris', 'Purple'], 'Score: 3/3', { concept: 'conditions' }),
      },
      {
        id: 'p04-m5',
        title: 'Print the score',
        explanation: 'The grand total tells the player how they did.',
        tasks: ['After the loop, print f"Score: {score}/{len(questions)}".'],
        hint: 'len(questions) is the number of questions.',
        test: o('p04-m5', ['5', 'Berlin', 'Orange'], 'Score: 0/3', { concept: 'output' }),
      },
    ],
    tests: [
      { id: 'p04-t1', name: 'Scores a perfect quiz', ...o('p04-t1', ['4', 'Paris', 'Purple'], 'Score: 3/3'), concept: 'logic' },
      { id: 'p04-t2', name: 'Computes a zero score', ...o('p04-t2', ['5', 'Rome', 'Green'], 'Score: 0/3'), concept: 'logic' },
      { id: 'p04-t3', name: 'Ignores capitalization', ...o('p04-t3', ['4', 'paris', 'purple'], 'Score: 3/3'), concept: 'strings' },
    ],
  },

  // ================================================================== p05
  {
    id: 'p05-password-generator',
    tier: 'beginner',
    title: 'Password Generator',
    tagline: 'Strong random passwords',
    summary: 'Generate strong random passwords of a chosen length.',
    description:
      'Create a function that builds a random password from letters and digits, with an optional length, then check it works.',
    goal: 'Practice functions, randomness and string building.',
    estimatedTime: '30 min',
    concepts: ['functions', 'random', 'string', 'len()'],
    curriculumTopics: ['functions', 'strings', 'modules', 'return'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 10 },
    learnObjectives: [
      'Define a function with a parameter and return value',
      'Join random characters into a string',
      'Handle a default parameter value',
    ],
    requirements: [
      'Define generate(length=12) that returns a random password',
      'Use at least letters (upper and lower) and digits',
      'Ask the user for a length, defaulting to 12 when empty',
      'Print the password and its real length',
    ],
    hints: [
      'string.ascii_letters holds all the letters; string.digits holds the numbers.',
      'random.choice(pool) picks one character; do it length times.',
      'A list comprehension or a loop can build the password, then join it with "".join().',
      'input("...") or 12 gives 12 when the user presses Enter on an empty prompt.',
    ],
    starter: {
      'main.py': `# Password Generator
# MILESTONE 1: import random and string.
# MILESTONE 2: write def generate(length=12): that returns a random password.
#   For example:
#       chars = string.ascii_letters + string.digits
#       return "".join(random.choice(chars) for _ in range(length))
# MILESTONE 3: read a length from the user (empty means 12).
# MILESTONE 4: print the password and f"Length: {len(password)}".
`,
    },
    reference: {
      'main.py': `import random
import string


def generate(length=12):
    chars = string.ascii_letters + string.digits
    return "".join(random.choice(chars) for _ in range(length))


def main():
    raw = input("Password length (default 12): ").strip()
    try:
        length = int(raw) if raw else 12
    except ValueError:
        length = 12
    password = generate(length)
    print(password)
    print(f"Length: {len(password)}")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p05-m1',
        title: 'Import what you need',
        explanation: 'random gives you choice(); string gives you character sets.',
        tasks: ['import random and import string at the top.'],
        hint: 'Both are standard-library modules — always available offline.',
        test: s('p05-m1', 'import random', { concept: 'modules' }),
      },
      {
        id: 'p05-m2',
        title: 'Build the character pool',
        explanation: 'The pool is every character the password may use.',
        tasks: ['Combine letters and digits into one string: chars = string.ascii_letters + string.digits.'],
        hint: 'string.ascii_letters = uppercase + lowercase letters.',
        test: s('p05-m2', 'ascii_letters', { concept: 'strings' }),
      },
      {
        id: 'p05-m3',
        title: 'Generate one password',
        explanation: 'Pick one random character, length times.',
        tasks: ['return "".join(random.choice(chars) for _ in range(length)).'],
        hint: 'random.choice(chars) picks a single character from the pool.',
        test: o('p05-m3', ['8'], 'Length: 8', { concept: 'functions' }),
      },
      {
        id: 'p05-m4',
        title: 'Default length',
        explanation: 'An empty answer means 12.',
        tasks: ['Use raw = input(...), then length = int(raw) if raw else 12.'],
        hint: 'if raw is the empty string it is falsy, so it falls back to 12.',
        test: o('p05-m4', [''], 'Length: 12', { concept: 'functions' }),
      },
    ],
    tests: [
      { id: 'p05-t1', name: 'Respects the requested length', ...o('p05-t1', ['20'], 'Length: 20'), concept: 'functions' },
      { id: 'p05-t2', name: 'Uses the default length', ...o('p05-t2', [''], 'Length: 12'), concept: 'functions' },
      { id: 'p05-t3', name: 'Builds from letters and digits', ...o('p05-t3', ['6'], 'Length: 6', { concept: 'strings' }) },
    ],
  },

  // ================================================================== p06
  {
    id: 'p06-unit-converter',
    tier: 'beginner',
    title: 'Unit Converter',
    tagline: 'km to miles, C to F and more',
    summary: 'Convert units with clear, rounded answers.',
    description:
      'Offer unit conversions (km↔miles, C↔F), read an amount, and print the rounded result.',
    goal: 'Practice functions, menus and formatted output.',
    estimatedTime: '45 min',
    concepts: ['functions', 'while', 'float()', 'formatted output'],
    curriculumTopics: ['functions', 'conditions', 'loops', 'input'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 10 },
    learnObjectives: [
      'Write one function per conversion',
      'Format floats with f"{value:.2f}"',
      'Build a menu loop that keeps asking',
    ],
    requirements: [
      'Offer at least km→miles and C→F conversions',
      'Read the choice and the amount from the user',
      'Print the result rounded to two decimals',
      'Reject unknown choices and bad amounts',
    ],
    hints: [
      'km_to_miles(km) = km / 1.60934 — it is the inverse of miles_to_km.',
      'C to F: c * 9 / 5 + 32. F to C: (f - 32) * 5 / 9.',
      'f"{amount} km = {km_to_miles(amount):.2f} miles" formats two decimals.',
      'A while True loop with break on "q" turns one conversion into many.',
    ],
    starter: {
      'main.py': `# Unit Converter
# MILESTONE 1: write the four conversion functions.
#   def miles_to_km(m): return m * 1.60934
#   def km_to_miles(km): return km / 1.60934
#   def c_to_f(c): return c * 9 / 5 + 32
#   def f_to_c(f): return (f - 32) * 5 / 9
# MILESTONE 2: print a menu and read the user's choice.
# MILESTONE 3: read the amount with float() in a try/except.
# MILESTONE 4: call the right function and print with :.2f.
# MILESTONE 5: quit with 'q' and reject unknown choices.
`,
    },
    reference: {
      'main.py': `def miles_to_km(m):
    return m * 1.60934


def km_to_miles(km):
    return km / 1.60934


def c_to_f(c):
    return c * 9 / 5 + 32


def f_to_c(f):
    return (f - 32) * 5 / 9


def main():
    print("1 km->miles  2 miles->km  3 C->F  4 F->C")
    while True:
        choice = input("Choice (or q): ").strip().lower()
        if choice == "q":
            print("Goodbye!")
            break
        if choice not in ("1", "2", "3", "4"):
            print("Unknown choice.")
            continue
        amount = input("Amount: ").strip()
        try:
            amount = float(amount)
        except ValueError:
            print("Please enter a number.")
            continue
        if choice == "1":
            print(f"{amount} km = {km_to_miles(amount):.2f} miles")
        elif choice == "2":
            print(f"{amount} miles = {miles_to_km(amount):.2f} km")
        elif choice == "3":
            print(f"{amount} C = {c_to_f(amount):.2f} F")
        else:
            print(f"{amount} F = {f_to_c(amount):.2f} C")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p06-m1',
        title: 'Conversion functions',
        explanation: 'Each conversion is a tiny, testable function.',
        tasks: ['Write miles_to_km, km_to_miles, c_to_f and f_to_c.'],
        hint: 'km_to_miles is km / 1.60934; c_to_f is c * 9 / 5 + 32.',
        test: s('p06-m1', 'def km_to_miles', { concept: 'functions' }),
      },
      {
        id: 'p06-m2',
        title: 'km to miles',
        explanation: '10 km is about 6.21 miles.',
        tasks: ['Wire choice "1" to read an amount and print km_to_miles rounded.'],
        hint: '10 / 1.60934 = 6.2137… → "6.21".',
        test: o('p06-m2', ['1', '10', 'q'], '6.21 miles', { concept: 'functions' }),
      },
      {
        id: 'p06-m3',
        title: 'Celsius to Fahrenheit',
        explanation: '0 °C is exactly 32 °F.',
        tasks: ['Wire choice "3" to call c_to_f and print the rounded value.'],
        hint: '0 * 9 / 5 + 32 = 32.0 → "32.00 F".',
        test: o('p06-m3', ['3', '0', 'q'], '32.00 F', { concept: 'functions' }),
      },
      {
        id: 'p06-m4',
        title: 'Reject bad choices',
        explanation: 'The menu should not crash on typos.',
        tasks: ['Check the choice against ("1","2","3","4") and print "Unknown choice.".'],
        hint: 'if choice not in ("1","2","3","4"): print(...) and continue.',
        test: o('p06-m4', ['9', '1', '10', 'q'], 'Unknown choice.', { concept: 'conditions' }),
      },
      {
        id: 'p06-m5',
        title: 'Handle a bad amount',
        explanation: 'float("hello") raises ValueError — catch it.',
        tasks: ['Wrap the amount conversion in try/except and print a friendly message.'],
        hint: 'except ValueError: print("Please enter a number.")',
        test: o('p06-m5', ['1', 'abc', 'q'], 'Please enter a number.', { concept: 'exceptions' }),
      },
    ],
    tests: [
      { id: 'p06-t1', name: 'Converts km to miles', ...o('p06-t1', ['1', '10', 'q'], '6.21 miles'), concept: 'functions' },
      { id: 'p06-t2', name: 'Converts Celsius to Fahrenheit', ...o('p06-t2', ['3', '0', 'q'], '32.00 F'), concept: 'functions' },
      { id: 'p06-t3', name: 'Rejects unknown choice', ...o('p06-t3', ['9', 'q'], 'Unknown choice.'), concept: 'conditions' },
    ],
  },

  // ================================================================== p07
  {
    id: 'p07-grade-calculator',
    tier: 'beginner',
    title: 'Student Grade Calculator',
    tagline: 'Turn raw scores into letter grades',
    summary: 'Read grades, compute the average, print a letter grade.',
    description:
      'Collect grades one at a time, compute the average and map it to a letter grade (A–F).',
    goal: 'Combine lists, loops and a decision function into one useful tool.',
    estimatedTime: '45 min',
    concepts: ['lists', 'while', 'sum()', 'division', 'conditions'],
    curriculumTopics: ['lists', 'loops', 'conditions', 'numbers'],
    prerequisites: { lessons: [], projects: ['p01-hello-python'], exercises: 10 },
    learnObjectives: [
      'Collect unknown-length input with a loop',
      'Compute an average with sum() and len()',
      'Write a letter_grade function with elif chains',
    ],
    requirements: [
      'Keep asking for grades until the user types "done"',
      'Ignore invalid entries with a message',
      'Print how many grades were entered',
      'Print the average and its letter grade',
    ],
    hints: [
      'grades.append(float(line)) grows the list one grade at a time.',
      'avg = sum(grades) / len(grades).',
      'letter_grade uses an if/elif chain from high to low.',
    ],
    starter: {
      'main.py': `# Student Grade Calculator
# MILESTONE 1: build a list of grades by looping until the user types "done".
# MILESTONE 2: protect float() with try/except.
# MILESTONE 3: write def letter_grade(avg): with if/elif for A-F.
# MILESTONE 4: print the count, the average (: .1f) and the letter.
`,
    },
    reference: {
      'main.py': `def letter_grade(avg):
    if avg >= 90:
        return "A"
    if avg >= 80:
        return "B"
    if avg >= 70:
        return "C"
    if avg >= 60:
        return "D"
    return "F"


def main():
    print("Enter grades one per line. Type 'done' to finish.")
    grades = []
    while True:
        line = input("Grade: ").strip().lower()
        if line == "done":
            break
        try:
            grades.append(float(line))
        except ValueError:
            print("Please enter a number.")

    if not grades:
        print("No grades entered.")
        return

    avg = sum(grades) / len(grades)
    print(f"Grades: {len(grades)}")
    print(f"Average: {avg:.1f}")
    print(f"Letter: {letter_grade(avg)}")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p07-m1',
        title: 'Collect grades',
        explanation: 'A list grows with every valid grade.',
        tasks: ['Loop until "done", appending float(line) to grades.'],
        hint: 'while True with a break when the line equals "done".',
        test: s('p07-m1', 'grades.append', { concept: 'lists' }),
      },
      {
        id: 'p07-m2',
        title: 'Average',
        explanation: 'The average is the sum divided by the count.',
        tasks: ['Compute avg = sum(grades) / len(grades) and print it.'],
        hint: 'sum() adds the list; len() counts it.',
        test: o('p07-m2', ['10', '10', 'done'], 'Average: 10.0', { concept: 'numbers' }),
      },
      {
        id: 'p07-m3',
        title: 'Letter grades (A/D)',
        explanation: 'A strong average deserves an A.',
        tasks: ['Write letter_grade(avg) with the full A–F chain.'],
        hint: '90+ A, 80+ B, 70+ C, 60+ D, otherwise F — check from high to low.',
        test: o('p07-m3', ['90', '95', 'done'], 'Letter: A', { concept: 'conditions' }),
      },
      {
        id: 'p07-m4',
        title: 'Low scores',
        explanation: 'Below 60 is an F.',
        tasks: ['Confirm the bottom of the chain prints F.'],
        hint: 'Anything under 60 falls through to return "F".',
        test: o('p07-m4', ['50', '50', '50', 'done'], 'Letter: F', { concept: 'conditions' }),
      },
      {
        id: 'p07-m5',
        title: 'Friendly errors',
        explanation: 'Garbage input should not crash the collection loop.',
        tasks: ['Wrap float(line) in try/except ValueError.'],
        hint: 'Catch and print a message, then continue the loop.',
        test: o('p07-m5', ['abc', 'done'], 'Please enter a number.', { concept: 'exceptions' }),
      },
    ],
    tests: [
      { id: 'p07-t1', name: 'Computes the average', ...o('p07-t1', ['10', '20', '30', 'done'], 'Average: 20.0'), concept: 'numbers' },
      { id: 'p07-t2', name: 'Assigns an A', ...o('p07-t2', ['90', '92', 'done'], 'Letter: A'), concept: 'conditions' },
      { id: 'p07-t3', name: 'Assigns an F', ...o('p07-t3', ['59', 'done'], 'Letter: F'), concept: 'conditions' },
      { id: 'p07-t4', name: 'Handles bad input', ...o('p07-t4', ['xyz', 'done'], 'Please enter a number.'), concept: 'exceptions' },
    ],
  },

  // ================================================================== p08
  {
    id: 'p08-contact-book',
    tier: 'beginner',
    title: 'Contact Book',
    tagline: 'Store names and numbers',
    summary: 'Add, list, search and delete contacts.',
    description:
      'A menu-driven contact book. Contacts live in a dictionary; lookups are case- and spacing-insensitive.',
    goal: 'Build a classic CRUD app with dictionaries and a menu.',
    estimatedTime: '1 hour',
    concepts: ['dictionaries', 'functions', 'while', 'input()', 'str.title()'],
    curriculumTopics: ['dictionaries', 'functions', 'loops', 'input'],
    prerequisites: { lessons: [], projects: ['p01-hello-python', 'p02-calculator'], exercises: 14 },
    learnObjectives: [
      'Store key/value data in a dictionary',
      'Build functions for each menu action',
      'Normalize names so "  ada " and "ADA" match "Ada"',
    ],
    requirements: [
      'Add a contact (name + phone)',
      'List all contacts',
      'Search by name (case/spacing-insensitive)',
      'Delete a contact',
      'Quit cleanly',
    ],
    hints: [
      'contacts = {} maps a normalized name to a phone number.',
      'normalize(name) = name.strip().title() handles case and spacing.',
      'contacts.get(name) returns None when the key is missing — perfect for search.',
      'A menu is a while True loop that reads a choice and calls a function.',
    ],
    starter: {
      'main.py': `# Contact Book
# MILESTONE 1: create contacts = {} and a normalize(name) helper.
# MILESTONE 2: write add() and list_contacts().
# MILESTONE 3: write search() that prints "... not found." when missing.
# MILESTONE 4: write a delete action.
# MILESTONE 5: build the menu loop (1 add, 2 list, 3 search, 4 delete, 5 quit).
`,
    },
    reference: {
      'main.py': `contacts = {}


def normalize(name):
    return name.strip().title()


def add(name, phone):
    contacts[normalize(name)] = phone
    print(f"Added {normalize(name)}.")


def list_contacts():
    if not contacts:
        print("No contacts yet.")
        return
    for name, phone in contacts.items():
        print(f"{name}: {phone}")


def search(name):
    key = normalize(name)
    phone = contacts.get(key)
    if phone:
        print(f"{key}: {phone}")
    else:
        print(f"{key} not found.")


def main():
    while True:
        print("1 add  2 list  3 search  4 delete  5 quit")
        choice = input("Choice: ").strip()
        if choice == "5":
            print("Goodbye!")
            break
        elif choice == "1":
            name = input("Name: ")
            phone = input("Phone: ")
            add(name, phone)
        elif choice == "2":
            list_contacts()
        elif choice == "3":
            search(input("Search name: "))
        elif choice == "4":
            contacts.pop(normalize(input("Delete name: ")), None)
            print("Deleted.")
        else:
            print("Unknown choice.")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p08-m1',
        title: 'Create the data store',
        explanation: 'A dictionary is perfect for looking things up by name.',
        tasks: ['Create contacts = {} and a normalize() helper using strip() and title().'],
        hint: 'normalize("  ada ") → "Ada" via strip().title().',
        test: s('p08-m1', 'contacts = {}', { concept: 'dictionaries' }),
      },
      {
        id: 'p08-m2',
        title: 'Add and list',
        explanation: 'Storing and showing are the two halves of the data workflow.',
        tasks: ['Write add() to store phone by normalized name, and list_contacts() to print them all.'],
        hint: 'contacts[name] = phone stores; a for loop over contacts.items() prints.',
        test: o('p08-m2', ['1', 'Ada', '555-1234', '2', '5'], 'Ada: 555-1234', { concept: 'dictionaries' }),
      },
      {
        id: 'p08-m3',
        title: 'Search',
        explanation: 'Lookups should be forgiving about case and spacing.',
        tasks: ['Write search() using contacts.get(normalize(name)) and print "not found." when missing.'],
        hint: 'dict.get(key) returns None instead of crashing when the key is absent.',
        test: o('p08-m3', ['1', 'Ada', '555-1234', '3', 'ada', '5'], 'Ada: 555-1234', { concept: 'dictionaries' }),
      },
      {
        id: 'p08-m4',
        title: 'Delete',
        explanation: 'Removing data is part of every real app.',
        tasks: ['Add a delete action using contacts.pop(normalize(name), None).'],
        hint: "pop(key, None) removes the key without crashing if it is missing.",
        test: o('p08-m4', ['1', 'Ada', '555', '4', 'ADA', '2', '5'], 'No contacts yet.', { concept: 'dictionaries' }),
      },
      {
        id: 'p08-m5',
        title: 'The menu loop',
        explanation: 'One loop drives every action.',
        tasks: ['Build the menu: 1 add, 2 list, 3 search, 4 delete, 5 quit.'],
        hint: 'Match the choice with if/elif and call the matching function.',
        test: o('p08-m5', ['2', '5'], 'No contacts yet.', { concept: 'loops' }),
      },
    ],
    tests: [
      { id: 'p08-t1', name: 'Adds and lists a contact', ...o('p08-t1', ['1', 'Ada', '555-1234', '2', '5'], 'Ada: 555-1234'), concept: 'dictionaries' },
      { id: 'p08-t2', name: 'Searches case-insensitively', ...o('p08-t2', ['1', 'Ada', '555', '3', 'aDA', '5'], 'Ada: 555'), concept: 'strings' },
      { id: 'p08-t3', name: 'Reports a missing contact', ...o('p08-t3', ['3', 'Zoe', '5'], 'Zoe not found.'), concept: 'dictionaries' },
      { id: 'p08-t4', name: 'Deletes a contact', ...o('p08-t4', ['1', 'Ada', '555', '4', 'ada', '2', '5'], 'No contacts yet.'), concept: 'dictionaries' },
    ],
  },

  // ================================================================== p09
  {
    id: 'p09-todo-list',
    tier: 'beginner',
    title: 'To-Do List',
    tagline: 'Track tasks and tick them off',
    summary: 'A console to-do app: add, list, toggle done and remove.',
    description:
      'Manage tasks in memory with a numbered list. Tasks remember whether they are done.',
    goal: 'Practice lists of dictionaries and index-based editing.',
    estimatedTime: '1 hour',
    concepts: ['lists', 'dictionaries', 'enumerate', 'while'],
    curriculumTopics: ['lists', 'dictionaries', 'loops', 'functions'],
    prerequisites: { lessons: [], projects: ['p01-hello-python', 'p02-calculator'], exercises: 14 },
    learnObjectives: [
      'Model a task as a dict with a done flag',
      'Edit a list by index (1-based)',
      'Toggle state with a single loop',
    ],
    requirements: [
      'Add tasks with free text',
      'List tasks numbered with [x]/[ ] done marks',
      'Toggle a task done/undone',
      'Remove a task',
      'Print a friendly message when the list is empty',
    ],
    hints: [
      'tasks.append({"text": text, "done": False}).',
      'Enumerate with enumerate(tasks, 1) so numbers match user input.',
      'tasks[i - 1].update(done=...) toggles item i.',
      'Bound-check the index: if 1 <= i <= len(tasks).',
    ],
    starter: {
      'main.py': `# To-Do List
# MILESTONE 1: create tasks = [] and an add function.
# MILESTONE 2: write list_tasks() using enumerate with a 1-based number.
# MILESTONE 3: toggle a task's "done" flag by index.
# MILESTONE 4: remove a task by index.
# MILESTONE 5: build the menu (1 add, 2 list, 3 toggle, 4 remove, 5 quit).
`,
    },
    reference: {
      'main.py': `tasks = []


def list_tasks():
    if not tasks:
        print("No tasks yet.")
        return
    for i, task in enumerate(tasks, 1):
        mark = "[x]" if task["done"] else "[ ]"
        print(f"{i}. {mark} {task['text']}")


def toggle(number):
    if 1 <= number <= len(tasks):
        tasks[number - 1]["done"] = not tasks[number - 1]["done"]


def remove(number):
    if 1 <= number <= len(tasks):
        tasks.pop(number - 1)


def main():
    while True:
        print("1 add  2 list  3 toggle  4 remove  5 quit")
        choice = input("Choice: ").strip()
        if choice == "5":
            print("Goodbye!")
            break
        elif choice == "1":
            tasks.append({"text": input("Task: ").strip(), "done": False})
        elif choice == "2":
            list_tasks()
        elif choice == "3":
            toggle(int(input("Toggle #: ")))
        elif choice == "4":
            remove(int(input("Remove #: ")))
        else:
            print("Unknown choice.")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p09-m1',
        title: 'Model a task',
        explanation: 'A task is just data: text plus a done flag.',
        tasks: ['Create tasks = [] and push {"text": ..., "done": False}.'],
        hint: 'A list of dicts is the natural shape for to-do data.',
        test: s('p09-m1', 'tasks.append', { concept: 'dictionaries' }),
      },
      {
        id: 'p09-m2',
        title: 'List with numbers',
        explanation: 'Users reference tasks by number.',
        tasks: ['Write list_tasks() printing "N. [ ] text" via enumerate(tasks, 1).'],
        hint: 'enumerate(tasks, 1) yields (1, first task), (2, second task)…',
        test: o('p09-m2', ['1', 'buy milk', '2', '5'], '1. [ ] buy milk', { concept: 'lists' }),
      },
      {
        id: 'p09-m3',
        title: 'Toggle done',
        explanation: 'The same task can flip between [ ] and [x].',
        tasks: ['Write toggle(number) that flips tasks[number-1]["done"].'],
        hint: 'not task["done"] turns True into False and back.',
        test: o('p09-m3', ['1', 'buy milk', '3', '1', '2', '5'], '[x] buy milk', { concept: 'loops' }),
      },
      {
        id: 'p09-m4',
        title: 'Remove tasks',
        explanation: 'Clearing completed items keeps the list useful.',
        tasks: ['Write remove(number) using tasks.pop(number - 1) with bound checking.'],
        hint: 'Guard with if 1 <= number <= len(tasks) before popping.',
        test: o('p09-m4', ['1', 'buy milk', '1', 'walk', '4', '1', '2', '5'], 'No tasks yet.', { concept: 'lists' }),
      },
      {
        id: 'p09-m5',
        title: 'Empty list message',
        explanation: 'An empty list should say so, not print nothing.',
        tasks: ['Print "No tasks yet." when there are no tasks.'],
        hint: 'if not tasks: catches the empty list.',
        test: o('p09-m5', ['2', '5'], 'No tasks yet.', { concept: 'lists' }),
      },
    ],
    tests: [
      { id: 'p09-t1', name: 'Adds and lists tasks', ...o('p09-t1', ['1', 'buy milk', '2', '5'], '1. [ ] buy milk'), concept: 'lists' },
      { id: 'p09-t2', name: 'Marks a task done', ...o('p09-t2', ['1', 'buy milk', '3', '1', '2', '5'], '[x] buy milk'), concept: 'dictionaries' },
      { id: 'p09-t3', name: 'Removes a task', ...o('p09-t3', ['1', 'buy milk', '4', '1', '2', '5'], 'No tasks yet.'), concept: 'lists' },
    ],
  },

  // ================================================================== p10
  {
    id: 'p10-expense-tracker',
    tier: 'beginner',
    title: 'Expense Tracker',
    tagline: 'Save and load your spending',
    summary: 'Add expenses, see totals, and persist them to a JSON file.',
    description:
      'Track expenses in a list, print totals, and save everything to a JSON file that is loaded again on the next run.',
    goal: 'Introduce file persistence: data that survives closing the program.',
    estimatedTime: '1 hour',
    concepts: ['files', 'json', 'save/load', 'lists', 'sum()'],
    curriculumTopics: ['files', 'json', 'exceptions', 'lists'],
    prerequisites: { lessons: [], projects: ['p01-hello-python', 'p08-contact-book'], exercises: 16 },
    learnObjectives: [
      'Write data to a file with json.dump()',
      'Read it back with json.load()',
      'Make a program that saves on exit and loads on start',
    ],
    requirements: [
      'Add an expense (name + amount)',
      'List every expense',
      'Print the total of all expenses',
      'Save expenses to expenses.json on exit',
      'Load expenses.json when the program starts',
      'Handle non-numeric amounts',
    ],
    hints: [
      'DATA_FILE = "expenses.json" stores the filename in one place.',
      'def load(): read the file if it exists, else return [].',
      'def save(expenses): json.dump(expenses, fh).',
      'On the quit choice, call save(expenses) before breaking.',
    ],
    starter: {
      'main.py': `# Expense Tracker
# MILESTONE 1: define DATA_FILE = "expenses.json" and load()/save() using json.
# MILESTONE 2: load expenses at the start of main().
# MILESTONE 3: add an expense (name + amount) with a try/except for the number.
# MILESTONE 4: list expenses and print their total.
# MILESTONE 5: save on the quit choice so data survives the next run.
`,
    },
    reference: {
      'main.py': `import json
import os

DATA_FILE = "expenses.json"


def load():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as fh:
            return json.load(fh)
    return []


def save(expenses):
    with open(DATA_FILE, "w", encoding="utf-8") as fh:
        json.dump(expenses, fh)


def main():
    expenses = load()
    while True:
        print("1 add  2 list  3 total  4 quit")
        choice = input("Choice: ").strip()
        if choice == "4":
            save(expenses)
            print("Saved!")
            break
        elif choice == "1":
            name = input("Item: ").strip()
            try:
                amount = float(input("Amount: "))
            except ValueError:
                print("Please enter a number.")
                continue
            expenses.append({"name": name, "amount": amount})
        elif choice == "2":
            if not expenses:
                print("No expenses yet.")
            else:
                for item in expenses:
                    print(f"{item['name']}: {item['amount']}")
        elif choice == "3":
            total = sum(item["amount"] for item in expenses)
            print(f"Total: {total}")
        else:
            print("Unknown choice.")


if __name__ == "__main__":
    main()
`,
    },
    milestones: [
      {
        id: 'p10-m1',
        title: 'Write load and save',
        explanation: 'json turns a Python list into text and back.',
        tasks: ['Define DATA_FILE, load() with os.path.exists and save() with json.dump.'],
        hint: 'if os.path.exists(DATA_FILE): read it, else return [].',
        test: s('p10-m1', 'json.dump', { concept: 'files' }),
      },
      {
        id: 'p10-m2',
        title: 'Add expenses',
        explanation: 'Each expense is a dict stored in a list.',
        tasks: ['Append {"name": ..., "amount": ...} for choice 1, guarding float() with try/except.'],
        hint: 'Catch ValueError and continue without appending.',
        test: o('p10-m2', ['1', 'coffee', '2.5', '2', '4'], 'coffee: 2.5', { concept: 'lists' }),
      },
      {
        id: 'p10-m3',
        title: 'Print totals',
        explanation: 'sum() adds the amounts.',
        tasks: ['Print the total across all expenses with a generator/sum.'],
        hint: 'sum(item["amount"] for item in expenses).',
        test: o('p10-m3', ['1', 'coffee', '2.5', '1', 'tea', '1.5', '3', '4'], 'Total: 4.0', { concept: 'numbers' }),
      },
      {
        id: 'p10-m4',
        title: 'Save on quit',
        explanation: 'Choosing quit writes the data file.',
        tasks: ['Call save(expenses) inside the quit branch.'],
        hint: 'Print "Saved!" so it is obvious the write happened.',
        test: o('p10-m4', ['4'], 'Saved', { concept: 'files' }),
      },
      {
        id: 'p10-m5',
        title: 'Prove it persists',
        explanation: 'A second launch must recover the data.',
        tasks: ['Run the project test "Survives a restart" — step 2 runs the same program and must show the saved expense.'],
        hint: 'load() at the top of main() is what makes this work.',
        test: st('p10-m5', [['1', 'coffee', '2.5', '4'], ['2', '3', '4']], 'coffee: 2.5', { concept: 'files', why: 'This test runs your program twice in the same folder — step 2 must still see data from step 1.' }),
      },
      {
        id: 'p10-m6',
        title: 'Handle bad amounts',
        explanation: 'A non-number must not crash the loop.',
        tasks: ['Confirm invalid amounts show the friendly message.'],
        hint: 'except ValueError: print("Please enter a number.")',
        test: o('p10-m6', ['1', 'x', 'abc', '4'], 'Please enter a number.', { concept: 'exceptions' }),
      },
    ],
    tests: [
      { id: 'p10-t1', name: 'Adds and lists expenses', ...o('p10-t1', ['1', 'coffee', '2.5', '2', '4'], 'coffee: 2.5'), concept: 'lists' },
      { id: 'p10-t2', name: 'Computes the total', ...o('p10-t2', ['1', 'a', '1', '1', 'b', '2', '3', '4'], 'Total: 3.0'), concept: 'numbers' },
      {
        id: 'p10-t3',
        name: 'Survives a restart',
        ...st('p10-t3', [['1', 'coffee', '2.5', '4'], ['2', '3', '4']], 'coffee: 2.5'),
        concept: 'files',
        why: 'After saving in step 1, a fresh run (step 2) must load and show the saved expense.',
      },
      { id: 'p10-t4', name: 'Rejects bad amounts', ...o('p10-t4', ['1', 'x', 'abc', '4'], 'Please enter a number.'), concept: 'exceptions' },
    ],
  },
]

export default BEGINNER_PROJECTS