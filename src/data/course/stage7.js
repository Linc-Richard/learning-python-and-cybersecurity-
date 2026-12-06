// ============================================================================
// Stage 7 — Object-Oriented Programming (modules 16-17)
// ============================================================================

export const stage = {
  number: 7,
  id: 's7',
  slug: 'object-oriented-programming',
  title: 'Object-Oriented Programming',
  icon: '🏗️',
  description: 'Model the world with classes and objects: attributes, methods, inheritance, encapsulation and more.',
}

export const lessons = [
  {
    id: 'm16-l2-self-and-init-in-depth',
    title: 'self and __init__ in depth',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Explain why methods take self',
      'Use __init__ to set up new objects',
      'Create multiple objects from one class',
    ],
    content: [
      {
        t: 'p',
        text: 'self is the current instance. Python passes it automatically: when you call dog.bark(), Python actually calls Dog.bark(dog). Despite the name, in __init__ self is the brand-new object you are setting up.',
      },
      {
        t: 'code',
        code: 'class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def bark(self):\n        return f"{self.name} says woof"\n\nd = Dog("Rex")\nprint(d.bark())',
        output: 'Rex says woof',
      },
      {
        t: 'note',
        title: 'One setup per object',
        text: 'Every Dog you create gets its own name because __init__ runs each time with self pointing at the new object.',
      },
    ],
    syntax: [
      { name: 'constructor', code: 'def __init__(self, name):\n    self.name = name', desc: 'Sets up a new instance' },
      { name: 'method', code: 'def bark(self):\n    return f"{self.name} …"', desc: 'Behaviour using instance data' },
    ],
    examples: [
      {
        code: 'class Counter:\n    def __init__(self):\n        self.value = 0\n\n    def add(self, n):\n        self.value += n\n        return self.value\n\nc = Counter()\nprint(c.add(2))\nprint(c.add(3))',
        output: '2\n5',
      },
    ],
    commonMistakes: [
      { mistake: 'Forgetting self in the parameter list.', fix: 'Every method’s first parameter is self (the instance).' },
      { mistake: 'Defining a method but calling it as dog.bark, not dog.bark().', fix: 'Methods are called with parentheses.' },
    ],
    tips: ['Read f"{self.name}" as "this object’s name". self is just this.'],
    exercises: [
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'class Cat:\n    def __init__(self, name):\n        self.name = name\n\nc = Cat("Milo")\nprint(c.name)',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'Milo' },
          { id: 'b', text: 'Cat' },
          { id: 'c', text: 'NameError' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'What does self refer to inside methods?',
        options: [
          { id: 'a', text: 'The specific object the method was called on' },
          { id: 'b', text: 'The class as a whole' },
          { id: 'c', text: 'The first argument the caller passed' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Finish the Ball class so it prints "Red ball quantity 3". Constructor takes size; there’s an attribute color set to "Red".',
        expected: 'class Ball:\n    def __init__(self, size):\n        self.size = size\n        self.color = "Red"\n\nb = Ball(3)\nprint(f"{b.color} ball quantity {b.size}")',
        expectedOutput: 'Red ball quantity 3',
        hint: 'Set two attributes in __init__ and read both with the instance.',
      },
    ],
  },
  {
    id: 'm17-l2-encapsulation-and-polymorphism',
    title: 'Encapsulation and polymorphism',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Protect internal state with leading underscores',
      'Provide access via methods or properties',
      'Let different classes share an interface (polymorphism)',
    ],
    content: [
      {
        t: 'p',
        text: 'Encapsulation means an object keeps its internals private and exposes a clean interface. Python signals "private" with a leading underscore (_count) — a convention, not enforcement. Polymorphism lets different classes be used through the same method names.',
      },
      {
        t: 'code',
        code: 'class BankAccount:\n    def __init__(self):\n        self._balance = 0\n\n    def deposit(self, amount):\n        self._balance += amount\n\n    def balance(self):\n        return self._balance\n\nfor cls in (Bird, Fish):  # both have .move()\n    cls().move()',
        output: '',
      },
      {
        t: 'note',
        title: 'Console, don’t constrain',
        text: '_balance is a hint to other developers: do not touch it directly. Real enforcement needs properties (Stage: property decorator).',
      },
    ],
    syntax: [
      { name: 'private by convention', code: 'self._internal = x', desc: 'Leading underscore = internal use only' },
      { name: 'interface', code: 'obj.move()  for any class with move()', desc: 'Polymorphic call' },
    ],
    examples: [
      {
        code: 'class Bird:\n    def move(self):\n        return "fly"\n\nclass Fish:\n    def move(self):\n        return "swim"\n\nfor animal in (Bird(), Fish()):\n    print(animal.move())',
        output: 'fly\nswim',
      },
    ],
    commonMistakes: [
      { mistake: 'Exposing internals and letting callers corrupt state (account._balance = 999999).', fix: 'Gate changes behind methods or properties.' },
    ],
    tips: ['Polymorphism is what makes "for obj in objects: obj.speak()" work no matter what obj is.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'What does a leading underscore like _balance indicate?',
        options: [
          { id: 'a', text: 'Internal by convention — do not touch directly' },
          { id: 'b', text: 'The attribute is secret in the binary' },
          { id: 'c', text: 'The value is compressed' },
        ],
        answer: 'a',
      },
      {
        type: 'predict',
        difficulty: 'intermediate',
        xp: 20,
        starter: 'class A:\n    def talk(self):\n        return "A"\nclass B:\n    def talk(self):\n        return "B"\nfor o in (A(), B()):\n    print(o.talk())',
        question: 'What is printed?',
        options: [
          { id: 'a', text: 'A\nB' },
          { id: 'b', text: 'B\nA' },
          { id: 'c', text: 'error' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm17-l4-composition',
    title: 'Composition',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Explain has-a relationships with composition',
      'Build objects from other objects',
      'Choose composition over deep inheritance',
    ],
    content: [
      {
        t: 'p',
        text: 'Composition means one object contains others: a Car has an Engine and four Wheels. It is often a better fit than inheritance for "part of" relationships.',
      },
      {
        t: 'code',
        code: 'class Engine:\n    def start(self):\n        return "engine running"\n\nclass Car:\n    def __init__(self):\n        self.engine = Engine()\n\n    def go(self):\n        return self.engine.start()\n\nc = Car()\nprint(c.go())',
        output: 'engine running',
      },
    ],
    syntax: [
      { name: 'has-a', code: 'self.part = Part()', desc: 'Object owns another object' },
    ],
    examples: [
      {
        code: 'class Author:\n    def __init__(self, name):\n        self.name = name\n\nclass Book:\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n\nb = Book("Perl", Author("Larry"))\nprint(b.title, "by", b.author.name)',
        output: 'Perl by Larry',
      },
    ],
    commonMistakes: [
      { mistake: 'Using inheritance for "has a" relationships just to reuse code.', fix: 'Prefer composition: has-a is nesting, is-a is inheritance.' },
    ],
    tips: ['Great rule of thumb: inheritance for is-a, composition for has-a.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'A Library has many Books. This is…',
        options: [
          { id: 'a', text: 'Composition (has-a)' },
          { id: 'b', text: 'Inheritance (is-a)' },
          { id: 'c', text: 'Unrelated' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Define class Battery with attribute level=100, and class Phone with a self.battery = Battery(). Print Phone().battery.level.',
        expected: 'class Battery:\n    def __init__(self):\n        self.level = 100\n\nclass Phone:\n    def __init__(self):\n        self.battery = Battery()\n\nprint(Phone().battery.level)',
        expectedOutput: '100',
        hint: 'Phone creates its own Battery in __init__.',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm16',
    slug: 'oop-fundamentals',
    title: 'OOP Fundamentals',
    difficulty: 'easy',
    description: 'Classes, objects, attributes, methods, __init__ and self.',
    lessons: ['l7-1-classes-and-objects', 'm16-l2-self-and-init-in-depth'],
    quiz: {
      id: 'quiz-m16',
      xp: 40,
      title: 'OOP Fundamentals quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'A class is…',
          options: [
            { id: 'a', text: 'A blueprint from which objects are created' },
            { id: 'b', text: 'An individual instance' },
            { id: 'c', text: 'A list of functions' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The method that runs automatically when an object is created is…',
          options: [
            { id: 'a', text: '__init__' },
            { id: 'b', text: 'main' },
            { id: 'c', text: '__new_only__' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'What is printed?',
          starter: 'class P:\n    def __init__(self, x):\n        self.x = x\n\nprint(P(7).x)',
          options: [
            { id: 'a', text: '7' },
            { id: 'b', text: 'P' },
            { id: 'c', text: 'x' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'What is the first parameter of a normal method?',
          options: [
            { id: 'a', text: 'self' },
            { id: 'b', text: 'this' },
            { id: 'c', text: 'cls' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Two objects made from the same class share attribute values automatically.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 'f',
        },
        {
          type: 'multiple_choice',
          question: 'obj.attribute reads…',
          options: [
            { id: 'a', text: 'The attribute stored on the instance' },
            { id: 'b', text: 'A module constant' },
            { id: 'c', text: 'Always None' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm17',
    slug: 'advanced-oop',
    title: 'Advanced OOP',
    difficulty: 'intermediate',
    description: 'Inheritance, overriding, encapsulation, polymorphism, class/static methods, properties, dataclasses and composition.',
    lessons: [
      'l7-2-inheritance',
      'm17-l2-encapsulation-and-polymorphism',
      'l7-3-advanced-class-features',
      'm17-l4-composition',
    ],
    projects: ['s17-oop-management'],
    quiz: {
      id: 'quiz-m17',
      xp: 45,
      title: 'Advanced OOP quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'class Dog(Animal): means Dog…',
          options: [
            { id: 'a', text: 'Inherits from Animal' },
            { id: 'b', text: 'Contains an Animal' },
            { id: 'c', text: 'Replaces Animal' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A subclass redefining a parent method is called…',
          options: [
            { id: 'a', text: 'Method overriding' },
            { id: 'b', text: 'Method overloading' },
            { id: 'c', text: 'Method shadow-copying' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '@classmethod receives…',
          options: [
            { id: 'a', text: 'cls (the class)' },
            { id: 'b', text: 'self (the instance)' },
            { id: 'c', text: 'Nothing' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '@property turns a method into…',
          options: [
            { id: 'a', text: 'An attribute-style read, e.g. obj.value' },
            { id: 'b', text: 'A private method' },
            { id: 'c', text: 'A module' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '@dataclass automatically generates…',
          options: [
            { id: 'a', text: '__init__, __repr__ and equality for declared fields' },
            { id: 'b', text: 'Type checking at compile time' },
            { id: 'c', text: 'The GIL' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: '"Car has an Engine" is best modelled with…',
          options: [
            { id: 'a', text: 'Composition' },
            { id: 'b', text: 'Inheritance' },
            { id: 'c', text: 'Global variables' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]