// ============================================================================
// Stage 10 — Professional Skills (modules 25-27)
// ============================================================================

export const stage = {
  number: 10,
  id: 's10',
  slug: 'professional-skills',
  title: 'Professional Skills',
  icon: '🛡️',
  description: 'Type hints for clarity, tests that guard your code, and logging that makes debugging sane.',
}

export const lessons = [
  {
    id: 'm25-l3-advanced-type-hints',
    title: 'Advanced type hints',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Annotate containers with generics',
      'Use Optional, Union and type aliases',
      'Explain that hints are for tools and readers, not enforcement',
    ],
    content: [
      {
        t: 'p',
        text: 'Modern hints cover containers, nullable values and unions. mypy (and your editor) reads them; Python itself ignores them at runtime.',
      },
      {
        t: 'code',
        code: 'from typing import Optional, Union\n\ndef lookup(name: str, scores: dict[str, int]) -> Optional[int]:\n    return scores.get(name)\n\ndef double(x: Union[int, float]) -> Union[int, float]:\n    return x * 2',
        output: '',
      },
      {
        t: 'note',
        title: 'str | None in modern Python',
        text: 'Since 3.10 you can write Optional[int] as int | None. Both mean: an int or None.',
      },
    ],
    syntax: [
      { name: 'container', code: 'def f(items: list[int]) -> dict[str, int]', desc: 'Generic annotations' },
      { name: 'optional', code: 'def f(x: Optional[int]) …', desc: 'int or None' },
      { name: 'alias', code: 'Score = dict[str, int]', desc: 'Reusable type alias' },
    ],
    examples: [
      { code: 'from typing import Optional, Union\nprint(Union[int, float], Optional[str])', output: 'typing.Union[int, float]\ntyping.Optional[str]' },
    ],
    commonMistakes: [
      { mistake: 'Using hints as thread to run type-checking at runtime.', fix: 'Hints are documentation for tools/readers. Use mypy in CI to enforce.' },
    ],
    tips: ['Start hinting public function signatures — they pay off immediately in editor autocomplete.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Optional[str] means…',
        options: [
          { id: 'a', text: 'str or None' },
          { id: 'b', text: 'Always a string' },
          { id: 'c', text: 'A list of strings' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Do type hints change runtime behaviour?',
        options: [
          { id: 'a', text: 'No — tools and readers use them' },
          { id: 'b', text: 'Yes — they coerce values' },
          { id: 'c', text: 'Only for dicts' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Fill in the missing annotation: a function returning "Hello " + name.',
        starter: 'def greet(name: str) `______` str:\n    return "Hello " + name',
        expected: 'def greet(name: str) -> str:\n    return "Hello " + name',
        hint: 'Arrow, then the type.',
      },
    ],
  },
  {
    id: 'm26-l1-assertions-and-unittest',
    title: 'assert and unittest',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Use assert for sanity checks',
      'Write test functions and run them with unittest',
      'Explain why tests matter before change',
    ],
    content: [
      {
        t: 'p',
        text: 'assert x == expected raises AssertionError when a condition fails — a fast way to check assumptions. For real tests, unittest.TestCase gives you setUp, assertEqual/assertTrue etc.',
      },
      {
        t: 'code',
        code: 'import unittest\n\ndef double(x):\n    return x * 2\n\nclass TestDouble(unittest.TestCase):\n    def test_doubles_positive(self):\n        self.assertEqual(double(4), 8)\n    def test_doubles_zero(self):\n        self.assertEqual(double(0), 0)\n\nif __name__ == "__main__":\n    unittest.main()',
        output: 'OK',
      },
    ],
    syntax: [
      { name: 'assert', code: 'assert double(4) == 8, "oops"', desc: 'Runtime sanity check' },
      { name: 'test case', code: 'class Test(unittest.TestCase): …', desc: 'Test grouping' },
      { name: 'run', code: 'unittest.main()', desc: 'Discover & run methods named test_*' },
    ],
    examples: [
      { code: 'assert 2 + 2 == 4\nprint("checks passed")', output: 'checks passed' },
    ],
    commonMistakes: [
      { mistake: 'Naming test methods not starting with test_, so they silently never run.', fix: 'Prefix every test method with test_.' },
      { mistake: 'Asserting in production for user input validation.', fix: 'Validation uses if/raise; assert is for programmer assumptions.' },
    ],
    tips: ['One assertion per test keeps failures pinpointable.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Which assertion method checks equality in unittest?',
        options: [
          { id: 'a', text: 'self.assertEqual(a, b)' },
          { id: 'b', text: 'self.equals(a, b)' },
          { id: 'c', text: 'self.check(a == b)' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'A failed assert raises…',
        options: [
          { id: 'a', text: 'AssertionError' },
          { id: 'b', text: 'ValueError' },
          { id: 'c', text: 'SyntaxError' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'advanced',
        xp: 20,
        question: 'Define a test class TestAdd with test method that asserts add(2, 3) == 5 and calls unittest.main(). add(x, y) returns x + y.',
        expected: 'import unittest\n\ndef add(x, y):\n    return x + y\n\nclass TestAdd(unittest.TestCase):\n    def test_adds(self):\n        self.assertEqual(add(2, 3), 5)\n\nif __name__ == "__main__":\n    unittest.main()',
        expectedOutput: '',
        hint: 'Class must subclass unittest.TestCase and the test method must start with test_ to be discovered.',
      },
    ],
  },
  {
    id: 'm27-l1-logging-basics',
    title: 'logging basics',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Replace print debugging with the logging module',
      'Use levels DEBUG, INFO, WARNING, ERROR',
      'Write log records to a file',
    ],
    content: [
      {
        t: 'p',
        text: 'print() chat disappears once a program grows. logging gives levels you can turn on/off globally, timestamps, and destinations (console, file, syslog).',
      },
      {
        t: 'code',
        code: 'import logging\n\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")\nlogging.debug("only shown at DEBUG")\nlogging.info("started")\nlogging.warning("disk almost full")\nlogging.error("mission failed")',
        output: 'INFO started\nWARNING disk almost full\nERROR mission failed',
      },
    ],
    syntax: [
      { name: 'setup', code: 'logging.basicConfig(level=logging.INFO)', desc: 'Configure once' },
      { name: 'log', code: 'logging.warning("message")', desc: 'Record at a level' },
    ],
    examples: [
      { code: 'import logging\nlogging.basicConfig(level=logging.DEBUG)\nlogging.debug("trace")', output: 'DEBUG:root:trace' },
    ],
    commonMistakes: [
      { mistake: 'Logging secrets/keys — filters get scraped.', fix: 'Never log tokens or passwords.' },
      { mistake: 'Using level=ERROR and missing warnings.' , fix: 'DEBUG<INFO<WARNING<ERROR<CRITICAL — set the level intentionally.' },
    ],
    tips: ['The default root logger message format includes the level and logger name.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which level is most verbose?',
        options: [
          { id: 'a', text: 'DEBUG' },
          { id: 'b', text: 'WARNING' },
          { id: 'c', text: 'CRITICAL' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'logging.basicConfig(level=logging.ERROR) shows…',
        options: [
          { id: 'a', text: 'ERROR and CRITICAL only' },
          { id: 'b', text: 'DEBUG and INFO only' },
          { id: 'c', text: 'Everything' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm27-l2-debugging-strategies',
    title: 'Debugging strategies',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Read a traceback to find the failing line',
      'Use print/isolation to bisect a bug',
      'Reproduce, minimise, fix',
    ],
    content: [
      {
        t: 'p',
        text: 'Debugging is a process: reproduce the bug, read the traceback top-to-bottom (the real error is usually near the end), isolate the smallest failing input, then fix and re-run.',
      },
      {
        t: 'code',
        code: 'def total(prices):\n    s = 0\n    for p in prices:\n        s += p\n    return s\n\n# Traceback names the file, line and type (e.g. TypeError)\n# Minimise: total(["1"]) vs total([1]) — one is a string',
        output: '',
      },
      {
        t: 'note',
        title: 'Bisect, don’t guess',
        text: 'Add one print at the midpoint. If the midpoint looks wrong, the bug is before it; else after. Halve the search each time.',
      },
    ],
    syntax: [
      { name: 'traceback', code: 'File "app.py", line 7, in total\n    s += p\nTypeError: …', desc: 'Read the last block first' },
      { name: 'pdb', code: 'import pdb; pdb.set_trace()', desc: 'Drop into an interactive debugger (breakpoint() in 3.7+)' },
    ],
    examples: [
      {
        code: '# Find the failing line: traceback says line 3, in amount\n# Check the value flowing in: print(items) → it is None',
        output: '',
      },
    ],
    commonMistakes: [
      { mistake: 'Reading only the exception type and ignoring the line number.' , fix: 'The traceback line number points exactly where things broke.' },
      { mistake: 'Fixing the symptom (convert to int) without finding the root cause.', fix: 'Ask why str got in there in the first place.' },
    ],
    tips: ['Write the failing test before the fix; the red-to-green cycle proves the fix works.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'The most precise clue in a traceback is usually…',
        options: [
          { id: 'a', text: 'The file name and line number' },
          { id: 'b', text: 'The very first line of the trace' },
          { id: 'c', text: 'The interpreter version' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'When isolating a bug you should…',
        options: [
          { id: 'a', text: 'Find the smallest input that reproduces it' },
          { id: 'b', text: 'Rewrite the whole program' },
          { id: 'c', text: 'Disable exceptions' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm25',
    slug: 'type-hints',
    title: 'Type Hints',
    difficulty: 'easy',
    description: 'Annotations for functions and containers, Optional/Union and aliases.',
    lessons: ['l8-2-typing-logging-testing', 'm25-l3-advanced-type-hints'],
    quiz: {
      id: 'quiz-m25',
      xp: 40,
      title: 'Type Hints quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'def f(x: int) -> str: means…',
          options: [
            { id: 'a', text: 'x is expected int, return expected str' },
            { id: 'b', text: 'x must be a str' },
            { id: 'c', text: 'Returns None' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'list[int] and dict[str, int] are…',
          options: [
            { id: 'a', text: 'Generic/container annotations' },
            { id: 'b', text: 'Runtime converters' },
            { id: 'c', text: 'Syntax errors on older Python' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'Which notation is legal for "int or None"?',
          starter: 'from typing import Optional\nx: `______` = None',
          options: [
            { id: 'a', text: 'Optional[int]' },
            { id: 'b', text: 'OptionalStr' },
            { id: 'c', text: 'Int?None' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Python enforces type hints at runtime.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
        {
          type: 'multiple_choice',
          question: 'Which tool STATICALLY checks hints?',
          options: [
            { id: 'a', text: 'mypy' },
            { id: 'b', text: 'pip' },
            { id: 'c', text: 'venv' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Union[int, float] means…',
          options: [
            { id: 'a', text: 'int or float is acceptable' },
            { id: 'b', text: 'The value is both types at once' },
            { id: 'c', text: 'Neither is allowed' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm26',
    slug: 'testing',
    title: 'Testing',
    difficulty: 'advanced',
    description: 'assert, unittest.TestCase, and a red-green-refactor mindset.',
    lessons: ['l8-2-typing-logging-testing', 'm26-l1-assertions-and-unittest'],
    quiz: {
      id: 'quiz-m26',
      xp: 45,
      title: 'Testing quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'What does assert 1 == 2 do?',
          options: [
            { id: 'a', text: 'Raises AssertionError' },
            { id: 'b', text: 'Returns True' },
            { id: 'c', text: 'Prints 1 == 2' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which method must unittest run for you to run it?',
          options: [
            { id: 'a', text: 'test_anything (prefix test_)' },
            { id: 'b', text: '__init__' },
            { id: 'c', text: 'any Def' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'unittest.TestCase subclasses…',
          options: [
            { id: 'a', text: 'Provide setUp + assert helpers' },
            { id: 'b', text: 'Make functions faster' },
            { id: 'c', text: 'Auto-mock everything' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A common next step after a failing test is…',
          options: [
            { id: 'a', text: 'Write the minimal code that makes it pass' },
            { id: 'b', text: 'Delete the test' },
            { id: 'c', text: 'Increase the timeout' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'assert is appropriate for user-facing input validation.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
        {
          type: 'multiple_choice',
          question: 'Running unittest.main() inside a module runs…',
          options: [
            { id: 'a', text: 'All test_* methods found on TestCase subclasses' },
            { id: 'b', text: 'Only explicitly listed functions' },
            { id: 'c', text: 'The whole file twice' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm27',
    slug: 'logging-and-debugging',
    title: 'Logging and Debugging',
    difficulty: 'intermediate',
    description: 'Structured logging levels, file handlers, and dependable debugging.',
    lessons: ['m27-l1-logging-basics', 'm27-l2-debugging-strategies'],
    quiz: {
      id: 'quiz-m27',
      xp: 40,
      title: 'Logging and Debugging quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Order the levels from least to most severe:',
          options: [
            { id: 'a', text: 'DEBUG, INFO, WARNING, ERROR, CRITICAL' },
            { id: 'b', text: 'CRITICAL, ERROR, WARNING, INFO, DEBUG' },
            { id: 'c', text: 'WARNING, DEBUG, INFO, CRITICAL, ERROR' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'basicConfig(level=logging.INFO) means DEBUG records are…',
          options: [
            { id: 'a', text: 'Ignored' },
            { id: 'b', text: 'Logged too' },
            { id: 'c', text: 'Converted to errors' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The best first read in a long traceback is…',
          options: [
            { id: 'a', text: 'The final block: the error type and the line it occurred on' },
            { id: 'b', text: 'The interpreter banner' },
            { id: 'c', text: 'The middle frames' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The most efficient way to find a bug in a long loop is…',
          options: [
            { id: 'a', text: 'Binary search with a print at the midpoint' },
            { id: 'b', text: 'Reading the whole library' },
            { id: 'c', text: 'Rewriting blindly' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'logging replaces print() for program diagnostics.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'To stop logging secrets you should…',
          options: [
            { id: 'a', text: 'Sanitize messages before logging them' },
            { id: 'b', text: 'Raise the level to CRITICAL' },
            { id: 'c', text: 'Remove the with-block' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]