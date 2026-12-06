// Level 3 — Data Structures

const level = {
  number: 3,
  title: 'Data Structures',
  subtitle: 'Lists, tuples, sets, dictionaries and more',
  description:
    'Organize collections of data with Python built-in structures, and reach into them with indexing, slicing and comprehensions.',
  lessons: [
    {
      id: 'l3-1-lists-and-tuples',
      number: 1,
      title: 'Lists and Tuples',
      minutes: 8,
      objectives: [
        'Create and modify lists',
        'Know the difference between lists and tuples',
        'Use common list methods',
      ],
      content: [
        {
          t: 'p',
          text:
            'A list is an ordered, changeable collection written in square brackets. You can add, remove or replace items after creating it.',
        },
        { t: 'code', code: 'nums = [1, 2, 3]\nnums.append(4)      # add to the end\nnums[0] = 10       # change the first item\nprint(nums)        # [10, 2, 3, 4]' },
        {
          t: 'p',
          text:
            'A tuple is ordered but immutable — it cannot change after creation. Write it with parentheses: colors = ("red", "green"). Use tuples for data that should never change, like coordinates or settings.',
        },
        {
          t: 'list',
          items: [
            'append(x) — add to the end',
            'pop() — remove the last item',
            'remove(x) — remove the first matching item',
            'len(lst) — number of items',
            'min/max/sum — quick math helpers',
          ],
        },
        {
          t: 'note',
          title: 'Squares vs parentheses',
          text:
            '[1, 2] is a list. (1, 2) is a tuple. (1) is just the number 1 — you need a comma for a single-item tuple: (1,)',
        },
      ],
      syntax: [
        { name: 'List', code: '[item1, item2]', desc: 'Ordered, mutable collection.' },
        { name: 'Tuple', code: '(item1, item2)', desc: 'Ordered, immutable collection.' },
      ],
      examples: [
        { code: 'fruits = ["apple"]\nfruits.append("pear")\nprint(len(fruits), fruits[1])', output: '2 pear' },
      ],
      commonMistakes: [
        {
          mistake: 'Trying to change a tuple item: colors[0] = "x"',
          fix: 'Tuples are immutable. Use a list if you need to modify items.',
        },
      ],
      exercises: [
        {
          id: 'l3-1-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which of these is a tuple?',
          options: [
            { id: 'a', text: '[1, 2]' },
            { id: 'b', text: '(1, 2)' },
            { id: 'c', text: '{1, 2}' },
            { id: 'd', text: '"1, 2"' },
          ],
          answer: 'b',
          hint: 'Tuples use parentheses.',
          explanation: '(1, 2) uses parentheses and denotes a tuple.',
          xp: 15,
        },
        {
          id: 'l3-1-e2',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is the value of [1, 2, 3][0]?',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3' },
            { id: 'c', text: '0' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'Python indexes start at 0.',
          explanation: 'Index 0 is the first element: 1.',
          xp: 15,
        },
        {
          id: 'l3-1-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Add the number 3 to the end of the nums list.',
          starter: 'nums = [1, 2]\nnums.`______`(3)\nprint(nums)',
          expected: 'nums.append(3)',
          expectedOutput: '[1, 2, 3]',
          hint: 'The list method for adding at the end.',
          explanation: 'append(3) adds 3 as the last element.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Create a list of three hobbies, add one more with append(), and print how many you have with len().',
        hint: 'print(len(hobbies))',
        xp: 30,
      },
    },
    {
      id: 'l3-2-sets-and-dictionaries',
      number: 2,
      title: 'Sets and Dictionaries',
      minutes: 9,
      objectives: [
        'Understand sets: unique, unordered items',
        'Build and access dictionaries',
        'Use dictionary methods like get and keys',
      ],
      content: [
        {
          t: 'p',
          text:
            'A set is an unordered collection of unique items. Duplicates collapse automatically, which makes sets great for de-duplication and membership tests.',
        },
        { t: 'code', code: 'tags = {"python", "python", "beginner"}\nprint(tags)          # {"beginner", "python"}\nprint("python" in tags)   # True' },
        {
          t: 'p',
          text:
            'A dictionary stores key–value pairs, written with curly braces. Keys are like labels; they must be unique (and immutable). Italian food pairs would look like {"pasta": 8.5, "pizza": 9.0}.',
        },
        { t: 'code', code: 'person = {"name": "Mina", "age": 34}\nprint(person["name"])        # Mina\nprint(person.get("city", "unknown"))   # unknown\nfor key, value in person.items():\n    print(key, "=", value)' },
        {
          t: 'note',
          title: 'get() vs []',
          text:
            'person["missing"] raises a KeyError; person.get("missing", 0) returns the fallback 0. Use get() when the key may not exist.',
        },
      ],
      syntax: [
        { name: 'Set', code: '{"a", "b"}', desc: 'Unordered collection of unique items.' },
        { name: 'Dict', code: '{"key": value}', desc: 'Collection of key–value pairs.' },
        { name: 'Membership', code: 'item in collection', desc: 'True when the item is present.' },
      ],
      examples: [
        { code: 's = {1, 1, 2}\nprint(len(s))', output: '2' },
        { code: 'd = {"x": 1}\nd["y"] = 2\nprint(d)', output: "{'x': 1, 'y': 2}" },
      ],
      commonMistakes: [
        {
          mistake: 'Confusing {} between set and dict',
          fix: '{} alone is a dict. A non-empty set has no colons: {1, 2}.',
        },
      ],
      exercises: [
        {
          id: 'l3-2-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does len({1, 2, 2, 3}) return?',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '4' },
            { id: 'c', text: '2' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'Sets keep only unique items.',
          explanation: 'The set becomes {1, 2, 3}, so its length is 3.',
          xp: 20,
        },
        {
          id: 'l3-2-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which of these creates a dictionary?',
          options: [
            { id: 'a', text: '["a": 1]' },
            { id: 'b', text: '{"a": 1}' },
            { id: 'c', text: '("a", 1)' },
            { id: 'd', text: '"a" = 1' },
          ],
          answer: 'b',
          hint: 'Look for curly braces with key: value pairs.',
          explanation: '{"a": 1} is a dict with string key "a" mapped to 1.',
          xp: 15,
        },
        {
          id: 'l3-2-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Print the value stored under the key "name".',
          starter: 'person = {"name": "Mina"}\nprint(person[`______`])',
          expected: '"name"',
          hint: 'Inside the brackets goes the key, as a string.',
          explanation: 'person["name"] retrieves the value "Mina".',
          xp: 20,
        },
        {
          id: 'l3-2-e4',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does {}.get("x", 0) return?',
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: 'None' },
            { id: 'c', text: 'A KeyError' },
            { id: 'd', text: '{}' },
          ],
          answer: 'a',
          hint: 'get() has a second argument for a default value.',
          explanation: 'The key "x" is missing, so get("x", 0) returns the default 0.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Create a dict mapping three countries to their capitals, then print the capital of one using get().',
        hint: 'capitals = {"France": "Paris", ...}',
        xp: 30,
      },
    },
    {
      id: 'l3-3-indexing-and-slicing',
      number: 3,
      title: 'Indexing and Slicing',
      minutes: 8,
      objectives: [
        'Access items with positive and negative indexes',
        'Extract parts of sequences with slices',
        'Use slice steps',
      ],
      content: [
        {
          t: 'p',
          text:
            'Indexing reaches a single item. Strings, lists and tuples are all sequences and share the same rules. Indexes start at 0; negative indexes count from the end (-1 is the last item).',
        },
        { t: 'code', code: 'text = "python"\nprint(text[0])    # p\nprint(text[-1])   # n\nprint(text[2])    # t' },
        {
          t: 'p',
          text:
            'Slicing grabs a range using [start:stop:step]. The stop is exclusive. Omitting start begins at 0; omitting stop goes to the end.',
        },
        { t: 'code', code: 'values = [10, 20, 30, 40, 50]\nprint(values[1:3])    # [20, 30]\nprint(values[:2])     # [10, 20]\nprint(values[::2])    # [10, 30, 50]\nprint(values[::-1])   # [50, 40, 30, 20, 10]' },
        {
          t: 'note',
          title: 'Out of range',
          text:
            'Reading an index that does not exist (like text[99]) raises an IndexError for lists, but slices simply return what exists.',
        },
      ],
      syntax: [
        { name: 'Index', code: 'seq[i]', desc: 'Item at position i (0-based; negative from the end).' },
        { name: 'Slice', code: 'seq[start:stop:step]', desc: 'Subsequence from start up to stop, stepping by step.' },
      ],
      examples: [
        { code: 'word = "banana"\nprint(word[1:4])', output: 'ana' },
      ],
      commonMistakes: [
        {
          mistake: 'Using the last index instead of -1 for the final item',
          fix: 'seq[-1] always means the last item, whatever the length.',
        },
      ],
      exercises: [
        {
          id: 'l3-3-e1',
          type: 'predict',
          difficulty: 'easy',
          question: 'What is "python"[1:3]?',
          options: [
            { id: 'a', text: 'yt' },
            { id: 'b', text: 'y t' },
            { id: 'c', text: 'yth' },
            { id: 'd', text: 'python' },
          ],
          answer: 'a',
          hint: 'Stop index 3 is exclusive.',
          explanation: 'Index 1 to 2 inclusive gives "yt"; index 3 is excluded.',
          xp: 20,
        },
        {
          id: 'l3-3-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What does text[-1] give you?',
          options: [
            { id: 'a', text: 'The first character' },
            { id: 'b', text: 'The last character' },
            { id: 'c', text: 'An error' },
            { id: 'd', text: 'An empty string' },
          ],
          answer: 'b',
          hint: 'Negative indexes count from the end.',
          explanation: '-1 is always the last item of a sequence.',
          xp: 15,
        },
        {
          id: 'l3-3-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is [10, 20, 30, 40][::2]?',
          options: [
            { id: 'a', text: '[10, 30]' },
            { id: 'b', text: '[20, 40]' },
            { id: 'c', text: '[10, 20, 30, 40]' },
            { id: 'd', text: '[30, 10]' },
          ],
          answer: 'a',
          hint: 'The step is 2 — take every second item.',
          explanation: 'A step of 2 grabs positions 0 and 2, giving [10, 30].',
          xp: 20,
        },
        {
          id: 'l3-3-e4',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Slice the string "abcdef" from index 2 to the end.',
          starter: 'part = "abcdef"[2:`______`]',
          expected: '2]',
          hint: 'Leaving the stop empty goes to the end.',
          explanation: '"abcdef"[2:] returns "cdef" — everything from index 2 onward.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Print the last three characters of any word of your choice, using a negative slice like word[-3:].',
        hint: 'word[-3:] keeps the last 3 characters.',
        xp: 30,
      },
    },
    {
      id: 'l3-4-comprehensions',
      number: 4,
      title: 'Comprehensions',
      minutes: 9,
      objectives: [
        'Build lists with list comprehensions',
        'Filter items with an if clause',
        'Create dictionaries with dict comprehensions',
      ],
      content: [
        {
          t: 'p',
          text:
            'A comprehension builds a new collection in one readable expression instead of a multi-line loop. The pattern is: build an item and loop over a source, optionally keeping only some items with if.',
        },
        { t: 'code', code: 'squares = [x * x for x in range(1, 6)]\nprint(squares)   # [1, 4, 9, 16, 25]' },
        { t: 'code', code: 'evens = [x for x in range(10) if x % 2 == 0]\nprint(evens)     # [0, 2, 4, 6, 8]' },
        {
          t: 'p',
          text:
            'Dict comprehensions follow the same pattern but produce key: value pairs. The classic example is mapping numbers to little squares: age = {name: 0 for name in ["a", "b"]}.',
        },
        { t: 'code', code: 'squares = {x: x * x for x in range(1, 4)}\nprint(squares)   # {1: 1, 2: 4, 3: 9}' },
        {
          t: 'note',
          title: 'Keep it readable',
          text:
            'If a comprehension gets longer than one line, a plain for loop with a few lines can be clearer. Clarity beats cleverness.',
        },
      ],
      syntax: [
        { name: 'List compreh.', code: '[expr for item in seq if cond]', desc: 'New list from a loop, optionally filtered.' },
        { name: 'Dict compreh.', code: '{key: value for item in seq if cond}', desc: 'New dict from a loop, optionally filtered.' },
      ],
      examples: [
        { code: 'n = [1, 2, 3, 4]\nprint([x * 2 for x in n])', output: '[2, 4, 6, 8]' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting that a comprehension returns a new collection and leaves the source untouched',
          fix: 'Assign the result: new = [x for x in old]',
        },
      ],
      exercises: [
        {
          id: 'l3-4-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is the result of [x * 2 for x in range(3)]?',
          options: [
            { id: 'a', text: '[0, 2, 4]' },
            { id: 'b', text: '[2, 4, 6]' },
            { id: 'c', text: '[0, 1, 2]' },
            { id: 'd', text: '6' },
          ],
          answer: 'a',
          hint: 'range(3) is 0, 1, 2, and each item is doubled.',
          explanation: 'Doubling 0, 1, 2 gives [0, 2, 4].',
          xp: 25,
        },
        {
          id: 'l3-4-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What does [x for x in range(10) if x % 2 == 0] produce?',
          options: [
            { id: 'a', text: 'The even numbers from 0 to 8' },
            { id: 'b', text: 'The odd numbers from 0 to 10' },
            { id: 'c', text: 'All numbers 0 to 9' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'The if keeps only numbers passing the even test.',
          explanation: 'The filter keeps items where x % 2 == 0, the even numbers 0, 2, ..., 8.',
          xp: 25,
        },
        {
          id: 'l3-4-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does {x: x * x for x in range(1, 4)} evaluate to?',
          options: [
            { id: 'a', text: '{1: 1, 2: 4, 3: 9}' },
            { id: 'b', text: '{1: 1, 2: 8, 3: 27}' },
            { id: 'c', text: '[1, 4, 9]' },
            { id: 'd', text: '{1, 4, 9}' },
          ],
          answer: 'a',
          hint: 'Each key is mapped to its square.',
          explanation: 'The dict holds x mapped to x*x: {1:1, 2:4, 3:9}.',
          xp: 25,
        },
        {
          id: 'l3-4-e4',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Write a comprehension that holds the squares of the items in the list [1, 2, 3].',
          starter: 'squares = [`______`]',
          expected: 'x * x for x in [1, 2, 3]',
          hint: 'expr for item in source, where expr squares the item.',
          explanation: 'x * x for x in [1, 2, 3] computes squares of each item.',
          xp: 30,
        },
      ],
      miniChallenge: {
        prompt:
          'Use a list comprehension to build a list of the uppercase versions of the words in ["a", "bb", "ccc"] and print it.',
        hint: 'word.upper() for word in ...',
        xp: 30,
      },
    },
  ],
}

export default level