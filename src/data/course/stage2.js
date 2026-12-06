// ============================================================================
// Stage 2 — Control Flow (modules 5-6)
// ============================================================================

export const stage = {
  number: 2,
  id: 's2',
  slug: 'control-flow',
  title: 'Control Flow',
  icon: '🔀',
  description: 'Make programs decide and repeat: if/elif/else, comparisons, and for/while loops.',
}

export const lessons = [
  {
    id: 'm5-l2-nested-conditions',
    title: 'Nested conditions',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Place an if statement inside another if',
      'Simplify nested checks with and/or where clearer',
      'Keep nesting shallow for readable code',
    ],
    content: [
      {
        t: 'p',
        text: 'Sometimes a decision only matters once another decision is already made. You can put conditions inside conditions — that is nesting.',
      },
      {
        t: 'code',
        code: 'age = 20\nhas_id = True\nif age >= 18:\n    if has_id:\n        print("Welcome")\n    else:\n        print("Need ID")',
        output: 'Welcome',
      },
      {
        t: 'note',
        title: 'Flat beats deep',
        text: 'The same result is often clearer with a single condition: if age >= 18 and has_id. Prefer flat unless the logic genuinely branches.',
      },
    ],
    examples: [
      {
        code: 'score = 85\nif score >= 50:\n    print("Pass")\n    if score >= 90:\n        print("with distinction")',
        output: 'Pass',
      },
    ],
    commonMistakes: [
      { mistake: 'Truly deep nesting (3+ levels).', fix: 'Combine conditions with and or use early returns in functions.' },
    ],
    tips: ['Read nested ifs from the outside in: the outer condition decides whether the inner check even runs.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'x = 10\nif x > 0:\n    if x > 5:\n        print("big")\n    print("tail")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'big\ntail' },
          { id: 'b', text: 'big' },
          { id: 'c', text: 'tail' },
        ],
        answer: 'a',
        explanation: 'Both the inner print and the indented tail run.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which rewrite is cleanest for: "if age >= 18 and has_id"?',
        options: [
          { id: 'a', text: 'One if with and — flat is better than nested' },
          { id: 'b', text: 'Always nest to be safe' },
          { id: 'c', text: 'Use a while loop instead' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Finish the nested condition so "Both" is printed.',
        starter: 'a, b = 1, 1\nif a == 1:\n    if `______`:\n        print("Both")',
        expected: 'a, b = 1, 1\nif a == 1:\n    if b == 1:\n        print("Both")',
        hint: 'The inner condition checks the value of b.',
      },
    ],
  },
  {
    id: 'm5-l3-logical-conditions',
    title: 'Logical conditions (and, or, not)',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Combine conditions with and and or',
      'Invert a condition with not',
      'Understand short-circuit evaluation',
    ],
    content: [
      {
        t: 'p',
        text: 'Logical operators build one truth value from several. and is True only when both sides are true; or is True when at least one is; not flips a boolean.',
      },
      {
        t: 'code',
        code: 'temp = 25\nsunny = True\nif temp > 20 and sunny:\n    print("Beach day")',
        output: 'Beach day',
      },
      {
        t: 'note',
        title: 'Short-circuit',
        text: 'Python stops as soon as the answer is known. In a or b, if a is True, b is never evaluated — useful to guard errors like x != 0 and 10 / x > 1.',
      },
    ],
    syntax: [
      { name: 'and', code: 'a and b', desc: 'True only if both are true' },
      { name: 'or', code: 'a or b', desc: 'True if either is true' },
      { name: 'not', code: 'not a', desc: 'True if a is false' },
    ],
    examples: [
      { code: 'print(not 3 > 5)\nprint(0 and 1, 1 or 2)', output: 'True\n0 1' },
    ],
    commonMistakes: [
      { mistake: 'Writing x < 70 and > 50 thinking Python chains it.', fix: 'Write 50 < x and x < 70 — or Python’s chain: 50 < x < 70.' },
      { mistake: 'Mixing and/or without parentheses.', fix: 'and binds tighter than or, like multiplication above addition.' },
    ],
    tips: ['and/or return operand values (not always True/False) — handy for defaults: name or "guest".'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'print(True and False)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'False' },
          { id: 'b', text: 'True' },
          { id: 'c', text: 'None' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'x = 5\nprint(x > 0 or x > 10)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'True' },
          { id: 'b', text: 'False' },
          { id: 'c', text: '5' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Complete the guard so it never divides by zero.',
        starter: 'x = 0\nif x != 0 `______` 10 / x > 1:\n    print("ok")',
        expected: 'x = 0\nif x != 0 and 10 / x > 1:\n    print("ok")',
        hint: 'Use and so the division is skipped when x is 0.',
      },
    ],
  },
  {
    id: 'm5-l4-truthy-and-falsy-values',
    title: 'Truthy and falsy values',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Explain that conditions accept any value, not just booleans',
      'List the falsy values in Python',
      'Use truthiness for concise checks',
    ],
    content: [
      {
        t: 'p',
        text: 'Any value can be used in a condition. Emptyish things are falsy; everything else is truthy. This makes common checks short and readable.',
      },
      {
        t: 'code',
        code: 'name = ""\nitems = []\nprint(bool(name))\nprint(bool(items))\nprint(bool("x"))',
        output: 'False\nFalse\nTrue',
      },
      {
        t: 'note',
        title: 'The falsy list',
        text: 'The only falsy values in Python: False, 0, 0.0, "" (empty string), [] (empty list), {} (empty dict), set(), None.',
      },
    ],
    syntax: [
      { name: 'empty check', code: 'if items:', desc: 'Runs False for an empty list, True otherwise' },
      { name: 'explicit', code: 'if len(items) > 0:', desc: 'The longer, equivalent form' },
    ],
    examples: [
      { code: 'user = ""\nprint(user or "guest")', output: 'guest' },
    ],
    commonMistakes: [
      { mistake: 'Checking if x == True when you mean "is x truthy".', fix: 'Just use if x: unless you literally need the boolean True.' },
    ],
    tips: ['bool(x) shows the truth value of any value — great for experimentation.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which of these values is falsy?',
        options: [
          { id: 'a', text: '""  (empty string)' },
          { id: 'b', text: '"0"  (string zero)' },
          { id: 'c', text: '-1' },
        ],
        answer: 'a',
        explanation: 'Only emptiness yields False; "0" is a non-empty string and -1 is a non-zero number, both truthy.',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'data = []\nif data:\n    print("yes")\nelse:\n    print("no")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'no' },
          { id: 'b', text: 'yes' },
          { id: 'c', text: 'error' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Print "empty" if the list is empty and "full" otherwise.',
        expected: 'items = []\nif items:\n    print("full")\nelse:\n    print("empty")',
        expectedOutput: 'empty',
        hint: 'An empty list is falsy, so if items: fails for it.',
      },
    ],
  },
  {
    id: 'm6-l1-why-loops-exist',
    title: 'Why loops exist',
    minutes: 5,
    difficulty: 'beginner',
    objectives: [
      'Recognise repeated code as a signal to loop',
      'Explain what a loop iteration is',
      'Choose the right loop for a job (for vs while)',
    ],
    content: [
      {
        t: 'p',
        text: 'Programs often need to repeat work: print ten numbers, check every row of data, wait until the user guesses right. Copy pasting the same lines is slow and fragile — a loop runs a block many times.',
      },
      {
        t: 'code',
        code: 'for i in range(3):\n    print(i)',
        output: '0\n1\n2',
      },
      {
        t: 'list',
        items: [
          'for loops — repeat a known number of times or once per item in a collection. "Do this for each thing."',
          'while loops — repeat while a condition stays true. "Keep going until X happens."',
        ],
      },
    ],
    examples: [
      { code: 'greeting = "hi"\nfor i in range(2):\n    print(greeting)', output: 'hi\nhi' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting that while needs you to eventually change the condition, or it never stops.', fix: 'Make sure something inside the loop changes each round, or use break.' },
    ],
    tips: ['A loop body like a function body: everything inside is the repeated unit. Indentation marks where the loop ends.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'beginner',
        xp: 5,
        question: 'What is one iteration of a loop?',
        options: [
          { id: 'a', text: 'One single pass through the loop body' },
          { id: 'b', text: 'The whole loop completing forever' },
          { id: 'c', text: 'The indentation block' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which loop should you use to print each item of a list?',
        options: [
          { id: 'a', text: 'for item in items:' },
          { id: 'b', text: 'while items: without any change' },
          { id: 'c', text: 'A loop with no condition' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'for n in range(2):\n    print("run")',
        question: 'How many times does "run" print?',
        options: [
          { id: 'a', text: '2' },
          { id: 'b', text: '1' },
          { id: 'c', text: '3' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm6-l4-loop-counters',
    title: 'Loop counters',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Track totals and counts while looping',
      'Use a running total variable',
      'Compute an average inside a loop',
    ],
    content: [
      {
        t: 'p',
        text: 'A counter is a variable you update on every iteration — adding to a total, counting matches, or tracking the largest value seen so far.',
      },
      {
        t: 'code',
        code: 'total = 0\nfor x in [3, 8, 4]:\n    total += x\nprint(total)',
        output: '15',
      },
      {
        t: 'note',
        title: 'Accumulate before the loop',
        text: 'Set total = 0 above the loop, then add inside. If you reset it inside the loop, it resets every round.',
      },
    ],
    syntax: [
      { name: 'running total', code: 'total = 0\nfor n in nums:\n    total += n', desc: 'Adds each item to the running sum' },
    ],
    examples: [
      { code: 'count = 0\nfor c in "banana":\n    if c == "a":\n        count += 1\nprint(count)', output: '3' },
    ],
    commonMistakes: [
      { mistake: 'Counting with count += 1 inside an if, but forgetting the else branch updates it too.', fix: 'Only bump the counter where you mean to count; keep totals and counters separate variables.' },
      { mistake: 'Forgetting initialisation → NameError.', fix: 'Always create the counter with = 0 before the loop.' },
    ],
    tips: ['name your counters after what they hold: total, tries, matches — readers thank you.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 's = 0\nfor i in range(1, 4):\n    s += i\nprint(s)',
        question: 'What is printed? (1+2+3)',
        options: [
          { id: 'a', text: '6' },
          { id: 'b', text: '3' },
          { id: 'c', text: '0' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Count how many vowels (a and e only) appear in "banana". Print the count. (b-a-n-a-n-a has 3 a’s)',
        expected: 'word = "banana"\ncount = 0\nfor c in word:\n    if c == "a" or c == "e":\n        count += 1\nprint(count)',
        expectedOutput: '3',
        hint: 'Loop over the string, bump a counter when the letter matches.',
      },
    ],
  },
  {
    id: 'm6-l6-nested-loops',
    title: 'Nested loops',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Put a loop inside a loop',
      'Explain how inner and outer loops interact',
      'Build a row × column pattern',
    ],
    content: [
      {
        t: 'p',
        text: 'A loop body can contain another loop. For each run of the outer loop, the inner loop runs completely. This is how you build grids and rows.',
      },
      {
        t: 'code',
        code: 'for row in range(2):\n    for col in range(3):\n        print(col, end=" ")\n    print()',
        output: '0 1 2 \n0 1 2 ',
      },
      {
        t: 'note',
        title: 'Runs = outer × inner',
        text: '2 outer iterations × 3 inner = 6 inner prints. The outer variable stays fixed while the inner spins.',
      },
    ],
    examples: [
      { code: 'for i in range(3):\n    print("*" * (i + 1))', output: '*\n**\n***' },
    ],
    commonMistakes: [
      { mistake: 'Reusing the same loop variable name for both loops.', fix: 'Use different names (i and j) so you can refer to each.' },
    ],
    tips: ['Draw the grid on paper first: rows change slowly, columns change quickly.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'for i in range(2):\n    for j in range(2):\n        print(i, j)',
        question: 'How many lines print?',
        options: [
          { id: 'a', text: '4' },
          { id: 'b', text: '2' },
          { id: 'c', text: '1' },
        ],
        answer: 'a',
        explanation: 'Outer runs 2 times, inner runs 2 times each → 4 total.',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Use nested loops to print a 3x2 grid of "x": print one row of two x’s per line, three rows total. Output must be exactly "xx" on each of 3 lines.',
        expected: 'for row in range(3):\n    for col in range(2):\n        print("x", end=" ")\n    print()',
        expectedOutput: 'xx',
        hint: 'print("x", end=" ") avoids a newline after each x; print() after the inner loop ends the row.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'If the outer loop runs 3 times and the inner runs 4 times, how many times does the innermost body run?',
        options: [
          { id: 'a', text: '12' },
          { id: 'b', text: '7' },
          { id: 'c', text: '4' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm5',
    slug: 'conditions',
    title: 'Conditions',
    difficulty: 'easy',
    description: 'if, elif, else, comparisons, logical operators and truthiness.',
    lessons: [
      'l2-1-if-elif-else',
      'm5-l2-nested-conditions',
      'm5-l3-logical-conditions',
      'm5-l4-truthy-and-falsy-values',
    ],
    projects: ['s5-age-checker', 's5-grade-calculator', 's5-login-checker'],
    quiz: {
      id: 'quiz-m5',
      xp: 45,
      title: 'Conditions quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which is the correct structure for a three-way branch?',
          options: [
            { id: 'a', text: 'if X: … elif Y: … else: …' },
            { id: 'b', text: 'if X: … else X: … elif: …' },
            { id: 'c', text: 'if X and Y: … otherwise: …' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'x = 7\nif x % 2 == 0:\n    print("even")\nelse:\n    print("odd")',
          options: [
            { id: 'a', text: 'odd' },
            { id: 'b', text: 'even' },
            { id: 'c', text: 'nothing' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(not False and True)',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: 'False' },
            { id: 'c', text: 'None' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What is the entire list of falsy values that are NOT the built-in False?',
          options: [
            { id: 'a', text: '0, 0.0, "", [], {}, set(), None' },
            { id: 'b', text: '0 and "" only' },
            { id: 'c', text: '[] and {} only' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Python short-circuits: in "a or b", if a is True, b is not evaluated.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'n = 5\nif n > 3:\n    if n < 10:\n        print("middle")',
          options: [
            { id: 'a', text: 'middle' },
            { id: 'b', text: 'nothing' },
            { id: 'c', text: 'error' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm6',
    slug: 'loops',
    title: 'Loops',
    difficulty: 'easy',
    description: 'for, while, range, loop counters, break/continue/pass and nested loops.',
    lessons: [
      'm6-l1-why-loops-exist',
      'l2-2-for-loops',
      'l2-3-while-loops',
      'm6-l4-loop-counters',
      'l2-4-break-continue-pass',
      'm6-l6-nested-loops',
    ],
    projects: ['s6-multiplication-table', 's6-guessing-game', 's6-pattern-generator'],
    quiz: {
      id: 'quiz-m6',
      xp: 45,
      title: 'Loops quiz',
      questions: [
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'for i in range(3):\n    print(i, end=" ")',
          options: [
            { id: 'a', text: '0 1 2 ' },
            { id: 'b', text: '1 2 3 ' },
            { id: 'c', text: '0 1 2 3 ' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'x = 5\nwhile x > 2:\n    print(x, end=" ")\n    x -= 1',
          options: [
            { id: 'a', text: '5 4 3 ' },
            { id: 'b', text: '5 4 3 2 ' },
            { id: 'c', text: '5 4 3 2 1 ' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which keyword jumps immediately to the next iteration of a loop?',
          options: [
            { id: 'a', text: 'continue' },
            { id: 'b', text: 'break' },
            { id: 'c', text: 'pass' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'for i in range(5):\n    if i == 2:\n        continue\n    print(i, end=" ")',
          options: [
            { id: 'a', text: '0 1 3 4 ' },
            { id: 'b', text: '0 1 2 3 4 ' },
            { id: 'c', text: '0 1 4 ' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'An infinite loop happens when…',
          options: [
            { id: 'a', text: 'The while condition never becomes false' },
            { id: 'b', text: 'The loop body is indented' },
            { id: 'c', text: 'range() is used' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 's = 0\nfor n in range(1, 5):\n    s += n\nprint(s)',
          options: [
            { id: 'a', text: '10' },
            { id: 'b', text: '15' },
            { id: 'c', text: '5' },
          ],
          answer: 'a',
          explanation: '1+2+3+4 = 10.',
        },
      ],
    },
  },
]