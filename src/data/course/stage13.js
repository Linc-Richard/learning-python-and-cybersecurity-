// ============================================================================
// Stage 13 — Command-Line and Performance (modules 31-33)
// ============================================================================

export const stage = {
  number: 13,
  id: 's13',
  slug: 'command-line-and-performance',
  title: 'Command-Line and Performance',
  icon: '🚀',
  description: 'Professional CLI tools and going fast: argv, argparse, asyncio and the scarier internals.',
}

export const lessons = [
  {
    id: 'm31-l1-sys-argv-basics',
    title: 'sys.argv basics',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Read command-line arguments',
      'Validate the count of arguments',
      'Write a tiny CLI from scratch',
    ],
    content: [
      {
        t: 'p',
        text: 'sys.argv is a list. Index 0 is the script name; the rest are whatever the user typed after it — always strings.',
      },
      {
        t: 'code',
        code: 'import sys\n\nif len(sys.argv) < 2:\n    print("usage: python greet.py NAME")\n    sys.exit(1)\n\nprint(f"Hello, {sys.argv[1]}!")',
        output: 'Hello, Ada!',
      },
    ],
    syntax: [
      { name: 'argv', code: 'sys.argv', desc: 'CLI arguments list' },
      { name: 'guard', code: 'if len(sys.argv) < 2: sys.exit(1)', desc: 'Require arguments' },
    ],
    examples: [
      { code: 'import sys\nprint(sys.argv[0])', output: 'greet.py' },
    ],
    commonMistakes: [
      { mistake: 'Using sys.argv[1] before checking len → IndexError.', fix: 'Guard with len(sys.argv) first.' },
    ],
    tips: ['Everything from the terminal arrives as a string — convert numbers yourself.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'sys.argv[0] is…',
        options: [
          { id: 'a', text: 'The script name' },
          { id: 'b', text: 'The first given argument' },
          { id: 'c', text: 'The Python version' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Print the second command-line argument if it exists, else print "none".',
        expected: 'import sys\nif len(sys.argv) > 1:\n    print(sys.argv[1])\nelse:\n    print("none")',
        expectedOutput: 'none',
        hint: 'len(sys.argv) > 1 means an argument past the script name exists.',
      },
    ],
  },
  {
    id: 'm31-l2-argparse-cli-apps',
    title: 'argparse CLI apps',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Define options and flags with argparse',
      'Generate --help automatically',
      'Convert argument types safely',
    ],
    content: [
      {
        t: 'p',
        text: 'argparse turns argument parsing into a declaration: parser.add_argument("--count", type=int, default=1) and you get parsing, validation and a free --help.',
      },
      {
        t: 'code',
        code: 'import argparse\n\np = argparse.ArgumentParser(description="Greet someone")\np.add_argument("name")\np.add_argument("--count", type=int, default=1)\nargs = p.parse_args()\n\nfor _ in range(args.count):\n    print(f"Hello {args.name}")',
        output: 'Hello Ada\nHello Ada',
      },
    ],
    syntax: [
      { name: 'positional', code: 'p.add_argument("name")', desc: 'Required value in order' },
      { name: 'optional', code: 'p.add_argument("--count", type=int, default=1)', desc: 'Flag with default' },
    ],
    examples: [
      { code: 'p = argparse.ArgumentParser(); print(bool(p.add_argument))', output: 'True' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting type=int → comparisons with strings.', fix: 'Declare type= when the option is numeric.' },
    ],
    tips: ['argparse exits with code 2 and prints help on invalid input — graceful errors for free.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'add_argument("--count", type=int, default=1) makes --count…',
        options: [
          { id: 'a', text: 'Optional, parsed as int, defaulting to 1' },
          { id: 'b', text: 'Required and always 1' },
          { id: 'c', text: 'A file path' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'argparse automatically provides…',
        options: [
          { id: 'a', text: 'A --help flag' },
          { id: 'b', text: 'Syntax highlighting' },
          { id: 'c', text: 'Auto-testing' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm32-l1-async-await-asyncio',
    title: 'async / await and asyncio',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Distinguish async from sync flow',
      'Write and run a coroutine',
      'Understand the event loop',
    ],
    content: [
      {
        t: 'p',
        text: 'async def makes a coroutine; await yields the event loop control while waiting for I/O. asyncio.run() starts the loop. Real parallelism comes from awaiting many tasks concurrently.',
      },
      {
        t: 'code',
        code: 'import asyncio\n\nasync def say(what, delay):\n    await asyncio.sleep(delay)\n    print(what)\n\nasync def main():\n    await asyncio.gather(\n        say("a", 2),\n        say("b", 1),\n    )\n\nasyncio.run(main())',
        output: 'b\na',
      },
    ],
    syntax: [
      { name: 'coroutine', code: 'async def f(): …', desc: 'Define a coroutine' },
      { name: 'yield control', code: 'await something', desc: 'Wait without blocking the loop' },
      { name: 'run', code: 'asyncio.run(main())', desc: 'Start the event loop' },
    ],
    examples: [
      { code: 'import asyncio\nasync def f():\n    return 1\nprint(asyncio.run(f()))', output: '1' },
    ],
    commonMistakes: [
      { mistake: 'Calling an async function without await → coroutine object, never runs.', fix: 'await it or asyncio.run() top-level.' },
      { mistake: 'Sleeping with time.sleep inside async code → blocks the whole loop.', fix: 'Use await asyncio.sleep().' },
    ],
    tips: ['async shines for I/O (network, files). Pure CPU work is better handled with multiprocessing.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'async def f(): print(1) — calling f() returns…',
        options: [
          { id: 'a', text: 'A coroutine object (nothing runs yet)' },
          { id: 'b', text: '1' },
          { id: 'c', text: 'None' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'asyncio.run(main())…',
        options: [
          { id: 'a', text: 'Runs an event loop until that coroutine finishes' },
          { id: 'b', text: 'Compiles main twice' },
          { id: 'c', text: 'Creates a thread per coroutine' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm32-l2-asyncio-tasks-and-concurrency',
    title: 'Tasks and concurrency',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Create tasks that run concurrently',
      'Use asyncio.gather',
      'Control runaway work with wait_for and timeouts',
    ],
    content: [
      {
        t: 'p',
        text: 'asyncio.create_task schedules a coroutine to run concurrently with others; gather awaits several at once. Timeouts keep slow peers from stalling you.',
      },
      {
        t: 'code',
        code: 'import asyncio\n\nasync def task(name, sec):\n    await asyncio.sleep(sec)\n    return f"{name} done"\n\nasync def main():\n    t1 = asyncio.create_task(task("one", 2))\n    t2 = asyncio.create_task(task("two", 1))\n    results = await asyncio.gather(t1, t2)\n    print(results)\n\nasyncio.run(main())',
        output: "['one done', 'two done']",
      },
    ],
    syntax: [
      { name: 'task', code: 'task = asyncio.create_task(coro())', desc: 'Schedule concurrently' },
      { name: 'gather', code: 'await asyncio.gather(t1, t2)', desc: 'Wait for all' },
      { name: 'timeout', code: 'await asyncio.wait_for(coro(), timeout=3)', desc: 'Bail after 3s' },
    ],
    examples: [
      {
        code: 'import asyncio\nasync def main():\n    t = asyncio.create_task(asyncio.sleep(0.01))\n    await t\n    print("ok")\nasyncio.run(main())',
        output: 'ok',
      },
    ],
    commonMistakes: [
      { mistake: 'Awaiting tasks sequentially instead of gathering → no concurrency.', fix: 'Create all tasks, then gather them.' },
    ],
    tips: ['If you are writing for a server, the framework (aiohttp/FastAPI/Starlette) manages the loop; you just write async handlers.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'asyncio.create_task(coro())…',
        options: [
          { id: 'a', text: 'Schedules the coroutine to run soon, concurrently' },
          { id: 'b', text: 'Blocks until the coroutine ends' },
          { id: 'c', text: 'Runs it on a separate operating system process' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'The right way to wait for several tasks at once is…',
        options: [
          { id: 'a', text: 'await asyncio.gather(*tasks)' },
          { id: 'b', text: 'await tasks one by one in a loop' },
          { id: 'c', text: 'time.sleep(10)' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm33-l1-memory-references-and-mutability',
    title: 'References and mutability',
    minutes: 9,
    difficulty: 'advanced',
    objectives: [
      'Explain that variables hold references, not copies',
      'Anticipate aliasing bugs',
      'Use id() and is to reason about identity',
    ],
    content: [
      {
        t: 'p',
        text: 'a = [1, 2]; b = a — b is not a copy, it is the same list object. Mutating b mutates a too. Mutable types (list, dict, set) alias easily; immutable ones (int, str, tuple) do not.',
      },
      {
        t: 'code',
        code: 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)\n\nc = a.copy()\nc.append(5)\nprint(a)',
        output: '[1, 2, 3, 4]\n[1, 2, 3, 4]',
      },
    ],
    syntax: [
      { name: 'identity', code: 'a is b', desc: 'Same object?' },
      { name: 'copy', code: 'a.copy()', desc: 'Shallow copy' },
    ],
    examples: [
      { code: 'x = 5\ny = x\nprint(x is y)', output: 'True' },
    ],
    commonMistakes: [
      { mistake: 'Assuming b = a copies the list.', fix: 'Use a.copy() or list(a) for a shallow copy.' },
    ],
    tips: ['The classic trap: list.copy() is shallow — nested lists still alias. Deep copy only when you truly need it.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'advanced',
        xp: 20,
        starter: 'a = [1]; b = a; b.append(2)\nprint(a)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '[1, 2]' },
          { id: 'b', text: '[1]' },
          { id: 'c', text: 'Error' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Which copies a list without aliasing it?',
        options: [
          { id: 'a', text: 'b = a.copy()' },
          { id: 'b', text: 'b = a' },
          { id: 'c', text: 'b == a' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm33-l3-threading-and-multiprocessing',
    title: 'Threading and multiprocessing',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Explain the GIL and why CPU work does not parallelise with threads',
      'Use futures for thread/process pools',
      'Choose threads for I/O, processes for CPU',
    ],
    content: [
      {
        t: 'p',
        text: 'The GIL lets only one thread run Python bytecode at a time, so CPU-bound code gains nothing from threads. Instead use processes: multiprocessing.Pool or the modern concurrent.futures.ProcessPoolExecutor. Threads still win for I/O waiting.',
      },
      {
        t: 'code',
        code: 'from concurrent.futures import ThreadPoolExecutor\nimport time\n\ndef fetch(url):\n    time.sleep(0.1)   # pretend network\n    return url\n\nwith ThreadPoolExecutor(max_workers=4) as ex:\n    print(list(ex.map(fetch, ["a", "b", "c"])))',
        output: "['a', 'b', 'c']",
      },
    ],
    syntax: [
      { name: 'pool', code: 'ThreadPoolExecutor(max_workers=4)', desc: 'Managed worker pool' },
      { name: 'map', code: 'ex.map(fn, items)', desc: 'Parallel map' },
    ],
    examples: [
      { code: 'from concurrent.futures import ProcessPoolExecutor\nwith ProcessPoolExecutor() as ex:\n    print(ex.map(lambda x: x * x, [2, 3]).__class__.__name__)', output: 'map_iterator' },
    ],
    commonMistakes: [
      { mistake: 'Threads for CPU-heavy loops → GIL throttles them.', fix: 'ProcessPoolExecutor for CPU, threads for I/O.' },
      { mistake: 'Mutating shared state from many threads → race conditions.', fix: 'Pass data in, return results; avoid shared mutable globals.' },
    ],
    tips: ['If you need results back, pools with map/submit beat hand-rolled thread bookkeeping.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'The GIL means CPython threads…',
        options: [
          { id: 'a', text: 'Share one interpreter for bytecode, poor for CPU-bound work' },
          { id: 'b', text: 'Run truly in parallel on all cores always' },
          { id: 'c', text: 'Cannot exist' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'For CPU-bound number crunching, prefer…',
        options: [
          { id: 'a', text: 'Processes (multiprocessing / ProcessPoolExecutor)' },
          { id: 'b', text: 'More threads' },
          { id: 'c', text: 'asyncio.sleep' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm31',
    slug: 'command-line-apps',
    title: 'Command-Line Apps',
    difficulty: 'easy',
    description: 'From sys.argv to professional argparse interfaces.',
    lessons: ['m31-l1-sys-argv-basics', 'm31-l2-argparse-cli-apps'],
    projects: ['s31-cli-app'],
    quiz: {
      id: 'quiz-m31',
      xp: 40,
      title: 'Command-Line Apps quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'sys.argv always contains…',
          options: [
            { id: 'a', text: 'The script name at index 0, then any arguments' },
            { id: 'b', text: 'Only the arguments' },
            { id: 'c', text: 'The full command line as one string' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What does argparse give you automatically?',
          options: [
            { id: 'a', text: '--help and usage errors' },
            { id: 'b', text: 'A GUI' },
            { id: 'c', text: 'Unit tests' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'type=int on an argparse argument means…',
          options: [
            { id: 'a', text: 'The value is converted to int' },
            { id: 'b', text: 'The value must be a string' },
            { id: 'c', text: 'The flag cannot exist' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'python app.py run --verbose  with parser.add_argument("--verbose", action="store_true") gives verbose = …',
          starter: 'args.verbose',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: '1' },
            { id: 'c', text: 'run' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'To exit a CLI script with a code showing failure you write…',
          options: [
            { id: 'a', text: 'sys.exit(1)' },
            { id: 'b', text: 'quit(0)' },
            { id: 'c', text: 'os.fail()' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Arguments from a terminal are always strings until converted.',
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
    id: 'm32',
    slug: 'async-python',
    title: 'Async Python',
    difficulty: 'advanced',
    description: 'Coroutines, await, the event loop and task-based concurrency.',
    lessons: ['m32-l1-async-await-asyncio', 'm32-l2-asyncio-tasks-and-concurrency'],
    quiz: {
      id: 'quiz-m32',
      xp: 45,
      title: 'Async Python quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'A coroutine is defined with…',
          options: [
            { id: 'a', text: 'async def' },
            { id: 'b', text: 'def async' },
            { id: 'c', text: 'coro def' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'await inside a coroutine…',
          options: [
            { id: 'a', text: 'Yields control to the event loop until the awaited op finishes' },
            { id: 'b', text: 'Blocks the process' },
            { id: 'c', text: 'Creates a thread' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'In async code, for sleeping you should use…',
          options: [
            { id: 'a', text: 'await asyncio.sleep(n)' },
            { id: 'b', text: 'time.sleep(n)' },
            { id: 'c', text: 'sleep(n)' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'asyncio.gather(t1, t2)…',
          options: [
            { id: 'a', text: 'Awaits both tasks and returns their results' },
            { id: 'b', text: 'Runs them sequentially in order given' },
            { id: 'c', text: 'Cancels both' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'async shines for…',
          options: [
            { id: 'a', text: 'I/O-bound work like network requests' },
            { id: 'b', text: 'Heavy CPU math' },
            { id: 'c', text: 'Writing the filesystem slowly' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'asyncio.run(main()) starts a fresh event loop.',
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
    id: 'm33',
    slug: 'advanced-python-internals',
    title: 'Advanced Python',
    difficulty: 'advanced',
    description: 'References, copies, the GIL, threads and processes.',
    lessons: ['m33-l1-memory-references-and-mutability', 'm33-l3-threading-and-multiprocessing'],
    quiz: {
      id: 'quiz-m33',
      xp: 45,
      title: 'Advanced Python quiz',
      questions: [
        {
          type: 'predict',
          question: 'd = {"a": 1}; e = d; e["b"] = 2 — what is d now?',
          starter: 'print(d)',
          options: [
            { id: 'a', text: '{a: 1, b: 2}' },
            { id: 'b', text: '{a: 1}' },
            { id: 'c', text: '{}' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which types are immutable?',
          options: [
            { id: 'a', text: 'tuple, str, int' },
            { id: 'b', text: 'list, dict, set' },
            { id: 'c', text: 'all of them' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The GIL restricts…',
          options: [
            { id: 'a', text: 'Parallel execution of threads within one interpreter' },
            { id: 'b', text: 'The file system' },
            { id: 'c', text: 'Recursion depth' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'For CPU-heavy parallel work use…',
          options: [
            { id: 'a', text: 'Processes' },
            { id: 'b', text: 'Threads only' },
            { id: 'c', text: 'Neither' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A shallow copy vs a deep copy: the shallow copy…',
          options: [
            { id: 'a', text: 'Copies the top level; nested objects still alias' },
            { id: 'b', text: 'Copies everything recursively' },
            { id: 'c', text: 'Does nothing' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'a is b vs a == b: is checks…',
          options: [
            { id: 'a', text: 'Whether they are the same object' },
            { id: 'b', text: 'Whether values are equal' },
            { id: 'c', text: 'Whether both are mutable' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]