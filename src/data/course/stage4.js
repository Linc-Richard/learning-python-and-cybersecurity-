// ============================================================================
// Stage 4 — Functions (module 11)
// ============================================================================

export const stage = {
  number: 4,
  id: 's4',
  slug: 'functions',
  title: 'Functions',
  icon: '🧩',
  description:
    'Reusable blocks of code: defining, calling, parameters, return values, scope, defaults, lambda and recursion.',
}

export const lessons = [
  {
    id: 'm11-l3-default-and-keyword-arguments',
    title: 'Default and keyword arguments',
    minutes: 9,
    difficulty: 'easy',
    objectives: [
      'Give parameters default values',
      'Call functions with keyword arguments',
      'Understand the default-parameter rules',
    ],
    content: [
      {
        t: 'p',
        text: 'A parameter can have a default value used when the caller does not pass it. You can also pass any argument by name — keyword arguments — which makes calls self-documenting.',
      },
      {
        t: 'code',
        code: 'def greet(name, greeting="Hello"):\n    print(greeting, name)\n\ngreet("Ada")\ngreet("Ada", greeting="Hi")',
        output: 'Hello Ada\nHi Ada',
      },
      {
        t: 'note',
        title: 'Defaults are evaluated once',
        text: 'Do not use mutable defaults like def f(items=[]): shared state leaks between calls. Use None as the sentinel instead.',
      },
    ],
    syntax: [
      { name: 'default', code: 'def f(x=10):', desc: 'x defaults to 10 if omitted' },
      { name: 'keyword call', code: 'f(x=5)', desc: 'Pass by parameter name' },
      { name: 'safe default', code: 'def f(items=None):\n    items = items if items is not None else []', desc: 'Fresh list per call' },
    ],
    examples: [
      { code: 'def area(w=1, h=1):\n    return w * h\n\nprint(area())\nprint(area(h=5))', output: '1\n5' },
    ],
    commonMistakes: [
      { mistake: 'Using a mutable default argument.', fix: 'Use None and create the fresh object inside the function.' },
      { mistake: 'Passing positional args after keyword args.', fix: 'Python rule: positional first, keywords after.' },
    ],
    tips: ['Keyword arguments shine for options: send_report(recipient="ops", include_errors=True).'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'def f(x, y=2):\n    return x + y\n\nprint(f(3))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '5' },
          { id: 'b', text: '3' },
          { id: 'c', text: '6' },
        ],
        answer: 'a',
        explanation: 'y uses its default 2, so 3 + 2.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Why is def f(items=[]) risky?',
        options: [
          { id: 'a', text: 'The list is created once and shared across all calls' },
          { id: 'b', text: 'Empty lists cause a SyntaxError' },
          { id: 'c', text: 'It forces the caller to pass items' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Complete the call so it passes with keyword arguments.',
        starter: 'def box(w, h):\n    print(w * h)\n\nbox(w=4, `______`)',
        expected: 'def box(w, h):\n    print(w * h)\n\nbox(w=4, h=6)',
        hint: 'Pass h by name with the value 6.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm11',
    slug: 'functions',
    title: 'Functions',
    difficulty: 'easy',
    description: 'Define and call functions, pass arguments, return values, understand scope.',
    lessons: [
      'l4-1-functions-basics',
      'm11-l3-default-and-keyword-arguments',
      'l4-2-arguments-and-scope',
      'l4-3-advanced-functions',
    ],
    projects: ['s11-menu-app'],
    quiz: {
      id: 'quiz-m11',
      xp: 45,
      title: 'Functions quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'What keyword defines a function?',
          options: [
            { id: 'a', text: 'def' },
            { id: 'b', text: 'function' },
            { id: 'c', text: 'func' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'def add(a, b):\n    return a + b\n\nprint(add(2, 3))',
          options: [
            { id: 'a', text: '5' },
            { id: 'b', text: 'None' },
            { id: 'c', text: '2 3' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'def f(x=5):\n    return x * 2\n\nprint(f())',
          options: [
            { id: 'a', text: '10' },
            { id: 'b', text: '5' },
            { id: 'c', text: 'None' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A lambda is…',
          options: [
            { id: 'a', text: 'A small anonymous function' },
            { id: 'b', text: 'A kind of loop' },
            { id: 'c', text: 'A way to delete variables' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Variables declared inside a function are…',
          options: [
            { id: 'a', text: 'Local — only visible inside that function' },
            { id: 'b', text: 'Global — visible everywhere' },
            { id: 'c', text: 'Per module only' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What does *args collect?',
          options: [
            { id: 'a', text: 'All extra positional arguments as a tuple' },
            { id: 'b', text: 'Extra keyword arguments as a dict' },
            { id: 'c', text: 'Only the first argument' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]