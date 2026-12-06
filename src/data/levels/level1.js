// Level 1 — Python Foundations

const level = {
  number: 1,
  title: 'Python Foundations',
  subtitle: 'The essentials: variables, types, I/O and operators',
  description:
    'Learn what Python is, how to run code, and the fundamental building blocks every Python program uses.',
  lessons: [
    {
      id: 'l1-1-what-is-python',
      number: 1,
      title: 'What is Python?',
      minutes: 6,
      objectives: [
        'Explain what Python is and where it is used',
        'Describe the two main ways Python code runs',
        'Run a simple "Hello, world!" program',
      ],
      content: [
        {
          t: 'p',
          text:
            'Python is a general-purpose, high-level programming language created by Guido van Rossum and released in 1991. It focuses on readability, so it reads a lot like plain English — which makes it one of the best first languages to learn.',
        },
        {
          t: 'p',
          text: 'Python is interpreted. The Python interpreter reads your code and runs it line by line.',
        },
        { t: 'code', code: 'print("Hello, world!")', output: 'Hello, world!' },
        {
          t: 'list',
          items: [
            'Web backends and APIs (Django, FastAPI, Flask)',
            'Automation and command-line scripts',
            'Data analysis and machine learning',
            'Desktop applications and games',
          ],
        },
        {
          t: 'p',
          text: 'There are two common ways to run Python code:',
        },
        {
          t: 'list',
          items: [
            'Scripts — write code in a .py file and run it with python my_script.py',
            'REPL — type python in a terminal and execute lines one by one as you go',
          ],
        },
        {
          t: 'note',
          title: 'About this app',
          text:
            'PythonNexus stores its lessons and exercises locally, fully offline. When you press "Run Python", code is executed by the real Python interpreter on your computer through a small local service (python_service). When that service is not running, exercises are still checked using a built-in fallback — you can start the service any time from Settings.',
        },
      ],
      syntax: [
        {
          name: 'print()',
          code: 'print("Hello, world!")',
          desc: 'Writes text (or values) to the output area.',
        },
      ],
      examples: [
        { code: 'print("Hello, world!")', output: 'Hello, world!' },
        { code: 'print("Python", "rocks")\nprint(2 + 3)', output: 'Python rocks\n5' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting the closing parenthesis: print("Hi"',
          fix: 'Every print( needs its matching ). Keep print("Hi") balanced.',
        },
      ],
      exercises: [
        {
          id: 'l1-1-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which statement about Python is true?',
          options: [
            { id: 'a', text: 'It is compiled to machine code before it runs.' },
            { id: 'b', text: 'It is interpreted and focused on readable code.' },
            { id: 'c', text: 'It only runs inside web browsers.' },
            { id: 'd', text: 'It requires a paid license.' },
          ],
          answer: 'b',
          hint: 'Think about how the interpreter executes code, and why beginners are drawn to it.',
          explanation:
            'Python is interpreted (run line by line) and its syntax prioritizes readability, which is exactly why it is often recommended for beginners.',
          xp: 15,
        },
        {
          id: 'l1-1-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What does the call print("Hi") do?',
          options: [
            { id: 'a', text: 'Prints the text Hi to the output' },
            { id: 'b', text: 'Calculates a value silently' },
            { id: 'c', text: 'Raises an error' },
            { id: 'd', text: 'Opens a graphical window' },
          ],
          answer: 'a',
          hint: 'print is short for "print to output".',
          explanation: 'print() displays whatever you give it. It is the most common way to see results.',
          xp: 15,
        },
        {
          id: 'l1-1-e3',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is the output of print(2 + 3)?',
          options: [
            { id: 'a', text: '23' },
            { id: 'b', text: '5' },
            { id: 'c', text: '2 + 3' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'b',
          hint: 'Python evaluates the arithmetic inside the parentheses before printing.',
          explanation: 'Python computes 2 + 3 = 5 first, then prints the result 5.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Without running Python, predict and write down the exact output of: print("a", "b", "c")',
        hint: 'print() joins arguments with a single space.',
        xp: 30,
      },
    },
    {
      id: 'l1-2-print-and-comments',
      number: 2,
      title: 'print() and Comments',
      minutes: 6,
      objectives: [
        'Use print() with different numbers of arguments',
        'Write single-line and multi-line comments',
        'Know what comments are for',
      ],
      content: [
        {
          t: 'p',
          text:
            'You already met print(). Two more details: you can pass several arguments and they are printed separated by a space, and print() automatically adds a newline at the end.',
        },
        { t: 'code', code: 'print("one", "two", "three")', output: 'one two three' },
        {
          t: 'p',
          text: 'Comments are notes for humans. The interpreter ignores them. Use # for a one-line comment and triple quotes for documentation strings (docstrings).',
        },
        {
          t: 'code',
          code: '# This line is ignored by Python\nname = "Ada"\nprint(name)  # comments can sit at the end of a line',
          output: 'Ada',
        },
        {
          t: 'list',
          items: [
            'Explain non-obvious logic to future readers (including future you)',
            'Temporarily disable a line while debugging',
            'Document a function with a docstring: """Does something."""',
          ],
        },
      ],
      syntax: [
        {
          name: 'Comment',
          code: '# this is a comment',
          desc: 'Ignored by the interpreter; a note for readers.',
        },
      ],
      examples: [
        { code: '# greet the user\nprint("Hi", "friend")', output: 'Hi friend' },
      ],
      commonMistakes: [
        {
          mistake: 'Writing // or -- for comments as in other languages',
          fix: 'Python uses the hash symbol # for comments.',
        },
      ],
      exercises: [
        {
          id: 'l1-2-e1',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Complete the line so it prints the word Banana.',
          starter: 'print(`______`)',
          expected: 'print("Banana")',
          expectedOutput: 'Banana',
          hint: 'You need a quoted string inside the parentheses.',
          explanation: 'Strings are written inside matching quotes: print("Banana").',
          xp: 20,
        },
        {
          id: 'l1-2-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which of these lines is a comment?',
          options: [
            { id: 'a', text: '# this is a note' },
            { id: 'b', text: '/ this is a note' },
            { id: 'c', text: '-- this is a note' },
            { id: 'd', text: 'print("this is a note")' },
          ],
          answer: 'a',
          hint: 'It starts with the only official comment character.',
          explanation: 'A line beginning with # is a comment and is ignored by Python.',
          xp: 15,
        },
        {
          id: 'l1-2-e3',
          type: 'fix_bug',
          difficulty: 'medium',
          question: 'This line has a bug. Fix it so it prints correctly.',
          starter: 'print("almost there',
          expected: 'print("almost there")',
          expectedOutput: 'almost there',
          hint: 'Both the string and the function call must be closed.',
          explanation: 'You were missing the closing quote and the closing parenthesis.',
          xp: 25,
        },
        {
          id: 'l1-2-e4',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is the output of print("A", "B")?',
          options: [
            { id: 'a', text: 'A B' },
            { id: 'b', text: '"A", "B"' },
            { id: 'c', text: 'AB' },
            { id: 'd', text: 'A\nB' },
          ],
          answer: 'a',
          hint: 'Multiple arguments are separated by one space.',
          explanation: 'print() joins multiple arguments with a single space, giving A B.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt: 'Write one line that prints two words of your choice with a comment on the same line.',
        hint: 'Comments after code look like: print("x")  # note',
        xp: 30,
      },
    },
    {
      id: 'l1-3-variables-and-naming',
      number: 3,
      title: 'Variables and Naming Rules',
      minutes: 7,
      objectives: [
        'Assign values to variables',
        'Reuse and update variables',
        'Follow Python naming rules',
      ],
      content: [
        {
          t: 'p',
          text:
            'A variable is a named box that holds a value. You create one with a single equals sign: name = value.',
        },
        { t: 'code', code: 'temperature = 22.5\ncity = "Berlin"\nprint(city, temperature)', output: 'Berlin 22.5' },
        {
          t: 'list',
          items: [
            'Names are case-sensitive: age and Age are different variables',
            'Use letters, digits and underscore; must not start with a digit',
            'Use lowercase with underscores inside words (snake_case): total_score',
            'Avoid reserved words like if, for, import, class',
          ],
        },
        {
          t: 'code',
          code: 'count = 1\ncount = count + 1  # reading the old value, storing a new one\nprint(count)',
          output: '2',
        },
        {
          t: 'note',
          title: 'Why naming matters',
          text:
            'Clear names make code read like a story. user_age is better than x or u1. Your future self will thank you.',
        },
      ],
      syntax: [
        {
          name: 'Assignment',
          code: 'name = value',
          desc: 'Binds value to the variable name. One equals sign only.',
        },
      ],
      examples: [
        { code: 'score = 10\nscore = score + 5\nprint(score)', output: '15' },
      ],
      commonMistakes: [
        {
          mistake: 'Using = inside comparisons (if score = 10)',
          fix: '= assigns, == compares. Use == to check equality.',
        },
      ],
      exercises: [
        {
          id: 'l1-3-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which of these is a valid variable name in Python?',
          options: [
            { id: 'a', text: '2cats' },
            { id: 'b', text: 'my_cat' },
            { id: 'c', text: 'my cat' },
            { id: 'd', text: 'my-cat' },
          ],
          answer: 'b',
          hint: 'Digits cannot start a name, and spaces/hyphens are not allowed.',
          explanation: 'my_cat follows snake_case and only uses allowed characters.',
          xp: 15,
        },
        {
          id: 'l1-3-e2',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Store the value 22.5 in a variable named temperature.',
          starter: '`______`',
          expected: 'temperature = 22.5',
          hint: 'pattern: name = value',
          explanation: 'temperature = 22.5 assigns the float to the variable.',
          xp: 20,
        },
        {
          id: 'l1-3-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is the output of the following code?',
          starter: 'name = "Ada"\nprint(name)',
          options: [
            { id: 'a', text: 'Ada' },
            { id: 'b', text: 'name' },
            { id: 'c', text: 'nothing' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'print() receives the value stored in the variable, not the variable name.',
          explanation: 'print(name) prints the value "Ada" that name holds.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt: 'Create two variables (your first name and your age), then print them in one print() call.',
        hint: 'print(first, age)',
        xp: 30,
      },
    },
    {
      id: 'l1-4-data-types',
      number: 4,
      title: 'Data Types',
      minutes: 8,
      objectives: [
        'Recognize the core built-in types',
        'Use type() to inspect a value',
        'Understand None and Booleans',
      ],
      content: [
        { t: 'p', text: 'Every value in Python has a type. The core ones you will use constantly:' },
        {
          t: 'list',
          items: [
            'int — whole numbers: 42, -7',
            'float — decimal numbers: 3.14, 2.0',
            'str — text: "hello"',
            'bool — True or False',
            'NoneType — the single value None (meaning "nothing here")',
          ],
        },
        { t: 'code', code: 'print(type(42))       # <class "int">\nprint(type(3.14))     # <class "float">\nprint(type("hi"))     # <class "str">\nprint(type(True))     # <class "bool">\nprint(type(None))     # <class "NoneType">' },
        {
          t: 'p',
          text:
            'None is not 0, False, or an empty string. It is its own unique value used to mean "no value here".',
        },
        {
          t: 'note',
          title: 'Why types matter',
          text:
            'Python is dynamically typed — you do not declare a type — but values still carry a type, and operations depend on it (1 + 1 works, "1" + "1" is "11").',
        },
      ],
      syntax: [
        {
          name: 'type()',
          code: 'type(value)',
          desc: 'Returns the type of a value.',
        },
      ],
      examples: [
        { code: 'answer = True\nprint(answer, type(answer))', output: 'True <class "bool">' },
      ],
      commonMistakes: [
        {
          mistake: 'Thinking 5 and "5" are the same',
          fix: 'One is a number, one is text. 5 + 5 works; "5" + "5" produces "55".',
        },
      ],
      exercises: [
        {
          id: 'l1-4-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which of these values is a float?',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '3.0' },
            { id: 'c', text: '"3"' },
            { id: 'd', text: 'True' },
          ],
          answer: 'b',
          hint: 'Floats are decimal numbers — look for a decimal point.',
          explanation: '3.0 has a decimal point, making it a float. 3 is an int, "3" is a string.',
          xp: 15,
        },
        {
          id: 'l1-4-e2',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does print(type("hi")) print?',
          options: [
            { id: 'a', text: '<class "str">' },
            { id: 'b', text: '<class "int">' },
            { id: 'c', text: 'string' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: "hi was written inside quotes.",
          explanation: 'A value inside quotes is text, so its type is str.',
          xp: 20,
        },
        {
          id: 'l1-4-e3',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What type of value is None?',
          options: [
            { id: 'a', text: 'It is just the number 0 in disguise' },
            { id: 'b', text: 'It has its own type, NoneType' },
            { id: 'c', text: 'It is a string' },
            { id: 'd', text: 'It is False' },
          ],
          answer: 'b',
          hint: 'None belongs exclusively to the NoneType.',
          explanation: 'None is the only value of type NoneType and signals "no value here".',
          xp: 20,
        },
        {
          id: 'l1-4-e4',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Store a Boolean value named ready that means true.',
          starter: '`______`',
          expected: 'ready = True',
          hint: 'Booleans are written exactly as True or False (capitalized).',
          explanation: 'ready = True assigns the Boolean True to the variable.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt: 'Print the type of: 7, 7.0, "7", and (7 > 2).',
        hint: 'type(value) returns the type — wrap each in print().',
        xp: 30,
      },
    },
    {
      id: 'l1-5-input-and-type-conversion',
      number: 5,
      title: 'input() and Type Conversion',
      minutes: 8,
      objectives: [
        'Read text the user types with input()',
        'Convert between types with int(), float(), str()',
        'Combine input() with conversion safely',
      ],
      content: [
        {
          t: 'p',
          text: 'input() waits for the user to type something and press Enter. It always returns a string.',
        },
        { t: 'code', code: 'name = input("What is your name? ")\nprint("Hello", name)' },
        {
          t: 'p',
          text:
            'Because input() returns a string, converting is essential for math. Use int() to make an integer, float() for a decimal, and str() for text.',
        },
        {
          t: 'code',
          code: 'age = input("Age: ")          # still a string\nyears = int(age) + 1         # now a number\nprint("Next year:", years)',
        },
        {
          t: 'note',
          title: 'Conversion eagerly',
          text:
            'int("25") works, but int("hello") raises a ValueError. In later lessons you will learn try/except to handle that gracefully.',
        },
      ],
      syntax: [
        { name: 'input()', code: 'input("prompt ")', desc: 'Reads a line of text from the user. Returns a string.' },
        { name: 'int() / float()', code: 'int("25")  # 25', desc: 'Converts a compatible value to a number.' },
      ],
      examples: [
        { code: 'price = float(input("Price: "))\ntotal = price * 3\nprint(total)', output: '(user types: 2.5)\n7.5' },
      ],
      commonMistakes: [
        {
          mistake: 'Adding to input() directly: input("Age: ") + 1',
          fix: 'Convert first: int(input("Age: ")) + 1',
        },
      ],
      exercises: [
        {
          id: 'l1-5-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What type of value does input() always return?',
          options: [
            { id: 'a', text: 'An integer' },
            { id: 'b', text: 'A string' },
            { id: 'c', text: 'A list' },
            { id: 'd', text: 'Nothing' },
          ],
          answer: 'b',
          hint: 'Input arrives as raw text — you must convert it yourself.',
          explanation: 'input() returns a string, even if the user types digits.',
          xp: 15,
        },
        {
          id: 'l1-5-e2',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Convert the string "25" into an integer and store it in age.',
          starter: 'age = `______`("25")',
          expected: 'age = int("25")',
          hint: 'The conversion function for whole numbers is int().',
          explanation: 'int("25") converts the string to the number 25.',
          xp: 20,
        },
        {
          id: 'l1-5-e3',
          type: 'write_code',
          difficulty: 'medium',
          question:
            'Write one line that reads user input, converts it to a float, and stores it in a variable named price.',
          starter: 'price = `______`',
          expected: 'price = float(input())',
          hint: 'Work inside-out: input() first, then convert.',
          explanation: 'float(input()) reads a line and converts it to a decimal number.',
          xp: 30,
        },
      ],
      miniChallenge: {
        prompt: 'Ask the user for two numbers and print their sum as a number (not text).',
        hint: 'total = int(input()) + int(input())',
        xp: 30,
      },
    },
    {
      id: 'l1-6-operators',
      number: 6,
      title: 'Operators',
      minutes: 8,
      objectives: [
        'Use arithmetic operators including //, %, **',
        'Compare values with comparison operators',
        'Combine conditions with and, or, not',
      ],
      content: [
        { t: 'p', text: 'Operators let you perform calculations and ask questions about values.' },
        {
          t: 'list',
          items: [
            'Arithmetic: + - * / // % **  (+ add, - subtract, * multiply, / divide to float, // floor divide, % remainder, ** power)',
            'Comparison: == != < > <= >=  (result is always a Boolean)',
            'Logical: and or not  (combine or flip Booleans)',
          ],
        },
        { t: 'code', code: 'print(7 // 2)   # 3  floor division\nprint(7 % 2)    # 1  remainder\nprint(2 ** 3)   # 8  power\nprint(10 / 4)   # 2.5' },
        { t: 'code', code: 'age = 25\nprint(age >= 18)   # True\nprint(age == 30)   # False\nprint(age < 18 or age > 90)   # False' },
        {
          t: 'note',
          title: 'Precedence',
          text:
            'Math ordering applies: ** beats *, /, //, % which beat + and -. Use parentheses when in doubt: (2 + 3) * 4',
        },
      ],
      syntax: [
        { name: 'Floor division', code: 'a // b', desc: 'Divides and rounds down to a whole number.' },
        { name: 'Remainder', code: 'a % b', desc: 'Returns the remainder of a / b.' },
        { name: 'Comparison', code: 'a == b', desc: 'True when a equals b. Note the double equals.' },
      ],
      examples: [
        { code: 'print(5 + 2 * 3)', output: '11' },
        { code: 'print((5 + 2) * 3)\nprint(True and not False)', output: '21\nTrue' },
      ],
      commonMistakes: [
        {
          mistake: 'Writing = to compare values',
          fix: 'Use == for comparison. = only assigns.',
        },
        {
          mistake: 'Forgetting that % is remainder, not percent',
          fix: '% gives what is left over after division: 10 % 4 is 2.',
        },
      ],
      exercises: [
        {
          id: 'l1-6-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is the value of 10 % 3?',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3' },
            { id: 'c', text: '0.33' },
            { id: 'd', text: '3.333' },
          ],
          answer: 'a',
          hint: '3 goes into 10 three times (that is 9), leaving 1 left over.',
          explanation: '10 divided by 3 is 3 with remainder 1, so 10 % 3 is 1.',
          xp: 20,
        },
        {
          id: 'l1-6-e2',
          type: 'predict',
          difficulty: 'easy',
          question: 'What does the comparison 5 == 5 evaluate to?',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: 'False' },
            { id: 'c', text: 'An error' },
            { id: 'd', text: '5' },
          ],
          answer: 'a',
          hint: '== asks "are these equal?".',
          explanation: 'Since 5 equals 5, the comparison returns True.',
          xp: 15,
        },
        {
          id: 'l1-6-e3',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which operator means "not equal to"?',
          options: [
            { id: 'a', text: '=' },
            { id: 'b', text: '!=' },
            { id: 'c', text: '<>' },
            { id: 'd', text: '===' },
          ],
          answer: 'b',
          hint: 'It is the same symbol used in many other languages.',
          explanation: '!= is the "not equal" operator. == is "equal".',
          xp: 15,
        },
        {
          id: 'l1-6-e4',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is the result of True and False?',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: 'False' },
            { id: 'c', text: 'An error' },
            { id: 'd', text: 'None' },
          ],
          answer: 'b',
          hint: 'and returns True only when both sides are true.',
          explanation: 'True and False is False, because and requires both to be true.',
          xp: 20,
        },
        {
          id: 'l1-6-e5',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Store the result of "3 is less than 2" in a variable named smaller.',
          starter: '`______`',
          expected: 'smaller = 3 < 2',
          hint: 'Use the less-than operator; the stored value will be False.',
          explanation: '3 < 2 evaluates to False, and that Boolean is stored in smaller.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a single expression that is True when a number is between 10 and 20 (both excluded). Use a variable n.',
        hint: 'n > 10 and n < 20',
        xp: 30,
      },
    },
    {
      id: 'l1-7-your-first-programs',
      number: 7,
      title: 'Your First Programs',
      minutes: 10,
      objectives: [
        'Write and run a complete Python program end to end',
        'Use print(), variables, input(), math, and conditionals together',
        'Write loops, functions and lists in real programs',
      ],
      content: [
        {
          t: 'p',
          text:
            'You now know the building blocks. Time to write real programs and actually run them. Type the code in the editor, then press Run Python (or Ctrl+Enter). Output appears in the console below the editor, exactly as it would in a terminal.',
        },
        { t: 'code', code: 'print("Hello, Python!")', output: 'Hello, Python!' },
        {
          t: 'p',
          text:
            'Every exercise in this lesson is solved by writing a complete program. The local Python service runs it and your answer is checked against the expected output (not just the text). If the service is not running yet, you will see instructions under the console telling you how to start it — and the exercise can still be answered.',
        },
        {
          t: 'p',
          text:
            'Programs that ask the user something use input(). When a program calls input(), use the "Program input (input())" panel below the editor and type one line per input() call before running.',
        },
        {
          t: 'list',
          items: [
            'A program runs from the first line to the last, top to bottom',
            'Code inside if / for / while / def is indented with 4 spaces',
            'You can re-run the same code as many times as you like',
            'Errors are your friends — read them, then fix the cause',
          ],
        },
        {
          t: 'note',
          title: 'Run it like a true developer',
          text:
            'These small programs are the same shape as real scripts. A script that greets a user, averages numbers, or prints a list is literally what automation tools, backends and data pipelines do every day. You are learning the real thing.',
        },
      ],
      syntax: [
        {
          name: 'Run a program',
          code: 'print("Hello, Python!")',
          desc: 'The program’s output appears in the console.',
        },
      ],
      examples: [
        { code: 'name = input("Name: ")\nprint("Hi", name)', output: '(user types: Ada)\nHi Ada' },
        { code: 'for i in range(3):\n    print(i, "hello")', output: '0 hello\n1 hello\n2 hello' },
      ],
      commonMistakes: [
        {
          mistake: 'Mixing up the order: input() lines after they are used',
          fix: 'Assign the input first, then use the variable in later lines.',
        },
        {
          mistake: 'Forgetting to convert input() to a number before doing math',
          fix: '"3" + "4" is "34". Use int(input()) to get 7.',
        },
      ],
      exercises: [
        {
          id: 'l1-7-e1',
          type: 'write_code',
          difficulty: 'easy',
          question: 'Write a program that prints exactly: Hello, Python!',
          starter: '`______`',
          expected: 'print("Hello, Python!")',
          expectedOutput: 'Hello, Python!',
          hint: 'One line: print() with the exact text inside quotes.',
          explanation: 'print("Hello, Python!") writes the text to the console.',
          xp: 20,
        },
        {
          id: 'l1-7-e2',
          type: 'write_code',
          difficulty: 'easy',
          question: 'Create a variable with a person’s name and print it.',
          starter: '`______`',
          expected: 'name = "Ada"\nprint(name)',
          expectedOutput: 'Ada',
          hint: 'Assign a string to a variable, then print the variable.',
          explanation: 'name = "Ada" stores the value, print(name) displays it.',
          xp: 20,
        },
        {
          id: 'l1-7-e3',
          type: 'write_code',
          difficulty: 'medium',
          question: 'Ask the user for their name and print a greeting like "Hello, Ada".',
          starter: '`______`',
          expected: 'name = input("What is your name? ")\nprint("Hello,", name)',
          expectedOutput: 'Hello, Ada',
          inputs: ['Ada'],
          hint: 'Store input() in a variable, then print "Hello," and the name. Provide "Ada" in the input panel.',
          explanation: 'input() returns what the user typed; print("Hello,", name) joins them with a space.',
          xp: 30,
        },
        {
          id: 'l1-7-e4',
          type: 'write_code',
          difficulty: 'medium',
          question: 'Ask the user for two numbers and print their sum.',
          starter: '`______`',
          expected: 'num1 = int(input())\nnum2 = int(input())\nprint(num1 + num2)',
          expectedOutput: '7',
          inputs: ['3', '4'],
          hint: 'Read two numbers, convert each with int(), then print the sum. Input "3" and "4".',
          explanation: 'int(input()) reads text and turns it into a number so + adds them.',
          xp: 30,
        },
        {
          id: 'l1-7-e5',
          type: 'write_code',
          difficulty: 'medium',
          question: 'Read a number and print "positive", "negative", or "zero" depending on it.',
          starter: '`______`',
          expected:
            'n = int(input())\nif n > 0:\n    print("positive")\nelif n < 0:\n    print("negative")\nelse:\n    print("zero")',
          expectedOutput: 'negative',
          inputs: ['-5'],
          hint: 'if / elif / else with three comparisons. Input "-5" so it prints "negative".',
          explanation: 'The chain picks exactly one branch: n > 0, then n < 0, then the else.',
          xp: 35,
        },
        {
          id: 'l1-7-e6',
          type: 'write_code',
          difficulty: 'medium',
          question: 'Use a for loop to print the numbers 1 through 10, one per line.',
          starter: '`______`',
          expected: 'for i in range(1, 11):\n    print(i)',
          expectedOutput: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
          hint: 'range(1, 11) produces 1..10 — the stop value is excluded.',
          explanation: 'range(1, 11) yields 1 up to 10, and the indented print outputs each.',
          xp: 35,
        },
        {
          id: 'l1-7-e7',
          type: 'write_code',
          difficulty: 'hard',
          question: 'Create a function that adds two numbers, then call it and print the result.',
          starter: '`______`',
          expected: 'def add(a, b):\n    return a + b\n\nprint(add(3, 4))',
          expectedOutput: '7',
          hint: 'def add(a, b): indented return a + b, then print(add(3, 4)).',
          explanation: 'The function computes the sum, and calling add(3, 4) returns 7 to print.',
          xp: 40,
        },
        {
          id: 'l1-7-e8',
          type: 'write_code',
          difficulty: 'hard',
          question: 'Create a list of three fruits and print each item using a loop.',
          starter: '`______`',
          expected: 'fruits = ["apple", "banana", "cherry"]\nfor fruit in fruits:\n    print(fruit)',
          expectedOutput: 'apple\nbanana\ncherry',
          hint: 'for fruit in fruits: loops over every element; print(fruit) outputs each.',
          explanation: 'A for loop walks a list item by item, so each fruit is printed.',
          xp: 40,
        },
      ],
      miniChallenge: {
        prompt:
          'Extend exercise 4: ask for three numbers and print their total. Run it with 2, 4 and 6 to check you get 12.',
        hint: 'total = int(input()) + int(input()) + int(input())',
        xp: 30,
      },
    },
  ],
}

export default level