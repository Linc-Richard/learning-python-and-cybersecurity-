// ============================================================================
// Stage 3 — Data Structures (modules 7-10)
// ============================================================================

export const stage = {
  number: 3,
  id: 's3',
  slug: 'data-structures',
  title: 'Data Structures',
  icon: '🗂️',
  description:
    'Store collections of data: lists, tuples, sets and dictionaries, plus indexing, slicing and iteration.',
}

export const lessons = [
  {
    id: 'm7-l3-list-methods',
    title: 'List methods',
    minutes: 9,
    difficulty: 'easy',
    objectives: [
      'Add items with append() and insert()',
      'Remove items with remove() and pop()',
      'Reorder lists with sort() and reverse()',
      'Know len() for the number of items',
    ],
    content: [
      {
        t: 'p',
        text: 'Lists are mutable, so they come with methods that change them in place. Unlike string methods, most list methods return None — they modify the list.',
      },
      {
        t: 'code',
        code: 'fruits = ["apple"]\nfruits.append("banana")\nfruits.insert(0, "kiwi")\nprint(fruits)',
        output: '["kiwi", "apple", "banana"]',
      },
      {
        t: 'code',
        code: 'nums = [3, 1, 2]\nnums.sort()\nprint(nums)\nnums.reverse()\nprint(nums)',
        output: '[1, 2, 3]\n[3, 2, 1]',
      },
      {
        t: 'note',
        title: 'append vs extend',
        text: 'append adds one element (even a whole list as a single element). extend adds each element of another list one by one.',
      },
    ],
    syntax: [
      { name: 'append', code: 'items.append(x)', desc: 'Add x at the end' },
      { name: 'insert', code: 'items.insert(i, x)', desc: 'Insert x at index i' },
      { name: 'remove', code: 'items.remove(x)', desc: 'Remove the first x (raises if absent)' },
      { name: 'pop', code: 'items.pop() / items.pop(i)', desc: 'Remove and return last / index i' },
      { name: 'sort', code: 'items.sort()', desc: 'Sort in place' },
    ],
    examples: [
      { code: 'a = [1, 2]\na.append(3)\na.remove(2)\nprint(a)', output: '[1, 3]' },
    ],
    commonMistakes: [
      { mistake: 'Writing items.sort() and printing that — it returns None.', fix: 'Call sort() first, then print the list.' },
      { mistake: 'remove() on a value that is not there.', fix: 'Check x in items first, or catch the ValueError.' },
    ],
    tips: ['pop() doubles as "take the last item", often used to drain a list: while items: item = items.pop().'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'nums = [3, 1, 2]\nnums.sort()\nprint(nums)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '[1, 2, 3]' },
          { id: 'b', text: 'None' },
          { id: 'c', text: '3 1 2' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which call removes and returns the last element?',
        options: [
          { id: 'a', text: 'items.pop()' },
          { id: 'b', text: 'items.remove(-1)' },
          { id: 'c', text: 'items.delete()' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Start with items = ["a"]. Append "b", then insert "x" at index 0, then print the list.',
        expected: 'items = ["a"]\nitems.append("b")\nitems.insert(0, "x")\nprint(items)',
        expectedOutput: '["x", "a", "b"]',
        hint: 'insert(0, value) puts the value at the front.',
      },
    ],
  },
  {
    id: 'm7-l4-looping-through-lists',
    title: 'Looping through lists',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Iterate directly over list items',
      'Loop with index using range(len(list))',
      'Transform values while looping',
    ],
    content: [
      {
        t: 'p',
        text: 'The cleanest way to visit every item is a for loop directly over the list. Use indexes only when you truly need the position.',
      },
      {
        t: 'code',
        code: 'names = ["Ada", "Grace"]\nfor n in names:\n    print("Hi", n)',
        output: 'Hi Ada\nHi Grace',
      },
      {
        t: 'code',
        code: 'i = 0\nfor item in names:\n    print(i, item)\n    i += 1',
        output: '0 Ada\n1 Grace',
      },
    ],
    examples: [
      { code: 'squares = []\nfor n in [1, 2, 3]:\n    squares.append(n * n)\nprint(squares)', output: '[1, 4, 9]' },
    ],
    commonMistakes: [
      { mistake: 'Mutating a list while looping over it (deleting items mid-loop).', fix: 'Loop over a copy: for item in items[:]: or build a new list.' },
    ],
    tips: ['When you need index + value, enumerate(names) is the idiomatic tool (see Stage 9).'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'for c in ["x", "y"]:\n    print(c.upper())',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'X\nY' },
          { id: 'b', text: 'x\ny' },
          { id: 'c', text: "['X', 'Y']" },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Print each number in [2, 4, 6] multiplied by 3 (one per line).',
        expected: 'for n in [2, 4, 6]:\n    print(n * 3)',
        expectedOutput: '6\n12\n18',
        hint: 'Loop over the list and print n * 3.',
      },
    ],
  },
  {
    id: 'm8-l1-what-is-a-tuple',
    title: 'What is a tuple?',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Create tuples with parentheses',
      'Access elements by index',
      'Explain why immutability is useful',
    ],
    content: [
      {
        t: 'p',
        text: 'A tuple is an ordered, immutable sequence — like a list that cannot be changed after creation. Use it for data that should never be modified, like coordinates or days of the week.',
      },
      {
        t: 'code',
        code: 'point = (3, 4)\nprint(point[0], point[1])',
        output: '3 4',
      },
      {
        t: 'note',
        title: 'Cannot append or assign',
        text: 'point.append(5) and point[0] = 9 both crash with an AttributeError / TypeError. That protection is the point.',
      },
    ],
    syntax: [
      { name: 'create', code: 't = (1, 2, 3)', desc: 'Tuple of three values' },
      { name: 'single', code: 'one = (5,)', desc: 'Trailing comma required for a one-item tuple' },
    ],
    examples: [
      { code: 'rgb = (255, 0, 0)\nprint(rgb)', output: '(255, 0, 0)' },
    ],
    commonMistakes: [
      { mistake: 'Writing (5) — that is just the number 5, not a tuple.', fix: 'Use (5,) with a trailing comma.' },
      { mistake: 'Forgetting tuples are not editable and calling methods like append.', fix: 'If you need edits, use a list.' },
    ],
    tips: ['Tuples beat lists for function return values: return x, y is automatically a tuple.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'What makes a tuple different from a list?',
        options: [
          { id: 'a', text: 'Tuples are immutable and cannot change after creation' },
          { id: 'b', text: 'Tuples cannot hold numbers' },
          { id: 'c', text: 'Tuples are stored on the network' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 't = (1, 2, 3)\nprint(t[1])',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '2' },
          { id: 'b', text: '1' },
          { id: 'c', text: '3' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'easy',
        xp: 10,
        question: 'Create a one-item tuple containing the number 9.',
        starter: 't = `______`',
        expected: 't = (9,)',
        hint: 'Trailing comma!',
      },
    ],
  },
  {
    id: 'm8-l2-unpacking-and-immutability',
    title: 'Tuple unpacking and immutability',
    minutes: 7,
    difficulty: 'easy',
    objectives: [
      'Unpack a tuple into separate variables',
      'Swap values using unpacking',
      'Store structured records as tuples',
    ],
    content: [
      {
        t: 'p',
        text: 'Because a tuple has a fixed shape, you can grab every element in one line. This is called unpacking, and it also applies to lists.',
      },
      {
        t: 'code',
        code: 'name, age = ("Ada", 36)\nprint(name, age)',
        output: 'Ada 36',
      },
      {
        t: 'code',
        code: 'a = 1\nb = 2\na, b = b, a\nprint(a, b)',
        output: '2 1',
      },
    ],
    examples: [
      {
        code: 'records = [("Ada", 95), ("Grace", 100)]\nfor name, score in records:\n    print(name, score)',
        output: 'Ada 95\nGrace 100',
      },
    ],
    commonMistakes: [
      { mistake: 'Unpacking the wrong number of elements.', fix: 'The counts must match: a, b = (1, 2, 3) raises "too many values".' },
    ],
    tips: ['Tuples are the common default for fixed records; lists for growing collections.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'x, y, z = (1, 2, 3)\nprint(y)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '2' },
          { id: 'b', text: '1' },
          { id: 'c', text: '3' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Loop over the records list and print each name followed by a colon and the score.',
        expected: 'records = [("Ada", 95), ("Grace", 100)]\nfor name, score in records:\n    print(f"{name}: {score}")',
        expectedOutput: 'Ada: 95\nGrace: 100',
        hint: 'Unpack name, score directly in the for line.',
      },
    ],
  },
  {
    id: 'm9-l1-what-is-a-set',
    title: 'What is a set?',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Create sets with curly braces',
      'Add and remove elements',
      'Appreciate uniqueness — no duplicates',
    ],
    content: [
      {
        t: 'p',
        text: 'A set is an unordered collection of unique elements. Duplicates are dropped automatically, and membership tests are very fast.',
      },
      {
        t: 'code',
        code: 's = {1, 2, 2, 3}\nprint(s)\nprint(len(s))',
        output: '{1, 2, 3}\n3',
      },
      {
        t: 'note',
        title: 'No order, no indexing',
        text: 'Sets have no index: s[0] crashes. Iterate them and test membership instead. Empty set is set(), not {} (that’s an empty dict).',
      },
    ],
    syntax: [
      { name: 'create', code: 's = {1, 2, 3}', desc: 'Set literal' },
      { name: 'add', code: 's.add(x)', desc: 'Add x (no effect if present)' },
      { name: 'remove', code: 's.remove(x)', desc: 'Remove x (raises if absent)' },
      { name: 'discard', code: 's.discard(x)', desc: 'Remove x if present, never raises' },
    ],
    examples: [
      { code: 'known = {"erica", "james"}\nknown.add("erica")\nprint(len(known))', output: '2' },
    ],
    commonMistakes: [
      { mistake: 'Using set for ordered data.', fix: 'Sets are unordered — use a list when order matters.' },
      { mistake: 'Trying s[0] to read an element.', fix: 'Test with in or loop to print: for x in s: print(x).' },
    ],
    tips: ['Convert lists to sets to deduplicate: unique = list(set(data)).'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 's = {1, 2, 2, 3}\nprint(len(s))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '3' },
          { id: 'b', text: '4' },
          { id: 'c', text: '2' },
        ],
        answer: 'a',
        explanation: 'Duplicates collapse: {1, 2, 3}.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'How do you create an empty set?',
        options: [
          { id: 'a', text: 'set()' },
          { id: 'b', text: '{}' },
          { id: 'c', text: 'new set()' },
        ],
        answer: 'a',
        explanation: '{} makes an empty dictionary.',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Print the number of unique characters in "banana".',
        expected: 'letters = set("banana")\nprint(len(letters))',
        expectedOutput: '3',
        hint: 'set("banana") builds the set {"a", "b", "n"} → the b from the word.',
      },
    ],
  },
  {
    id: 'm9-l2-set-operations',
    title: 'Set operations: union, intersection, difference',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Combine sets with union (|)',
      'Find common elements with intersection (&)',
      'Subtract sets with difference (-)',
      'Test membership in sets',
    ],
    content: [
      {
        t: 'p',
        text: 'Set logic mirrors everyday "of these things" questions: who is in either group, in both groups, or in one but not the other.',
      },
      {
        t: 'code',
        code: 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a | b)   # union: all\nprint(a & b)   # intersection: both\nprint(a - b)   # difference: only in a',
        output: '{1, 2, 3, 4}\n{2, 3}\n{1}',
      },
      {
        t: 'note',
        title: 'Order is not guaranteed',
        text: 'The printed order of a set is arbitrary. Use sort or avoid printing raw sets in graded exercises.',
      },
    ],
    syntax: [
      { name: 'union', code: 'a | b  /  a.union(b)', desc: 'Everything in either set' },
      { name: 'intersection', code: 'a & b  /  a.intersection(b)', desc: 'Items in both sets' },
      { name: 'difference', code: 'a - b  /  a.difference(b)', desc: 'Items in a but not b' },
    ],
    examples: [
      { code: 'green = {"leaf", "tree"}\nblue = {"sky", "tree"}\nprint("tree" in green & blue)', output: 'True' },
    ],
    commonMistakes: [
      { mistake: 'Using + to combine sets — TypeError.', fix: 'Use | for union or .union().' },
    ],
    tips: ['Membership x in s on a set is near-instant even for huge sets — use sets for "is this one of the valid values?".'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'print(len({1, 2} | {2, 3}))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '3' },
          { id: 'b', text: '4' },
          { id: 'c', text: '2' },
        ],
        answer: 'a',
        explanation: 'Union = {1, 2, 3}, length 3.',
      },
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'print(len({1, 2, 3} & {3, 4}))',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '1' },
          { id: 'b', text: '2' },
          { id: 'c', text: '3' },
        ],
        answer: 'a',
        explanation: 'Intersection = {3}.',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Complete the membership test: is 5 in the set?',
        starter: 's = {1, 5, 9}\nprint(5 `______` s)',
        expected: 's = {1, 5, 9}\nprint(5 in s)',
        hint: 'The membership operator is in.',
      },
    ],
  },
  {
    id: 'm10-l3-accessing-and-updating',
    title: 'Accessing and updating dictionaries',
    minutes: 8,
    difficulty: 'easy',
    objectives: [
      'Access values with d[key]',
      'Use .get() to avoid KeyError',
      'Add, update and delete entries',
    ],
    content: [
      {
        t: 'p',
        text: 'Dictionaries map keys to values. Access by key, add by assigning a new key, update by assigning an existing one, and delete with del.',
      },
      {
        t: 'code',
        code: 'user = {"name": "Ada", "age": 36}\nprint(user["name"])\nuser["city"] = "London"\nuser["age"] = 37\nprint(user)',
        output: 'Ada\n{"name": "Ada", "age": 37, "city": "London"}',
      },
      {
        t: 'code',
        code: 'del user["age"]\nprint(user.get("age", "no age"))',
        output: 'no age',
      },
    ],
    syntax: [
      { name: 'read', code: 'd[key]', desc: 'Raises KeyError if the key is missing' },
      { name: 'read safe', code: 'd.get(key, default)', desc: 'Returns default instead of raising' },
      { name: 'write', code: 'd[key] = value', desc: 'Inserts or updates' },
      { name: 'delete', code: 'del d[key]', desc: 'Removes the key' },
    ],
    examples: [
      { code: 'd = {}\nd["a"] = 1\nd["b"] = 2\nprint(d["a"] + d["b"])', output: '3' },
    ],
    commonMistakes: [
      { mistake: 'Reading a missing key and crashing with KeyError.', fix: 'Use .get(key, fallback) when the key may be absent.' },
    ],
    tips: ['d[key] = value inserts or updates — one syntax for both.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'easy',
        xp: 10,
        starter: 'd = {"x": 10}\nd["x"] = 20\nprint(d["x"])',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '20' },
          { id: 'b', text: '10' },
          { id: 'c', text: 'KeyError' },
        ],
        answer: 'a',
        explanation: 'Assigning to an existing key updates it.',
      },
      {
        type: 'multiple_choice',
        difficulty: 'easy',
        xp: 10,
        question: 'Which call returns a default instead of crashing when a key is missing?',
        options: [
          { id: 'a', text: 'd.get("missing", 0)' },
          { id: 'b', text: 'd["missing"]' },
          { id: 'c', text: 'd.read("missing")' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'easy',
        xp: 10,
        question: 'Add "score": 95 to the dict `scores`, then print scores["score"] * 2.',
        expected: 'scores = {"name": "Ada"}\nscores["score"] = 95\nprint(scores["score"] * 2)',
        expectedOutput: '190',
        hint: 'Assign a new key to insert it.',
      },
    ],
  },
  {
    id: 'm10-l4-looping-and-methods',
    title: 'Looping through dictionaries',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Loop over keys with for key in d',
      'Use .keys(), .values(), .items()',
      'Loop over both key and value with .items()',
    ],
    content: [
      {
        t: 'p',
        text: 'Looping over a dictionary defaults to its keys. Use .keys(), .values() and .items() to choose what you want each iteration.',
      },
      {
        t: 'code',
        code: 'prices = {"apple": 1.5, "banana": 0.9}\nfor item, price in prices.items():\n    print(item, price)',
        output: 'apple 1.5\nbanana 0.9',
      },
      {
        t: 'code',
        code: 'print(list(prices.keys()))\nprint(list(prices.values()))',
        output: '["apple", "banana"]\n[1.5, 0.9]',
      },
    ],
    syntax: [
      { name: 'keys', code: 'for k in d:', desc: 'Iterates keys' },
      { name: 'values', code: 'for v in d.values():', desc: 'Iterates values' },
      { name: 'items', code: 'for k, v in d.items():', desc: 'Iterates (key, value) pairs' },
    ],
    examples: [
      { code: 'd = {"a": 1, "b": 2}\ntotal = 0\nfor v in d.values():\n    total += v\nprint(total)', output: '3' },
    ],
    commonMistakes: [
      { mistake: 'Mutating a dict while iterating (adding keys inside the loop).', fix: 'Collect changes in a new dict or iterate over list(d.items()).' },
    ],
    tips: ['.items() unpacking in the for line is the single most common dict idiom.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'd = {"a": 1, "b": 2}\nfor k in d:\n    print(k, end=" ")',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'a b ' },
          { id: 'b', text: '1 2 ' },
          { id: 'c', text: 'a:1 b:2 ' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Print each name and age from the dict on one line each as "Name: age".',
        expected: 'people = {"Ada": 36, "Grace": 45}\nfor name, age in people.items():\n    print(f"{name}: {age}")',
        expectedOutput: 'Ada: 36\nGrace: 45',
        hint: 'Use .items() so each loop gives you (name, age).',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Complete the loop so it prints the total of all values.',
        starter: 'd = {"a": 3, "b": 4}\ntotal = 0\nfor v `______` d.values():\n    total += v\nprint(total)',
        expected: 'd = {"a": 3, "b": 4}\ntotal = 0\nfor v in d.values():\n    total += v\nprint(total)',
        hint: 'The keyword that means "member of" is in.',
      },
    ],
  },
  {
    id: 'm10-l5-nested-dictionaries',
    title: 'Nested dictionaries',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Store dictionaries inside dictionaries',
      'Access nested values with chained keys',
      'Build small records (like a database row)',
    ],
    content: [
      {
        t: 'p',
        text: 'A value in a dict can itself be a dict. This creates grouped data without needing a database: a dict of people, where each person is a dict.',
      },
      {
        t: 'code',
        code: 'users = {\n    "ada": {"age": 36, "role": "admin"},\n    "grace": {"age": 45, "role": "dev"},\n}\nprint(users["ada"]["role"])',
        output: 'admin',
      },
      {
        t: 'note',
        title: 'Chain carefully',
        text: 'Each key must exist at its level or you get a KeyError. users.get("bob", {}).get("role") is a safe way to reach deep values.',
      },
    ],
    examples: [
      {
        code: 'for name, info in users.items():\n    print(name, info["role"])',
        output: 'ada admin\ngrace dev',
      },
    ],
    commonMistakes: [
      { mistake: 'Nesting too deeply (3+ levels) and losing track.', fix: 'Give the inner dict a name: person = users["ada"], then person["role"].' },
    ],
    tips: ['Think of the outer key as a lookup (id → record), and the inner keys as the columns.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'db = {"u1": {"name": "Ada", "age": 36}}\nprint(db["u1"]["name"])',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'Ada' },
          { id: 'b', text: 'u1' },
          { id: 'c', text: '{name: Ada}' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Print the total ages: loop over the users dict and sum each person’s "age".',
        expected: 'users = {"a": {"age": 10}, "b": {"age": 20}}\ntotal = 0\nfor info in users.values():\n    total += info["age"]\nprint(total)',
        expectedOutput: '30',
        hint: 'Loop over .values() and add info["age"].',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'How do you safely get a nested value that may be missing?',
        options: [
          { id: 'a', text: 'users.get("bob", {}).get("role", "none")' },
          { id: 'b', text: 'users["bob"]["role"]' },
          { id: 'c', text: 'users.role["bob"]' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm10-l6-simple-inventory',
    title: 'Simple inventory (dict practice)',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Use a dict to track stock counts',
      'Update counts when stock changes',
      'Print a readable inventory',
    ],
    content: [
      {
        t: 'p',
        text: 'An inventory is a classic dictionary problem: item name → quantity. You add, sell and re-stock by updating values.',
      },
      {
        t: 'code',
        code: 'stock = {"apple": 5, "kiwi": 2}\nstock["apple"] += 3\nsold = stock.pop("kiwi", 0)\nfor item, qty in stock.items():\n    print(item, qty)',
        output: 'apple 8',
      },
    ],
    examples: [
      { code: 'stock = {}\nstock["milk"] = stock.get("milk", 0) + 1\nprint(stock)', output: '{"milk": 1}' },
    ],
    commonMistakes: [
      { mistake: 'stock["milk"] += 1 before the key exists → KeyError.', fix: 'Use .setdefault(key, 0) or .get(key, 0).' },
    ],
    tips: ['Pattern: d[key] = d.get(key, 0) + n — the get-or-init idiom for counters.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'counts = {}\ncounts["x"] = counts.get("x", 0) + 1\ncounts["x"] = counts.get("x", 0) + 1\nprint(counts["x"])',
        question: 'What is printed?',
        options: [
          { id: 'a', text: '2' },
          { id: 'b', text: '1' },
          { id: 'c', text: 'KeyError' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Count occurrences of each letter in "hello": print the count of "l".',
        expected: 'counts = {}\nfor c in "hello":\n    counts[c] = counts.get(c, 0) + 1\nprint(counts["l"])',
        expectedOutput: '2',
        hint: 'Use the get-or-init idiom inside the loop.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm7',
    slug: 'lists',
    title: 'Lists',
    difficulty: 'easy',
    description: 'Ordered, mutable collections: creation, indexing, slicing, methods and iteration.',
    lessons: [
      'l3-1-lists-and-tuples',
      'l3-3-indexing-and-slicing',
      'm7-l3-list-methods',
      'm7-l4-looping-through-lists',
    ],
    projects: ['s7-shopping-list', 's7-student-list', 's7-todo-list'],
    quiz: {
      id: 'quiz-m7',
      xp: 45,
      title: 'Lists quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which expressions are valid list indexings for items = ["a", "b", "c"]?',
          options: [
            { id: 'a', text: 'items[0] and items[-1]' },
            { id: 'b', text: 'items["first"]' },
            { id: 'c', text: 'items[1.5]' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'nums = [1, 2, 3]\nnums.append(4)\nprint(nums[-1])',
          options: [
            { id: 'a', text: '4' },
            { id: 'b', text: '3' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'items = [1, 2, 3, 4]\nprint(items[1:3])',
          options: [
            { id: 'a', text: '[2, 3]' },
            { id: 'b', text: '[1, 2]' },
            { id: 'c', text: '[2, 3, 4]' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which removes and returns the last item?',
          options: [
            { id: 'a', text: 'items.pop()' },
            { id: 'b', text: 'items.remove(-1)' },
            { id: 'c', text: 'near()' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'a = [3, 1, 2]\na.sort()\nprint(a)',
          options: [
            { id: 'a', text: '[1, 2, 3]' },
            { id: 'b', text: 'None' },
            { id: 'c', text: '3 1 2' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Lists are mutable: you can change an element with items[0] = "x".',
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
    id: 'm8',
    slug: 'tuples',
    title: 'Tuples',
    difficulty: 'easy',
    description: 'Immutable ordered sequences and the art of unpacking them.',
    lessons: ['m8-l1-what-is-a-tuple', 'm8-l2-unpacking-and-immutability'],
    quiz: {
      id: 'quiz-m8',
      xp: 35,
      title: 'Tuples quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which creates a one-item tuple?',
          options: [
            { id: 'a', text: '(5,)' },
            { id: 'b', text: '(5)' },
            { id: 'c', text: '[5]' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Tuples support append() exactly like lists.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'a, b = (10, 20)\nprint(a + b)',
          options: [
            { id: 'a', text: '30' },
            { id: 'b', text: '1020' },
            { id: 'c', text: '20' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Why use a tuple instead of a list?',
          options: [
            { id: 'a', text: 'To protect data from accidental changes' },
            { id: 'b', text: 'Tuples are faster to type only' },
            { id: 'c', text: 'Tuples can hold more types' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 't = (1, 2, 3)\nprint(t[-1])',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '1' },
            { id: 'c', text: '2' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What happens if you run point = (3, 4) then point[0] = 9?',
          options: [
            { id: 'a', text: 'TypeError — tuples do not support item assignment' },
            { id: 'b', text: 'The tuple changes to (9, 4)' },
            { id: 'c', text: 'Nothing happens' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm9',
    slug: 'sets',
    title: 'Sets',
    difficulty: 'easy',
    description: 'Unordered collections of unique items, with powerful set algebra.',
    lessons: ['m9-l1-what-is-a-set', 'm9-l2-set-operations'],
    quiz: {
      id: 'quiz-m9',
      xp: 35,
      title: 'Sets quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'How do you create an empty set?',
          options: [
            { id: 'a', text: 'set()' },
            { id: 'b', text: '{}' },
            { id: 'c', text: 'empty()' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(len({1, 1, 2}))',
          options: [
            { id: 'a', text: '2' },
            { id: 'b', text: '3' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(len({1, 2} | {2, 3}))',
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '4' },
            { id: 'c', text: '2' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'print(len({1, 2, 3} & {3, 4}))',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '2' },
            { id: 'c', text: '0' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Which operator is the set difference?',
          options: [
            { id: 'a', text: '-' },
            { id: 'b', text: '+' },
            { id: 'c', text: '*' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Sets preserve the order you added items, so s[0] works.',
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
    id: 'm10',
    slug: 'dictionaries',
    title: 'Dictionaries',
    difficulty: 'easy',
    description: 'Key → value storage: access, update, iteration and nested records.',
    lessons: [
      'l3-2-sets-and-dictionaries',
      'm10-l3-accessing-and-updating',
      'm10-l4-looping-and-methods',
      'm10-l5-nested-dictionaries',
      'm10-l6-simple-inventory',
    ],
    projects: ['s10-contact-book', 's10-student-database'],
    quiz: {
      id: 'quiz-m10',
      xp: 45,
      title: 'Dictionaries quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which raises a KeyError?',
          options: [
            { id: 'a', text: 'd["missing"] when the key is absent' },
            { id: 'b', text: 'd.get("missing", 0)' },
            { id: 'c', text: 'd.values()' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'd = {"a": 1}\nd["b"] = 2\nprint(d["b"])',
          options: [
            { id: 'a', text: '2' },
            { id: 'b', text: '1' },
            { id: 'c', text: 'KeyError' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'd = {"a": 1, "b": 2}\nprint(len(d))',
          options: [
            { id: 'a', text: '2' },
            { id: 'b', text: '4' },
            { id: 'c', text: '1' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'To loop over both keys and values you write…',
          options: [
            { id: 'a', text: 'for k, v in d.items():' },
            { id: 'b', text: 'for k, v in d:' },
            { id: 'c', text: 'loop d with items' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'd["x"] = d.get("x", 0) + 1 is a pattern for…',
          options: [
            { id: 'a', text: 'Safe counting even when the key is new' },
            { id: 'b', text: 'Deleting a key' },
            { id: 'c', text: 'Sorting a dict' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'db = {"u1": {"name": "Ada"}}\nprint(db["u1"]["name"])',
          options: [
            { id: 'a', text: 'Ada' },
            { id: 'b', text: 'u1' },
            { id: 'c', text: 'KeyError' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]