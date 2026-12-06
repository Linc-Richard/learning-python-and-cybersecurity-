// Level 8 — Intermediate and Advanced Python

const level = {
  number: 8,
  title: 'Intermediate / Advanced Python',
  subtitle: 'Iterators, decorators, typing and tests',
  description:
    'Level up with efficient iteration, functions that wrap functions, and the habits (type hints, tests, logging, regex) professional code relies on.',
  lessons: [
    {
      id: 'l8-1-generators-decorators-context',
      number: 1,
      title: 'Generators, Decorators, Context Managers',
      minutes: 10,
      objectives: [
        'Write functions that produce values lazily with yield',
        'Decorate functions with wrapper functions',
        'Understand with and @contextmanager',
      ],
      content: [
        {
          t: 'p',
          text:
            'A generator is a function with yield instead of return. Each call to next() resumes from where it left off, producing values one at a time. This stays memory-light even for huge sequences.',
        },
        { t: 'code', code: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nfor x in countdown(3):\n    print(x)   # 3, 2, 1' },
        {
          t: 'p',
          text:
            'A decorator is a function that takes a function and returns a (wrapped) function. It lets you add behavior — timing, logging, validation — without touching the original code.',
        },
        {
          t: 'code',
          code: 'def shout(func):\n    def wrapper():\n        print("INSIDE")\n        return func().upper()\n    return wrapper\n\n@shout\ndef greeting():\n    return "hello"\n\nprint(greeting())   # INSIDE\n                    # HELLO',
        },
        {
          t: 'p',
          text:
            'Context managers pair with with: they set something up and always tear it down. The @contextmanager decorator turns a generator into one.',
        },
        {
          t: 'note',
          title: 'Lazy = on demand',
          text:
            'Generators compute each value only when asked. list() or a for loop pulls them; until then nothing is stored.',
        },
      ],
      syntax: [
        { name: 'yield', code: 'def g():\n    yield 1', desc: 'Turns a function into a generator.' },
        { name: 'decorator', code: '@deco\ndef f():', desc: 'Wraps f with deco at definition time.' },
      ],
      examples: [
        { code: 'squares = (x * x for x in range(3))   # generator expression\nprint(list(squares))', output: '[0, 1, 4]' },
      ],
      commonMistakes: [
        {
          mistake: 'Expecting a generator to work as a reusable list',
          fix: 'A generator is one-shot — it is exhausted after being consumed. Convert to a list if you need it multiple times.',
        },
      ],
      exercises: [
        {
          id: 'l8-1-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is printed here?',
          starter: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nprint(list(countdown(3)))',
          options: [
            { id: 'a', text: '[3, 2, 1]' },
            { id: 'b', text: '[1, 2, 3]' },
            { id: 'c', text: '3 2 1' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'list() pulls every yielded value into a list.',
          explanation: 'The generator yields 3, 2, 1, collected into [3, 2, 1].',
          xp: 25,
        },
        {
          id: 'l8-1-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What keyword inside a function makes it a generator?',
          options: [
            { id: 'a', text: 'yield' },
            { id: 'b', text: 'return' },
            { id: 'c', text: 'await' },
            { id: 'd', text: 'break' },
          ],
          answer: 'a',
          hint: 'It produces values lazily, one at a time.',
          explanation: 'yield pauses the function and returns a value; the function remembers where it was.',
          xp: 15,
        },
        {
          id: 'l8-1-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Make the wrapper run the original function and return its result.',
          starter: 'def shout(func):\n    def wrapper():\n        `______` func()\n    return wrapper',
          expected: 'return func()',
          hint: 'The wrapped version must still give back what the original returns.',
          explanation: 'return func() calls the original and passes its result out.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a decorator called timer_printer that prints "start" before and "end" after calling the wrapped function.',
        hint: 'Inside wrapper: print("start"), result = func(), print("end"), return result',
        xp: 30,
      },
    },
    {
      id: 'l8-2-typing-logging-testing',
      number: 2,
      title: 'Type Hints, Logging and Testing',
      minutes: 10,
      objectives: [
        'Annotate functions with type hints',
        'Use logging instead of print for diagnostics',
        'Write simple tests and assertions',
      ],
      content: [
        {
          t: 'p',
          text:
            'Type hints describe the shapes of data. They do not enforce anything at runtime — but they let editors and tools (like mypy) catch mistakes and make code self-documenting.',
        },
        { t: 'code', code: 'def add(a: int, b: int) -> int:\n    return a + b\n\nnames: list[str] = ["Ada", "Grace"]' },
        {
          t: 'p',
          text:
            'The logging module gives leveled, timestamped diagnostics instead of scattered print() calls. Log to files, levels, formats — all configurable.',
        },
        { t: 'code', code: 'import logging\nlogging.basicConfig(level=logging.INFO)\nlogging.info("started download")\nlogging.error("download failed")' },
        {
          t: 'p',
          text:
            'Minimal testing: assert checks a claim and raises AssertionError when false. Python unittest and third-party pytest extend this into real test suites.',
        },
        { t: 'code', code: 'def test_add():\n    assert add(2, 3) == 5\n    assert add(-1, 1) == 0' },
        {
          t: 'note',
          title: 'assert is not for input validation',
          text:
            'assert can be stripped under optimization. In production code, validate inputs with explicit if statements raising ValueError.',
        },
      ],
      syntax: [
        { name: 'Type hint', code: 'def f(a: int) -> str:', desc: 'Documents types; not enforced at runtime.' },
        { name: 'assert', code: 'assert condition', desc: 'Raises AssertionError when false.' },
      ],
      examples: [
        { code: 'import unittest\n\nclass TestMath(unittest.TestCase):\n    def test_add(self):\n        self.assertEqual(add(2, 2), 4)', output: 'OK' },
      ],
      commonMistakes: [
        {
          mistake: 'Expecting type hints to reject wrong inputs automatically',
          fix: 'Use a type checker (mypy / pyright) or explicit validation for that.',
        },
      ],
      exercises: [
        {
          id: 'l8-2-e1',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What does the annotation in def add(a: int, b: int) -> int: describe?',
          options: [
            { id: 'a', text: 'Expected argument/return types — documented, not enforced at runtime' },
            { id: 'b', text: 'Runtime checks Python performs automatically' },
            { id: 'c', text: 'The only types the function can ever accept' },
            { id: 'd', text: 'An optimization hint for the compiler' },
          ],
          answer: 'a',
          hint: 'Other tools read these, not the interpreter.',
          explanation: 'Type hints document intent and power tooling; Python ignores them at runtime.',
          xp: 20,
        },
        {
          id: 'l8-2-e2',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does this print?',
          starter: 'def add(a: int, b: int) -> int:\n    return a + b\n\nprint(add(2, 3))',
          options: [
            { id: 'a', text: '5' },
            { id: 'b', text: '2 + 3' },
            { id: 'c', text: 'An error because of the hints' },
            { id: 'd', text: '23' },
          ],
          answer: 'a',
          hint: 'The hints change nothing about execution.',
          explanation: 'The function returns a + b = 5; hints do not alter behavior.',
          xp: 20,
        },
        {
          id: 'l8-2-e3',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Write an assertion that add(2, 3) equals 5.',
          starter: 'assert add(2, 3) `______` 5',
          expected: 'add(2, 3) == 5',
          hint: 'The full expression on the left of assert.',
          explanation: 'assert add(2, 3) == 5 passes when the call returns 5.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Annotate a function average(numbers: list[float]) -> float returning sum(numbers) / len(numbers), and assert it returns 3.0 for [2.0, 4.0].',
        hint: 'def average(numbers: list[float]) -> float:',
        xp: 30,
      },
    },
  ],
}

export default level