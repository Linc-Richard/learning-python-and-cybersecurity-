// Level 4 — Functions

const level = {
  number: 4,
  title: 'Functions',
  subtitle: 'Write reusable, organized code',
  description:
    'Break programs into reusable pieces with functions, master arguments, and meet lambdas and recursion.',
  lessons: [
    {
      id: 'l4-1-functions-basics',
      number: 1,
      title: 'Creating Functions',
      minutes: 8,
      objectives: [
        'Define and call functions with def',
        'Understand parameters and arguments',
        'Return values with return',
      ],
      content: [
        {
          t: 'p',
          text:
            'A function packages a reusable piece of behavior. Wrap code in a function and you can call it anywhere, in any order, as often as you like.',
        },
        { t: 'code', code: 'def greet(name):\n    return "Hello, " + name + "!"\n\nmessage = greet("Ada")\nprint(message)' },
        {
          t: 'list',
          items: [
            'def starts every function definition, followed by its name',
            'Parameters are the names the function accepts between parentheses',
            'Arguments are the values you pass when calling it',
            'return sends a value back to the caller — without it the function returns None',
          ],
        },
        {
          t: 'note',
          title: 'print vs return',
          text:
            'print() shows something to the user; return hands a value to the caller. A function that returns a value lets the rest of the program use that value.',
        },
      ],
      syntax: [
        { name: 'def', code: 'def name(param1, param2):\n    return value', desc: 'Defines a callable function.' },
      ],
      examples: [
        { code: 'def double(n):\n    return n * 2\nprint(double(4))', output: '8' },
      ],
      commonMistakes: [
        {
          mistake: 'Defining a function but never calling it',
          fix: 'def only creates the function. You must call it: greet("Ada")',
        },
      ],
      exercises: [
        {
          id: 'l4-1-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is printed by this code?',
          starter: 'def shout():\n    print("hi!")\n\nshout()',
          options: [
            { id: 'a', text: 'hi!' },
            { id: 'b', text: 'shout' },
            { id: 'c', text: 'Nothing' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'The last line calls the function.',
          explanation: 'shout() runs the body, which prints "hi!".',
          xp: 20,
        },
        {
          id: 'l4-1-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What does return do in a function?',
          options: [
            { id: 'a', text: 'Prints a value to the output' },
            { id: 'b', text: 'Sends a value back to the caller' },
            { id: 'c', text: 'Ends the program' },
            { id: 'd', text: 'Starts a new loop' },
          ],
          answer: 'b',
          hint: 'It hands data out of the function, not to the screen.',
          explanation: 'return passes a value back to the caller so other code can use it.',
          xp: 15,
        },
        {
          id: 'l4-1-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Complete double so it returns n multiplied by 2.',
          starter: 'def double(n):\n    `______` n * 2',
          expected: 'return n * 2',
          hint: 'You need the keyword that hands the result back.',
          explanation: 'return n * 2 sends the doubled value back to the caller.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt: 'Write a function rectangle_area(length, width) that returns the area, then print the area of a 5 by 4 rectangle.',
        hint: 'return length * width',
        xp: 30,
      },
    },
    {
      id: 'l4-2-arguments-and-scope',
      number: 2,
      title: 'Parameters, Arguments and Scope',
      minutes: 9,
      objectives: [
        'Use positional and keyword arguments',
        'Set default parameter values',
        'Explain variable scope',
      ],
      content: [
        {
          t: 'p',
          text:
            'Arguments can be passed by position or by keyword. Keyword arguments make calls self-documenting and let you skip optional ones.',
        },
        { t: 'code', code: 'def info(name, age):\n    print(name, "is", age)\n\ninfo("Ada", 36)        # positional\ninfo(age=36, name="Ada")  # keyword' },
        {
          t: 'p',
          text:
            'Default parameters kick in when the caller omits the argument. They are evaluated once, at definition time.',
        },
        {
          t: 'code',
          code: 'def greet(name, greeting="Hello"):\n    return greeting + ", " + name\n\nprint(greet("Ada"))\nprint(greet("Ada", "Goodbye"))',
          output: 'Hello, Ada\nGoodbye, Ada',
        },
        {
          t: 'p',
          text:
            'Scope decides which variables a name refers to. Variables assigned inside a function are local — they do not touch same-named variables outside.',
        },
        {
          t: 'code',
          code: 'x = 10            # global\ndef change():\n    x = 20          # local, a different x\nchange()\nprint(x)           # still 10',
        },
        {
          t: 'note',
          title: 'Avoid globals',
          text:
            'Functions should take inputs as parameters and send outputs through return. Reading or changing globals makes code hard to reason about.',
        },
      ],
      syntax: [
        { name: 'Default param', code: 'def f(name, greeting="Hello")', desc: 'greeting falls back to "Hello" when omitted.' },
      ],
      examples: [
        { code: 'def power(base, exp=2):\n    return base ** exp\nprint(power(3))\nprint(power(3, 3))', output: '9\n27' },
      ],
      commonMistakes: [
        {
          mistake: 'Expecting a local assignment to change a global variable',
          fix: 'Assignment inside a function creates a local name. Return the new value instead.',
        },
      ],
      exercises: [
        {
          id: 'l4-2-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does this print?',
          starter: 'def add(a, b=5):\n    return a + b\n\nprint(add(2))',
          options: [
            { id: 'a', text: '7' },
            { id: 'b', text: '25' },
            { id: 'c', text: '5' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'b uses its default value because no second argument was given.',
          explanation: 'With only one argument, b defaults to 5, so 2 + 5 = 7.',
          xp: 25,
        },
        {
          id: 'l4-2-e2',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does this print?',
          starter: 'x = 10\ndef change():\n    x = 20\nchange()\nprint(x)',
          options: [
            { id: 'a', text: '10' },
            { id: 'b', text: '20' },
            { id: 'c', text: 'Both 10 and 20' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'The x inside change() is a brand new, local variable.',
          explanation: 'change() creates a local x; the global x remains 10.',
          xp: 25,
        },
        {
          id: 'l4-2-e3',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'In f(name, greeting="Hello"), what happens when you call f("Ada")?',
          options: [
            { id: 'a', text: 'It uses the default greeting "Hello"' },
            { id: 'b', text: 'It raises an error' },
            { id: 'c', text: 'greeting becomes None' },
            { id: 'd', text: 'greeting becomes the string "Ada"' },
          ],
          answer: 'a',
          hint: 'That is the whole point of a default parameter.',
          explanation: 'Omitting greeting triggers the default value "Hello".',
          xp: 20,
        },
        {
          id: 'l4-2-e4',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Give greeting a default value of "Hello".',
          starter: 'def greet(name, greeting=`______`):\n    return greeting + " " + name',
          expected: '"Hello"',
          hint: 'A default is just an expression after the equals sign.',
          explanation: 'greeting="Hello" makes the parameter optional with that default.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Write create_profile(name, age, city="Unknown") that returns a one-line description, then call it twice: once with city and once without.',
        hint: 'return f"{name}, {age}, from {city}"',
        xp: 30,
      },
    },
    {
      id: 'l4-3-advanced-functions',
      number: 3,
      title: '*args, **kwargs, Lambda and Recursion',
      minutes: 10,
      objectives: [
        'Accept unlimited arguments with *args and **kwargs',
        'Write small anonymous functions with lambda',
        'Understand recursion',
      ],
      content: [
        {
          t: 'p',
          text:
            '*args collects extra positional arguments into a tuple. **kwargs collects extra keyword arguments into a dict. The names args and kwargs are convention — the stars do the work.',
        },
        { t: 'code', code: 'def total(*args):\n    return sum(args)\n\nprint(total(1, 2, 3, 4))   # 10' },
        { t: 'code', code: 'def fav(**kwargs):\n    return kwargs\n\nprint(fav(cat="Mittens", dog="Rex"))' },
        {
          t: 'p',
          text:
            'A lambda is a one-line anonymous function. Use it where a tiny function is needed once, especially with sorting and mapping.',
        },
        { t: 'code', code: 'double = lambda x: x * 2\nprint(double(5))      # 10\nprint(sorted([3, 1, 2]))    # [1, 2, 3]' },
        {
          t: 'p',
          text:
            'Recursion is a function calling itself on a smaller problem. Every recursive function needs a base case that stops the recursion, or it runs forever.',
        },
        {
          t: 'code',
          code: 'def factorial(n):\n    if n <= 1:\n        return 1      # base case\n    return n * factorial(n - 1)\n\nprint(factorial(5))   # 120',
        },
        {
          t: 'note',
          title: 'Lambda or def?',
          text:
            'Use def for anything with real logic or that you will reuse. Limit lambdas to simple single expressions.',
        },
      ],
      syntax: [
        { name: '*args', code: 'def f(*args)', desc: 'Collects extra positional args into a tuple.' },
        { name: '**kwargs', code: 'def f(**kwargs)', desc: 'Collects extra keyword args into a dict.' },
        { name: 'lambda', code: 'lambda x: x + 1', desc: 'One-expression anonymous function.' },
      ],
      examples: [
        { code: 'words = ["hi", "a", "abc"]\nprint(sorted(words, key=len))', output: "['a', 'hi', 'abc']" },
      ],
      commonMistakes: [
        {
          mistake: 'Recursion without a base case (or an unreachable one)',
          fix: 'Always handle the smallest case first with a clear return.',
        },
      ],
      exercises: [
        {
          id: 'l4-3-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does (lambda x: x + 1)(2) evaluate to?',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '21' },
            { id: 'c', text: '2' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'The lambda adds 1 to its argument; 2 is passed inside the second parentheses.',
          explanation: 'The lambda receives 2 and returns 2 + 1 = 3.',
          xp: 20,
        },
        {
          id: 'l4-3-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'A function defined as def f(*args): receives extra positional arguments packed into what?',
          options: [
            { id: 'a', text: 'A tuple' },
            { id: 'b', text: 'A dictionary' },
            { id: 'c', text: 'A set' },
            { id: 'd', text: 'Nothing — it errors' },
          ],
          answer: 'a',
          hint: '*args is famously "the rest, as a tuple".',
          explanation: '*args collects positional arguments into a tuple.',
          xp: 20,
        },
        {
          id: 'l4-3-e3',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What type does **kwargs pack keyword arguments into?',
          options: [
            { id: 'a', text: 'A tuple' },
            { id: 'b', text: 'A dictionary' },
            { id: 'c', text: 'A list' },
            { id: 'd', text: 'A string' },
          ],
          answer: 'b',
          hint: 'Keywords have names — pairs of name and value.',
          explanation: '**kwargs collects keyword arguments into a dict keyed by argument name.',
          xp: 20,
        },
        {
          id: 'l4-3-e4',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Complete total so it returns the sum of all its arguments.',
          starter: 'def total(*args):\n    return `______`(args)',
          expected: 'sum(',
          hint: 'The built-in that totals an iterable of numbers.',
          explanation: 'sum(args) adds every number collected into args.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a recursive function countdown(n) that prints n to 1. Include the base case that stops at 0.',
        hint: 'if n <= 0: return  then print(n) and call countdown(n - 1)',
        xp: 30,
      },
    },
  ],
}

export default level