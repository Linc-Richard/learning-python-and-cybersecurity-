// Level 2 — Control Flow

const level = {
  number: 2,
  title: 'Control Flow',
  subtitle: 'Make your programs decide and repeat',
  description:
    'Teach your programs to branch with conditions and repeat work with loops.',
  lessons: [
    {
      id: 'l2-1-if-elif-else',
      number: 1,
      title: 'if, elif, else',
      minutes: 7,
      objectives: [
        'Write if statements',
        'Add elif and else branches',
        'Understand that indentation defines blocks',
      ],
      content: [
        {
          t: 'p',
          text:
            'The if statement runs a block of code only when a condition is True. A condition is any expression that produces a Boolean.',
        },
        { t: 'code', code: 'score = 85\nif score >= 60:\n    print("passed!")' },
        {
          t: 'p',
          text:
            'Add elif ("else if") to test another condition, and else to catch anything remaining. Only one branch runs — Python evaluates from top to bottom.',
        },
        {
          t: 'code',
          code: 'score = 85\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)',
          output: 'B',
        },
        {
          t: 'note',
          title: 'Never skip the colon',
          text:
            'Every if, elif, else line ends with a colon (:) and the body is indented. Consistent indentation is what groups the block.',
        },
      ],
      syntax: [
        { name: 'if', code: 'if condition:\n    statement', desc: 'Runs the indented block when condition is True.' },
        { name: 'elif', code: 'elif condition:', desc: 'Tries another condition after an if.' },
        { name: 'else', code: 'else:', desc: 'Runs when none of the above conditions matched.' },
      ],
      examples: [
        {
          code: 'x = 5\nif x > 3:\n    print("big")\nelse:\n    print("small")',
          output: 'big',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting the colon or mixing tabs and spaces',
          fix: 'End each header with : and use the same indentation for the whole block.',
        },
        {
          mistake: 'Using = instead of == inside conditions',
          fix: 'Use == to compare: if x == 5:',
        },
      ],
      exercises: [
        {
          id: 'l2-1-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is printed by this code?',
          starter: 'x = 5\nif x > 3:\n    print("big")',
          options: [
            { id: 'a', text: 'big' },
            { id: 'b', text: 'small' },
            { id: 'c', text: 'nothing' },
            { id: 'd', text: 'big\nsmall' },
          ],
          answer: 'a',
          hint: '5 > 3 is True, so the if block runs.',
          explanation: 'The condition is True, so only the if block prints "big".',
          xp: 20,
        },
        {
          id: 'l2-1-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Add the keyword that catches every remaining case.',
          starter: 'score = 50\nif score >= 60:\n    print("pass")\n`______`:\n    print("fail")',
          expected: 'else',
          hint: 'It is the branch that needs no condition.',
          explanation: 'else runs when no earlier condition matched, here when score < 60.',
          xp: 20,
        },
        {
          id: 'l2-1-e3',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What defines which statements belong to an if block?',
          options: [
            { id: 'a', text: 'Parentheses around them' },
            { id: 'b', text: 'Indentation' },
            { id: 'c', text: 'Square brackets' },
            { id: 'd', text: 'Semicolons' },
          ],
          answer: 'b',
          hint: 'Python is famous for this — no braces needed.',
          explanation: 'In Python, consistent indentation groups statements into blocks.',
          xp: 15,
        },
      ],
      miniChallenge: {
        prompt:
          'Write a program that prints "adult" when age is 18 or more, and "minor" otherwise.',
        hint: 'if age >= 18: ... else: ...',
        xp: 30,
      },
    },
    {
      id: 'l2-2-for-loops',
      number: 2,
      title: 'for Loops and range()',
      minutes: 8,
      objectives: [
        'Loop over sequences with for',
        'Generate number sequences with range()',
        'Combine loops with variables',
      ],
      content: [
        {
          t: 'p',
          text:
            'A for loop repeats a block once for every item in a sequence: a list, a string, or numbers from range().',
        },
        {
          t: 'code',
          code: 'for fruit in ["apple", "pear"]:\n    print(fruit)',
          output: 'apple\npear',
        },
        {
          t: 'p',
          text:
            'range() produces a sequence of numbers. range(3) is 0, 1, 2. You can give a start and stop: range(2, 5) is 2, 3, 4. The stop value is never included. Optionally add a step: range(0, 10, 2).',
        },
        { t: 'code', code: 'for i in range(3):\n    print("number", i)', output: 'number 0\nnumber 1\nnumber 2' },
        {
          t: 'note',
          title: 'range is lazy',
          text:
            'range() does not build the whole list in memory — it produces numbers one at a time as the loop needs them. That is why list(range(5)) exists when you want an actual list.',
        },
      ],
      syntax: [
        { name: 'for', code: 'for item in sequence:', desc: 'Runs the body once per item.' },
        { name: 'range', code: 'range(start, stop, step)', desc: 'Numbers from start up to (not including) stop.' },
      ],
      examples: [
        { code: 'total = 0\nfor n in range(1, 6):\n    total += n\nprint(total)', output: '15' },
      ],
      commonMistakes: [
        {
          mistake: 'Expecting range(1, 4) to include 4',
          fix: 'The stop value is exclusive: range(1, 4) gives 1, 2, 3.',
        },
      ],
      exercises: [
        {
          id: 'l2-2-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What does this print?',
          starter: 'for i in range(3):\n    print(i)',
          options: [
            { id: 'a', text: '0 1 2' },
            { id: 'b', text: '1 2 3' },
            { id: 'c', text: '0 1 2 3' },
            { id: 'd', text: '3' },
          ],
          answer: 'a',
          hint: 'range(3) starts at 0 and stops before 3.',
          explanation: 'range(3) yields 0, 1, 2, each printed on its own line.',
          xp: 20,
        },
        {
          id: 'l2-2-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Print each item in the fruits list.',
          starter: 'fruits = ["apple", "pear"]\nfor f in fruits:\n`______`',
          expected: 'print(f)',
          hint: 'Inside the loop, print the current loop variable.',
          explanation: 'print(f) displays each fruit, one per iteration.',
          xp: 20,
        },
        {
          id: 'l2-2-e3',
          type: 'write_code',
          difficulty: 'medium',
          question: 'Write a for loop using range(1, 4) that prints each number.',
          starter: '`______`',
          expected: 'for i in range(1, 4):\n    print(i)',
          expectedOutput: '1\n2\n3',
          hint: 'Two lines: the header with a colon, then an indented print.',
          explanation: 'The loop header runs the indented body for 1, 2, and 3.',
          xp: 30,
        },
        {
          id: 'l2-2-e4',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is printed by print(list(range(2, 5)))?',
          options: [
            { id: 'a', text: '[2, 3, 4]' },
            { id: 'b', text: '[2, 3, 4, 5]' },
            { id: 'c', text: '(2, 3, 4)' },
            { id: 'd', text: '{2, 3, 4}' },
          ],
          answer: 'a',
          hint: 'Stop value 5 is excluded, and list() turns the range into a list.',
          explanation: 'range(2, 5) is 2, 3, 4 — the 5 is excluded — converted to a list.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt: 'Use a for loop and range(1, 101) to sum the numbers from 1 to 100. Print the total.',
        hint: 'total = 0, then total += n inside the loop.',
        xp: 30,
      },
    },
    {
      id: 'l2-3-while-loops',
      number: 3,
      title: 'while Loops',
      minutes: 7,
      objectives: [
        'Repeat code while a condition is true',
        'Update a counter to avoid infinite loops',
        'Choose between for and while',
      ],
      content: [
        {
          t: 'p',
          text:
            'A while loop repeats as long as its condition stays True. It is ideal when you do not know in advance how many times you need to repeat.',
        },
        { t: 'code', code: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("lift off!")', output: '3\n2\n1\nlift off!' },
        {
          t: 'p',
          text:
            'You must make the condition change inside the loop — otherwise it runs forever (an infinite loop). n -= 1 is shorthand for n = n - 1.',
        },
        {
          t: 'note',
          title: 'for vs while',
          text:
            'Use for when iterating over a known sequence. Use while when repeating until a condition changes, like keep asking until the user gives valid input.',
        },
      ],
      syntax: [
        { name: 'while', code: 'while condition:', desc: 'Runs the body until condition becomes False.' },
      ],
      examples: [
        { code: 'total = 0\nprice = 4\nwhile total < 10:\n    total += price\nprint(total)', output: '12' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting to update the counter → infinite loop',
          fix: 'Ensure the condition can eventually become False inside the body.',
        },
      ],
      exercises: [
        {
          id: 'l2-3-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is the final value printed?',
          starter: 'n = 3\nwhile n > 0:\n    n -= 1\nprint(n)',
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '1' },
            { id: 'c', text: '3' },
            { id: 'd', text: 'Infinite loop' },
          ],
          answer: 'a',
          hint: 'The loop ends when n stops being greater than 0.',
          explanation: 'The loop subtracts until n is 0, then prints 0.',
          xp: 25,
        },
        {
          id: 'l2-3-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which loop repeats while a condition stays true?',
          options: [
            { id: 'a', text: 'for' },
            { id: 'b', text: 'while' },
            { id: 'c', text: 'repeat' },
            { id: 'd', text: 'loop' },
          ],
          answer: 'b',
          hint: 'The name of the loop is also a keyword in Python.',
          explanation: 'while repeats as long as its condition is True.',
          xp: 15,
        },
        {
          id: 'l2-3-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Fill in the missing condition so the loop counts down from 5 to 1.',
          starter: 'n = 5\nwhile `______`:\n    print("counting", n)\n    n -= 1',
          expected: 'n > 0',
          hint: 'Stop as soon as n is no longer positive.',
          explanation: 'while n > 0 runs until n reaches 0.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Use a while loop that keeps dividing a number by 2 until it becomes less than 1, printing each value.',
        hint: 'while num >= 1: num = num / 2',
        xp: 30,
      },
    },
    {
      id: 'l2-4-break-continue-pass',
      number: 4,
      title: 'break, continue, pass',
      minutes: 7,
      objectives: [
        'Exit a loop early with break',
        'Skip one iteration with continue',
        'Use pass as a placeholder',
      ],
      content: [
        {
          t: 'p',
          text: 'Three small keywords give you fine control inside loops and blocks.',
        },
        {
          t: 'list',
          items: [
            'break — jump out of the loop entirely',
            'continue — skip the rest of this iteration and move to the next',
            'pass — do nothing; a placeholder for code you will write later',
          ],
        },
        { t: 'code', code: 'for i in range(5):\n    if i == 2:\n        break\n    print(i)', output: '0\n1' },
        { t: 'code', code: 'for i in range(5):\n    if i == 2:\n        continue\n    print(i)', output: '0\n1\n3\n4' },
        {
          t: 'note',
          title: 'Why pass exists',
          text:
            'Python needs at least one statement in a block. pass fills the gap so you can sketch the structure and implement it later.',
        },
      ],
      syntax: [
        { name: 'break', code: 'break', desc: 'Immediately exits the current loop.' },
        { name: 'continue', code: 'continue', desc: 'Skips to the next iteration.' },
        { name: 'pass', code: 'pass', desc: 'A no-op placeholder statement.' },
      ],
      examples: [
        { code: 'for ch in "hello":\n    if ch == "l":\n        continue\n    print(ch)', output: 'h\ne\no' },
      ],
      commonMistakes: [
        {
          mistake: 'Using continue outside a loop, or expecting break to skip one item',
          fix: 'break stops the whole loop; continue skips only the current iteration.',
        },
      ],
      exercises: [
        {
          id: 'l2-4-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is printed here?',
          starter: 'for i in range(5):\n    if i == 2:\n        break\n    print(i)',
          options: [
            { id: 'a', text: '0 1' },
            { id: 'b', text: '0 1 2' },
            { id: 'c', text: '0 1 3 4' },
            { id: 'd', text: '0 1 2 3 4' },
          ],
          answer: 'a',
          hint: 'When i becomes 2, break exits the loop before printing.',
          explanation: 'At i == 2 the loop breaks, so only 0 and 1 are printed.',
          xp: 25,
        },
        {
          id: 'l2-4-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What does continue do inside a loop?',
          options: [
            { id: 'a', text: 'Exits the loop immediately' },
            { id: 'b', text: 'Skips the rest of the current iteration and continues from the top' },
            { id: 'c', text: 'Runs the loop body again immediately' },
            { id: 'd', text: 'Raises an error' },
          ],
          answer: 'b',
          hint: 'It continues with the loop — but not with the rest of this pass.',
          explanation: 'continue abandons the current iteration and starts the next one.',
          xp: 20,
        },
        {
          id: 'l2-4-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is printed by this code?',
          starter: 'for i in range(3):\n    if i == 1:\n        continue\n    print(i)',
          options: [
            { id: 'a', text: '0 2' },
            { id: 'b', text: '0 1 2' },
            { id: 'c', text: '1' },
            { id: 'd', text: '0 1' },
          ],
          answer: 'a',
          hint: 'The iteration where i is 1 is skipped entirely.',
          explanation: 'When i is 1, continue skips the print, giving outputs 0 and 2.',
          xp: 25,
        },
        {
          id: 'l2-4-e4',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Use pass as a placeholder body for the todo_test function.',
          starter: 'def todo_test():\n`______`',
          expected: 'pass',
          hint: 'A block needs a statement — pass is the "do nothing" statement.',
          explanation: 'pass lets the function exist without doing anything yet.',
          xp: 15,
        },
      ],
      miniChallenge: {
        prompt:
          'Loop over the numbers 1 to 20 and print only the even ones, using continue.',
        hint: 'if n % 2 != 0: continue  — then print(n)',
        xp: 30,
      },
    },
  ],
}

export default level