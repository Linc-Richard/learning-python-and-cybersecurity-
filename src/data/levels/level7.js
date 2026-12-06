// Level 7 — Object-Oriented Programming

const level = {
  number: 7,
  title: 'Object-Oriented Programming',
  subtitle: 'Model the world with classes',
  description:
    'Bundle data and behavior into classes, reuse code with inheritance, and write cleaner models with dataclasses.',
  lessons: [
    {
      id: 'l7-1-classes-and-objects',
      number: 1,
      title: 'Classes and Objects',
      minutes: 9,
      objectives: [
        'Define a class',
        'Create objects (instances)',
        'Use __init__ to set attributes',
      ],
      content: [
        {
          t: 'p',
          text:
            'A class is a blueprint. An object (instance) is a concrete copy built from it. The class declares what attributes and methods every instance has.',
        },
        { t: 'code', code: 'class Dog:\n    species = "Canine"\n\n    def __init__(self, name):\n        self.name = name\n\n    def bark(self):\n        return self.name + " says woof!"\n\nrex = Dog("Rex")\nprint(rex.bark())' },
        {
          t: 'list',
          items: [
            '__init__ is the constructor — called when an object is created',
            'self is the instance itself; attributes live on it: self.name',
            'Class attributes (like species) are shared by all instances',
            'Methods receive self as their first parameter',
          ],
        },
        {
          t: 'note',
          title: 'class vs instance attributes',
          text:
            'species is a class attribute (same for every Dog). name is an instance attribute (set per object in __init__).',
        },
      ],
      syntax: [
        { name: 'class', code: 'class Dog:\n    ...', desc: 'Defines a blueprint for objects.' },
        { name: '__init__', code: 'def __init__(self, arg):', desc: 'Runs on creation; sets up attributes.' },
      ],
      examples: [
        { code: 'class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\na = Car("Toyota")\nprint(a.brand)', output: 'Toyota' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting self as the first parameter of every method',
          fix: 'Methods always receive self (or cls for classmethods) first.',
        },
      ],
      exercises: [
        {
          id: 'l7-1-e1',
          type: 'predict',
          difficulty: 'medium',
          question: 'What is printed here?',
          starter: 'class Dog:\n    species = "Canine"\n\nprint(Dog.species)',
          options: [
            { id: 'a', text: 'Canine' },
            { id: 'b', text: 'species' },
            { id: 'c', text: 'Nothing' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'species is a class attribute, accessible on the class itself.',
          explanation: 'Class attributes are read via the class name: Dog.species.',
          xp: 20,
        },
        {
          id: 'l7-1-e2',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Store the name parameter on the instance.',
          starter: 'class Dog:\n    def __init__(self, name):\n        self.`______` = name',
          expected: 'self.name = name',
          hint: 'Attributes live on self.',
          explanation: 'self.name = name saves the name on the new instance.',
          xp: 20,
        },
        {
          id: 'l7-1-e3',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Inside a method, what does self refer to?',
          options: [
            { id: 'a', text: 'The specific object the method was called on' },
            { id: 'b', text: 'The class blueprint' },
            { id: 'c', text: 'The module the class is in' },
            { id: 'd', text: 'The Python interpreter' },
          ],
          answer: 'a',
          hint: 'Each instance passes itself in when a method runs.',
          explanation: 'self is the instance the method was invoked on.',
          xp: 15,
        },
      ],
      miniChallenge: {
        prompt:
          'Create a BankAccount class with a balance attribute starting at 0, and a deposit(amount) method that adds to it.',
        hint: 'self.balance += amount inside deposit',
        xp: 30,
      },
    },
    {
      id: 'l7-2-inheritance',
      number: 2,
      title: 'Inheritance',
      minutes: 9,
      objectives: [
        'Inherit from a base class',
        'Extend or override methods',
        'Delegate to the parent with super()',
      ],
      content: [
        {
          t: 'p',
          text:
            'A subclass inherits attributes and methods from a base class, then adds or overrides what it needs. This removes duplication and models natural relations.',
        },
        { t: 'code', code: 'class Animal:\n    def speak(self):\n        return "..."\n\nclass Dog(Animal):\n    def speak(self):\n        return "woof"\n\nprint(Dog().speak())' },
        {
          t: 'p',
          text:
            'super() lets you call the parent implementation, typically to reuse its constructor while adding new fields.',
        },
        {
          t: 'code',
          code: 'class Dog(Animal):\n    def __init__(self, name):\n        super().__init__()\n        self.name = name',
        },
        {
          t: 'list',
          items: [
            'A subclass inherits everything the parent has',
            'Override a method by redefining it with the same name',
            'isinstance(obj, Parent) is True for parents too',
          ],
        },
        {
          t: 'note',
          title: 'Composition alternative',
          text:
            'Inheritance is not the only tool. Sometimes an object should hold another ("has a") rather than inherit ("is a"). Prefer composition when the link is weak.',
        },
      ],
      syntax: [
        { name: 'Inherit', code: 'class Dog(Animal):', desc: 'Dog extends Animal.' },
        { name: 'super()', code: 'super().__init__(args)', desc: 'Calls the parent method.' },
      ],
      examples: [
        { code: 'class Dog(Animal):\n    def __init__(self, name):\n        super().__init__()\n        self.name = name' },
      ],
      commonMistakes: [
        {
          mistake: 'Redeclaring everything in the subclass instead of reusing the parent',
          fix: 'Call super().__init__() and only add what is new.',
        },
      ],
      exercises: [
        {
          id: 'l7-2-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What does class Dog(Animal): mean?',
          options: [
            { id: 'a', text: 'Dog inherits from Animal' },
            { id: 'b', text: 'Dog creates an Animal instance in __init__' },
            { id: 'c', text: 'Animal is a type alias for Dog' },
            { id: 'd', text: 'Dog can be used as a boolean' },
          ],
          answer: 'a',
          hint: 'The parentheses name the base class.',
          explanation: 'class Dog(Animal) makes Animal the parent of Dog.',
          xp: 15,
        },
        {
          id: 'l7-2-e2',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does isinstance(Dog(), Animal) evaluate to?',
          starter: 'class Animal:\n    pass\nclass Dog(Animal):\n    pass',
          options: [
            { id: 'a', text: 'True' },
            { id: 'b', text: 'False' },
            { id: 'c', text: 'An error' },
            { id: 'd', text: 'None' },
          ],
          answer: 'a',
          hint: 'An object matches its own type and all its ancestors.',
          explanation: 'A Dog is an Animal, so isinstance returns True.',
          xp: 20,
        },
        {
          id: 'l7-2-e3',
          type: 'fill_in',
          difficulty: 'medium',
          question: 'Call the parent constructor to set its required fields.',
          starter: 'class Dog(Animal):\n    def __init__(self, name):\n        `______`\n        self.name = name',
          expected: 'super().__init__()',
          hint: 'The special function that reaches the parent.',
          explanation: 'super().__init__() runs the parent constructor first.',
          xp: 25,
        },
      ],
      miniChallenge: {
        prompt:
          'Make Square inherit from Shape. Give Shape an area() returning 0, and override area() in Square returning side * side.',
        hint: 'class Square(Shape): then def area(self): return self.side ** 2',
        xp: 30,
      },
    },
    {
      id: 'l7-3-advanced-class-features',
      number: 3,
      title: 'Classmethods, Staticmethods, Dataclasses',
      minutes: 9,
      objectives: [
        'Write class and static methods',
        'Understand the differences between them',
        'Simplify models with @dataclass',
      ],
      content: [
        {
          t: 'p',
          text:
            '@staticmethod defines a method that needs neither the instance nor the class. @classmethod receives the class and can create instances or read class attributes.',
        },
        { t: 'code', code: 'class Temperature:\n    @staticmethod\n    def c_to_f(c):\n        return c * 9 / 5 + 32\n\nprint(Temperature.c_to_f(100))   # 212.0' },
        {
          t: 'p',
          text:
            'A dataclass auto-generates the boring parts — the constructor, repr, equality — from the fields you declare. Data-focused classes get written with far less boilerplate.',
        },
        { t: 'code', code: 'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\np = Point(1, 2)\nprint(p)                # Point(x=1, y=2)\nprint(p == Point(1, 2))  # True' },
        {
          t: 'list',
          items: [
            '@staticmethod — no self, no cls; just a function namespaced in the class',
            '@classmethod — receives cls; used for alternate constructors',
            '@property — turns a method into attribute-style access, for recomputed values',
          ],
        },
        {
          t: 'note',
          title: 'When to use a dataclass',
          text:
            'Use @dataclass for a class that mostly holds data with a little behavior — configuration, records, DTOs, points, models. For heavy logic, a normal class is clearer.',
        },
      ],
      syntax: [
        { name: '@staticmethod', code: '@staticmethod\ndef helper(x):', desc: 'No instance or class param.' },
        { name: '@classmethod', code: '@classmethod\ndef make(cls):', desc: 'Receives the class as cls.' },
        { name: '@dataclass', code: '@dataclass\nclass P:\n    x: int', desc: 'Auto-generates init, repr, eq.' },
      ],
      examples: [
        { code: '@dataclass\nclass Book:\n    title: str\n    pages: int\n\nb = Book("Demo", 100)\nprint(b.title)', output: 'Demo' },
      ],
      commonMistakes: [
        {
          mistake: 'Forgetting @dataclass on the class and then wondering why nothing was generated',
          fix: 'The decorator is required — without it you get a plain class.',
        },
      ],
      exercises: [
        {
          id: 'l7-3-e1',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'Which decorator creates a method that receives neither self nor cls?',
          options: [
            { id: 'a', text: '@staticmethod' },
            { id: 'b', text: '@classmethod' },
            { id: 'c', text: '@property' },
            { id: 'd', text: '@dataclass' },
          ],
          answer: 'a',
          hint: 'Static means independent of instance and class.',
          explanation: '@staticmethod methods take no self and no cls.',
          xp: 15,
        },
        {
          id: 'l7-3-e2',
          type: 'multiple_choice',
          difficulty: 'medium',
          question: 'What does a classmethod receive as its first parameter?',
          options: [
            { id: 'a', text: 'cls — the class itself' },
            { id: 'b', text: 'self — the instance' },
            { id: 'c', text: 'The module' },
            { id: 'd', text: 'Nothing' },
          ],
          answer: 'a',
          hint: 'The class has access to class-level things.',
          explanation: '@classmethod passes the class as cls, enabling factory-style methods.',
          xp: 15,
        },
        {
          id: 'l7-3-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'What does p.x print here?',
          starter: 'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\np = Point(1, 2)\nprint(p.x)',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '2' },
            { id: 'c', text: 'Point(x=1, y=2)' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'Dataclass fields become instance attributes.',
          explanation: 'Point(1, 2) sets x=1, y=2, and p.x is 1.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Turn a simple class Product (name, price) into a dataclass, create one, and print it.',
        hint: 'from dataclasses import dataclass\n@dataclass\nclass Product: ...',
        xp: 30,
      },
    },
  ],
}

export default level