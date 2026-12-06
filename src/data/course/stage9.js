// ============================================================================
// Stage 9 — Pythonic Code (modules 21-24)
// ============================================================================

export const stage = {
  number: 9,
  id: 's9',
  slug: 'pythonic-code',
  title: 'Pythonic Code',
  icon: '🐍',
  description: 'Write code the way Python intends: comprehensions, iterators, generators, decorators and context managers.',
}

export const lessons = [
  {
    id: 'm21-l2-enumerate-zip-any-all',
    title: 'enumerate, zip, any and all',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Loop with an index using enumerate',
      'Pair sequences with zip',
      'Collapse conditions with any and all',
    ],
    content: [
      {
        t: 'p',
        text: 'These four built-ins replace awkward manual patterns. enumerate gives you (index, item) pairs, zip marches multiple lists in parallel, and any/all turn a collection of booleans into one verdict.',
      },
      {
        t: 'code',
        code: 'names = ["Ada", "Grace", "Linus"]\nfor i, name in enumerate(names, 1):\n    print(i, name)\n\na = [1, 2, 3]\nb = [4, 5, 6]\nfor x, y in zip(a, b):\n    print(x + y)\n\nprint(any(x > 2 for x in a))\nprint(all(x > 0 for x in a))',
        output: '1 Ada\n2 Grace\n3 Linus\n5\n7\n9\nTrue\nTrue',
      },
    ],
    syntax: [
      { name: 'enumerate', code: 'for i, x in enumerate(items):', desc: 'i is 0, 1, 2… (pass start=1 to begin at 1)' },
      { name: 'zip', code: 'for x, y in zip(a, b):', desc: 'Pairs elements positionally' },
      { name: 'any/all', code: 'any(cond(x) for x in xs)', desc: 'True if at least one / all hold' },
    ],
    examples: [
      {
        code: 'prices = {"apple": 10, "pear": 5}\nprint(all(price > 3 for price in prices.values()))',
        output: 'True',
      },
    ],
    commonMistakes: [
      { mistake: 'Writing index = 0; index += 1 loops manually.', fix: 'enumerate handles the counter.' },
      { mistake: 'any/all mixed up: any = at least one, all = every single one.', fix: 'Read them as "∃" and "∀".' },
    ],
    tips: ['zip stops at the shortest sequence — pair lengths deliberately.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'print(list(zip([1, 2], [3, 4, 5])))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '[(1, 3), (2, 4)]' },
          { id: 'b', text: '[(1, 3), (2, 4), (2, 5)]' },
          { id: 'c', text: '[(1, 3), (2, 4), (None, 5)]' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'any(x == 0 for x in [1, 2, 3]) returns…',
        options: [
          { id: 'a', text: 'False' },
          { id: 'b', text: 'True' },
          { id: 'c', text: '0' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Loop over the list data, printing each item numbered from 1.',
        starter: 'data = ["a", "b", "c"]\nfor i, item `______` enumerate(data, 1):\n    print(i, item)',
        expected: 'data = ["a", "b", "c"]\nfor i, item in enumerate(data, 1):\n    print(i, item)',
        hint: 'Join iterable and index with "in".',
      },
    ],
  },
  {
    id: 'm21-l3-map-filter-sorted',
    title: 'map, filter and sorted',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Transform sequences with map',
      'Keep only some elements with filter',
      'Sort with custom keys using sorted',
    ],
    content: [
      {
        t: 'p',
        text: 'map applies a function to every element, filter keeps the ones where a predicate is true, and sorted returns a new ordered list — optionally keyed by a function returning the sortable value.',
      },
      {
        t: 'code',
        code: 'values = [1, -2, 3, -4]\nprint(list(map(abs, values)))\nprint(list(filter(lambda x: x > 0, values)))\nprint(sorted(values, key=abs))\nprint(sorted(values, key=abs, reverse=True))',
        output: '[1, 2, 3, 4]\n[1, 3]\n[1, -2, 3, -4]\n[-4, 3, -2, 1]',
      },
    ],
    syntax: [
      { name: 'map', code: 'map(fn, iterable)', desc: 'Apply fn to each element (lazy)' },
      { name: 'filter', code: 'filter(fn, iterable)', desc: 'Keep elements where fn is truthy' },
      { name: 'sorted', code: 'sorted(iterable, key=fn)', desc: 'New list ordered by fn value' },
    ],
    examples: [
      { code: 'words = ["banana", "kiwi"]\nprint(sorted(words, key=len))', output: "['kiwi', 'banana']" },
    ],
    commonMistakes: [
      { mistake: 'Forgetting map/filter are lazy — wrap in list().', fix: 'list(map(...)) or use a comprehension (often clearer).' },
      { mistake: 'reverse=True reverses the whole order, not the sort direction per se.', fix: 'For descending by key use key with reverse=True.' },
    ],
    tips: ['Comprehensions usually read better than map/filter — these are the tools you reach for when a helper function already exists.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'print(list(map(lambda x: x * 2, [1, 2, 3])))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '[2, 4, 6]' },
          { id: 'b', text: '[1, 2, 3, 1, 2, 3]' },
          { id: 'c', text: '[1, 4, 9]' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'filter keeps elements where the callable returns…',
        options: [
          { id: 'a', text: 'A truthy value' },
          { id: 'b', text: 'A string' },
          { id: 'c', text: 'Exactly 1' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Sort the list fruit = ["kiwi", "banana", "fig"] by length using sorted(key=len) and print the result.',
        expected: 'fruit = ["kiwi", "banana", "fig"]\nprint(sorted(fruit, key=len))',
        expectedOutput: "['fig', 'kiwi', 'banana']",
        hint: 'len is the key function that tells sorted what to compare.',
      },
    ],
  },
  {
    id: 'm22-l1-iterables-and-iterators',
    title: 'Iterables and iterators',
    minutes: 8,
    difficulty: 'intermediate',
    objectives: [
      'Explain iterable vs iterator',
      'Use iter() and next()',
      'Recognise lazy sequences',
    ],
    content: [
      {
        t: 'p',
        text: 'An iterable is anything for-loopable (list, tuple, dict, range, file). An iterator is the object that produces one value at a time via next(). iter(iterable) makes an iterator; a for loop does this for you.',
      },
      {
        t: 'code',
        code: 'it = iter([10, 20, 30])\nprint(next(it))\nprint(next(it))\nprint(next(it))',
        output: '10\n20\n30',
      },
      {
        t: 'note',
        title: 'One-shot',
        text: 'Iterators are one-shot: the third next() on a shorter collection raises StopIteration. That is why you cannot iterate a generator twice.',
      },
    ],
    syntax: [
      { name: 'make iterator', code: 'it = iter(my_list)', desc: 'Get an iterator for an iterable' },
      { name: 'advance', code: 'next(it)', desc: 'Pull the next value' },
    ],
    examples: [
      { code: 'd = {"x": 1, "y": 2}\nprint(next(iter(d)))', output: 'x' },
    ],
    commonMistakes: [
      { mistake: 'Calling next() on a list (TypeError: list is not an iterator).', fix: 'iter() first.' },
      { mistake: 'Reusing a consumed iterator.', fix: 'Make a new one with iter().' },
    ],
    tips: ['for handles iter()/next()/StopIteration for you — only go manual when you need fine control.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which of these is an iterable?',
        options: [
          { id: 'a', text: 'A list' },
          { id: 'b', text: 'next()' },
          { id: 'c', text: 'StopIteration' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Calling next() on a finished iterator raises…',
        options: [
          { id: 'a', text: 'StopIteration' },
          { id: 'b', text: 'IndexError' },
          { id: 'c', text: 'ValueError' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm23-l1-functions-as-objects-and-closures',
    title: 'Functions as objects and closures',
    minutes: 9,
    difficulty: 'advanced',
    objectives: [
      'Treat functions as first-class values',
      'Write closures that capture state',
      'Explain when a nested function remembers its surroundings',
    ],
    content: [
      {
        t: 'p',
        text: 'Functions are objects: assign them, pass them, return them. A closure is a nested function that remembers variables from its enclosing scope even after that scope exits.',
      },
      {
        t: 'code',
        code: 'def make_adder(n):\n    def adder(x):\n        return x + n\n    return adder\n\nadd5 = make_adder(5)\nprint(add5(10))\nprint(add5(1))',
        output: '15\n6',
      },
    ],
    syntax: [
      { name: 'pass fn', code: 'sorted(people, key=by_age)', desc: 'Function values as arguments' },
      { name: 'closure', code: 'def outer(a):\n    def inner(b): return a + b\n    return inner', desc: 'inner captures a' },
    ],
    examples: [
      {
        code: 'def greet(prefix):\n    return lambda name: prefix + name\n\nhi = greet("Hi ")\nprint(hi("Neo"))',
        output: 'Hi Neo',
      },
    ],
    commonMistakes: [
      { mistake: 'Expecting late-bound loop variables to loop values.', fix: 'Capture via a default argument (lambda x, i=i: ...) or a factory function.' },
    ],
    tips: ['If you find yourself copying the same three arguments, a closure is likely neater.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'advanced',
        xp: 20,
        starter: 'def f():\n    n = 2\n    return lambda: n\n\ng = f()\nprint(g())',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '2' },
          { id: 'b', text: 'lambda' },
          { id: 'c', text: 'NameError' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'A closure is a function that…',
        options: [
          { id: 'a', text: 'Remembers variables from its enclosing scope' },
          { id: 'b', text: 'Runs at import time' },
          { id: 'c', text: 'Closes over a file' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm23-l2-decorators-in-practice',
    title: 'Decorators in practice',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Synthesise what a decorator is',
      'Write a decorator that times or logs a function',
      'Understand wraps',
    ],
    content: [
      {
        t: 'p',
        text: 'A decorator is a function that takes a function and returns a wrapped version. @deco above a def is sugar for func = deco(func).',
      },
      {
        t: 'code',
        code: 'import time, functools\n\ndef timed(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        start = time.time()\n        out = fn(*args, **kwargs)\n        print(f"{fn.__name__} took {time.time() - start:.3f}s")\n        return out\n    return wrapper\n\n@timed\ndef work():\n    return sum(range(1000))\n\nprint(work())',
        output: 'work took 0.000s\n499500',
      },
    ],
    syntax: [
      { name: 'decorate', code: '@timed\ndef work(): …', desc: 'Equivalent to work = timed(work)' },
      { name: 'wraps', code: '@functools.wraps(fn)', desc: 'Keep the original name and docstring' },
    ],
    examples: [
      { code: '@timed\ndef fast():\n    return 1', output: 'fast took 0.000s\n1' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting *args, **kwargs in wrapper so decorated functions cannot take arguments.', fix: 'Always forward arguments through the wrapper.' },
      { mistake: 'Skipping functools.wraps and losing the function name in tracebacks.', fix: 'Wrap the wrapper with @functools.wraps(fn).' },
    ],
    tips: ['A decorator is just a higher-order function — you already knew the ingredients.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: '@toggle above def f (with toggle a function) is equivalent to…',
        options: [
          { id: 'a', text: 'f = toggle(f)' },
          { id: 'b', text: 'f = f(toggle)' },
          { id: 'c', text: 'toggle(f)()' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Why forward *args, **kwargs through a wrapper?',
        options: [
          { id: 'a', text: 'So the decorated function still accepts any arguments' },
          { id: 'b', text: 'They are required syntax' },
          { id: 'c', text: 'To slow the function down' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm24-l1-context-managers-with',
    title: 'with and context managers',
    minutes: 9,
    difficulty: 'advanced',
    objectives: [
      'Explain what with guarantees',
      'Use context managers for files, locks and transactions',
      'Write your own with __enter__/__exit__',
    ],
    content: [
      {
        t: 'p',
        text: 'The with statement guarantees cleanup — the file is closed (or lock released) even when an exception flies. Built-ins such as open() are context managers.',
      },
      {
        t: 'code',
        code: 'with open("demo.txt", "w") as f:\n    f.write("hello")\n# f is closed here, no matter what\n\nclass Manager:\n    def __enter__(self):\n        print("entering")\n        return self\n    def __exit__(self, *exc):\n        print("exiting")\n\nwith Manager() as m:\n    print("inside")',
        output: 'entering\ninside\nexiting',
      },
    ],
    syntax: [
      { name: 'with', code: 'with open(p, "r") as f: …', desc: 'Auto-close on exit' },
      { name: 'custom', code: '__enter__ / __exit__', desc: 'Define setup and teardown' },
    ],
    examples: [
      {
        code: 'with open("a.txt", "w") as f:\n    f.write("line\\n")\nprint("written ok")',
        output: 'written ok',
      },
    ],
    commonMistakes: [
      { mistake: 'Leaving file handle leaks by opening without with.', fix: 'Always with open(...).' },
      { mistake: 'Closing inside the body then relying on __exit__ too.', fix: 'Let __exit__ do it once.' },
    ],
    tips: ['If an object has a "close", "release" or "commit" method, chances are it is meant to be used with with.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'The main promise of with is…',
        options: [
          { id: 'a', text: 'Cleanup runs even if an error occurs inside the block' },
          { id: 'b', text: 'Faster I/O' },
          { id: 'c', text: 'The block runs twice' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Which methods define a custom context manager?',
        options: [
          { id: 'a', text: '__enter__ and __exit__' },
          { id: 'b', text: '__init__ and __str__' },
          { id: 'c', text: '__next__ and __iter__' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm24-l2-contextlib',
    title: 'contextlib shortcuts',
    minutes: 8,
    difficulty: 'advanced',
    objectives: [
      'Skip errors with contextlib.suppress',
      'Redirect output with redirect_stdout',
      'Build a context manager with @contextmanager',
    ],
    content: [
      {
        t: 'p',
        text: 'contextlib ships handy manager recipes. suppress hides specific exceptions, redirect_stdout captures prints, and @contextmanager turns a generator function into a context manager.',
      },
      {
        t: 'code',
        code: 'import contextlib, io, os\n\nwith contextlib.suppress(FileNotFoundError):\n    os.remove("missing.txt")\n\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    print("captured")\nprint("buffer:", buf.getvalue())',
        output: 'buffer: captured\n',
      },
    ],
    syntax: [
      { name: 'suppress', code: 'with contextlib.suppress(FileNotFoundError):', desc: 'Ignore listed exceptions' },
      { name: 'redirect', code: 'with contextlib.redirect_stdout(buf):', desc: 'Trap print output' },
      { name: 'contextmanager', code: '@contextlib.contextmanager\ndef mgr(): …', desc: 'Generator-based manager' },
    ],
    examples: [
      { code: 'import contextlib\nwith contextlib.suppress(ValueError):\n    int("not a number")\nprint("survived")', output: 'survived' },
    ],
    commonMistakes: [
      { mistake: 'suppressing every exception (BaseException) — hide away real bugs.', fix: 'List the specific exceptions you expect.' },
    ],
    tips: ['suppress(x) is the modern replacement for try/except: pass blocks.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'contextlib.suppress(FileNotFoundError)…',
        options: [
          { id: 'a', text: 'Ignores exactly that error type' },
          { id: 'b', text: 'Deletes unmatched files' },
          { id: 'c', text: 'Prints the error twice' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: '@contextlib.contextmanager decorates…',
        options: [
          { id: 'a', text: 'A generator function, turning it into a context manager' },
          { id: 'b', text: 'A class with __init__' },
          { id: 'c', text: 'A function that returns nothing' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm21',
    slug: 'pythonic-tricks',
    title: 'Pythonic Tricks',
    difficulty: 'easy',
    description: 'Comprehensions, enumerate, zip, any/all, map, filter and sorted.',
    lessons: ['l3-4-comprehensions', 'm21-l2-enumerate-zip-any-all', 'm21-l3-map-filter-sorted'],
    quiz: {
      id: 'quiz-m21',
      xp: 45,
      title: 'Pythonic Tricks quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which builds a list of squares for 0..4?',
          options: [
            { id: 'a', text: '[x**2 for x in range(5)]' },
            { id: 'b', text: '[x**2] in range(5)' },
            { id: 'c', text: 'map(square, 5)' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print([n for n in range(6) if n % 2 == 0])',
          options: [
            { id: 'a', text: '[0, 2, 4]' },
            { id: 'b', text: '[1, 3, 5]' },
            { id: 'c', text: '[2, 4, 6]' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'for i, item in enumerate(items) gives i as…',
          options: [
            { id: 'a', text: '0, 1, 2…' },
            { id: 'b', text: '1, 2, 3…' },
            { id: 'c', text: 'Random indexes' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'zip([1, 2, 3], ["a", "b"]) yields…',
          options: [
            { id: 'a', text: '[(1, "a"), (2, "b")] — stops at shortest' },
            { id: 'b', text: '[(1, "a"), (2, "b"), (3, None)]' },
            { id: 'c', text: 'Error' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which returns True if every value satisfies the condition?',
          options: [
            { id: 'a', text: 'all(cond(x) for x in xs)' },
            { id: 'b', text: 'any(cond(x) for x in xs)' },
            { id: 'c', text: 'each(cond(x) for x in xs)' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What does key=len do in sorted(words, key=len)?',
          options: [
            { id: 'a', text: 'Sorts by the length of each word' },
            { id: 'b', text: 'Sorts alphabetically' },
            { id: 'c', text: 'Removes long words' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm22',
    slug: 'iterators-and-generators',
    title: 'Iterators and Generators',
    difficulty: 'intermediate',
    description: 'Iterables, iterators, next(), generators and yield.',
    lessons: ['m22-l1-iterables-and-iterators', 'l8-1-generators-decorators-context'],
    quiz: {
      id: 'quiz-m22',
      xp: 45,
      title: 'Iterators and Generators quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'A generator function is identified by the keyword…',
          options: [
            { id: 'a', text: 'yield' },
            { id: 'b', text: 'return' },
            { id: 'c', text: 'iterate' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What makes generators memory-friendly?',
          options: [
            { id: 'a', text: 'They produce values one at a time, not all at once' },
            { id: 'b', text: 'They compress data' },
            { id: 'c', text: 'They use tuples' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'When a generator hits the end, subsequent next() raises…',
          options: [
            { id: 'a', text: 'StopIteration' },
            { id: 'b', text: 'GeneratorExit' },
            { id: 'c', text: 'Return' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'iter([1, 2]) then next(it) twice, then next(it) again — the final call…',
          options: [
            { id: 'a', text: 'Raises StopIteration' },
            { id: 'b', text: 'Returns 1' },
            { id: 'c', text: 'Returns None' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'gen = (x for x in range(3)) creates…',
          options: [
            { id: 'a', text: 'A generator object' },
            { id: 'b', text: 'A list [0, 1, 2]' },
            { id: 'c', text: 'A tuple (0, 1, 2)' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Generator functions run their entire body immediately when called.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
      ],
    },
  },
  {
    id: 'm23',
    slug: 'closures-and-decorators',
    title: 'Closures and Decorators',
    difficulty: 'advanced',
    description: 'First-class functions, closures, decorators and functools.wraps.',
    lessons: ['m23-l1-functions-as-objects-and-closures', 'm23-l2-decorators-in-practice'],
    quiz: {
      id: 'quiz-m23',
      xp: 45,
      title: 'Closures and Decorators quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: '@widget over def go is sugar for…',
          options: [
            { id: 'a', text: 'go = widget(go)' },
            { id: 'b', text: 'go = go(widget)' },
            { id: 'c', text: 'widget()' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A closure captures…',
          options: [
            { id: 'a', text: 'Variables from the enclosing scope' },
            { id: 'b', text: 'The call stack' },
            { id: 'c', text: 'The GIL' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'functools.wraps preserves…',
          options: [
            { id: 'a', text: 'The original name and docstring' },
            { id: 'b', text: 'The bytecode cache' },
            { id: 'c', text: 'Global variables' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'def outer(v):\n    return lambda x: x + v\nf = outer(10)\nprint(f(5))',
          options: [
            { id: 'a', text: '15' },
            { id: 'b', text: '10' },
            { id: 'c', text: '5' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Decorators are best used to…',
          options: [
            { id: 'a', text: 'Wrap behaviour around functions (logging, timing, auth)' },
            { id: 'b', text: 'Replace every function with a class' },
            { id: 'c', text: 'Speed up imports' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm24',
    slug: 'context-managers',
    title: 'Context Managers',
    difficulty: 'advanced',
    description: 'with, __enter__/__exit__, custom managers and contextlib.',
    lessons: ['l8-1-generators-decorators-context', 'm24-l1-context-managers-with', 'm24-l2-contextlib'],
    quiz: {
      id: 'quiz-m24',
      xp: 45,
      title: 'Context Managers quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which statement guarantees resources are released?',
          options: [
            { id: 'a', text: 'with' },
            { id: 'b', text: 'using' },
            { id: 'c', text: 'defer' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'contextlib.suppress(TypeError) is for…',
          options: [
            { id: 'a', text: 'Ignoring a specific exception type' },
            { id: 'b', text: 'Suppressing the interpreter' },
            { id: 'c', text: 'Deleting functions' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which two methods implement a class-based context manager?',
          options: [
            { id: 'a', text: '__enter__ and __exit__' },
            { id: 'b', text: '__enter__ and __close__' },
            { id: 'c', text: '__del__ and __exit__' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What does __exit__ receive?',
          options: [
            { id: 'a', text: 'Exception type, value and traceback (or None, None, None)' },
            { id: 'b', text: 'The original arguments' },
            { id: 'c', text: 'Nothing at all' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '@contextlib.contextmanager converts…',
          options: [
            { id: 'a', text: 'A generator function into a context manager' },
            { id: 'b', text: 'A list into a manager' },
            { id: 'c', text: 'A class into a function' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'with open(...) as f: closes f automatically when the block ends.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
      ],
    },
  },
]