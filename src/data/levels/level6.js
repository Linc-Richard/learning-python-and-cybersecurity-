// Level 6 — Modules and Packages

const level = {
  number: 6,
  title: 'Modules and Packages',
  subtitle: 'Organize code and use the ecosystem',
  description:
    'Import existing code, structure your own projects into modules and packages, and manage dependencies with pip and virtual environments.',
  lessons: [
    {
      id: 'l6-1-modules-and-imports',
      number: 1,
      title: 'import and from',
      minutes: 8,
      objectives: [
        'Import modules with import',
        'Import specific names with from',
        'Create your own module',
      ],
      content: [
        {
          t: 'p',
          text:
            'A module is a Python file containing functions, classes and variables. import loads a module so you can use it. Any .py file can be a module.',
        },
        { t: 'code', code: 'import math\nprint(math.sqrt(16))     # 4.0\nprint(math.floor(3.7))   # 3' },
        {
          t: 'p',
          text:
            'from ... import pulls specific names into your namespace so you can use them without a prefix.',
        },
        { t: 'code', code: 'from math import sqrt, pi\nprint(sqrt(pi))' },
        {
          t: 'list',
          items: [
            'import math — use as math.sqrt',
            'from math import sqrt — use directly as sqrt',
            'import math as m — your own short alias',
            'from math import * — avoid: it floods the namespace',
          ],
        },
        {
          t: 'note',
          title: 'import math vs from math import sqrt',
          text:
            'import math keeps everything prefixed (clearer in bigger files). from math import sqrt is convenient for heavy use. Pick one style per file.',
        },
      ],
      syntax: [
        { name: 'import', code: 'import math', desc: 'Loads a module under its name.' },
        { name: 'from', code: 'from math import sqrt', desc: 'Imports specific names directly.' },
      ],
      examples: [
        { code: 'import random\nprint(random.randint(1, 6))', output: '(a random die roll)' },
      ],
      commonMistakes: [
        {
          mistake: 'Importing a module and then calling a name without the prefix',
          fix: 'Either use math.sqrt or import the name itself: from math import sqrt',
        },
      ],
      exercises: [
        {
          id: 'l6-1-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which import lets you call sqrt directly?',
          options: [
            { id: 'a', text: 'from math import sqrt' },
            { id: 'b', text: 'import math' },
            { id: 'c', text: 'include sqrt' },
            { id: 'd', text: 'reference math.sqrt' },
          ],
          answer: 'a',
          hint: 'The from form brings the name into your namespace.',
          explanation: 'from math import sqrt lets you call sqrt() without the prefix.',
          xp: 15,
        },
        {
          id: 'l6-1-e2',
          type: 'fill_in',
          difficulty: 'easy',
          question: 'Import the whole time module so you can call time.sleep().',
          starter: '`______`',
          expected: 'import time',
          hint: 'The plain import form loads the module under its full name.',
          explanation: 'import time makes time.sleep() available.',
          xp: 15,
        },
        {
          id: 'l6-1-e3',
          type: 'predict',
          difficulty: 'medium',
          question: 'Given import math, what does math.sqrt(16) return?',
          options: [
            { id: 'a', text: '4.0' },
            { id: 'b', text: '4' },
            { id: 'c', text: '16' },
            { id: 'd', text: 'An error' },
          ],
          answer: 'a',
          hint: 'math.sqrt returns a float.',
          explanation: 'math.sqrt(16) returns the float 4.0.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Create your own module file helpers.py with a function add(a, b), then import and call it from another file.',
        hint: 'File A defines it; file B does from helpers import add',
        xp: 30,
      },
    },
    {
      id: 'l6-2-pip-and-virtual-environments',
      number: 2,
      title: 'pip and Virtual Environments',
      minutes: 8,
      objectives: [
        'Install third-party packages with pip',
        'Understand virtual environments',
        'Use requirements.txt',
      ],
      content: [
        {
          t: 'p',
          text:
            'pip is Python package installer. It pulls packages from PyPI into your environment. Requirements files are de-loading plain text files listing every package your project needs.',
        },
        { t: 'code', code: 'pip install requests\npip install requests==2.32.3' },
        {
          t: 'p',
          text:
            'A virtual environment is an isolated folder with its own Python and its own installed packages. Two projects can then use different versions of the same library without conflicts.',
        },
        { t: 'code', code: 'python -m venv .venv        # create\nsource .venv/bin/activate  # activate (Windows: .venv\\Scripts\\activate)' },
        {
          t: 'note',
          title: 'Freezing dependencies',
          text:
            'pip freeze > requirements.txt records your exact versions so collaborators can reproduce your environment with pip install -r requirements.txt',
        },
      ],
      syntax: [
        { name: 'pip install', code: 'pip install <package>', desc: 'Installs a package from PyPI.' },
        { name: 'venv', code: 'python -m venv .venv', desc: 'Creates an isolated environment.' },
      ],
      examples: [
        { code: 'pip freeze', output: 'certifi==2024.8.30\nrequests==2.32.3\n...' },
      ],
      commonMistakes: [
        {
          mistake: 'Installing everything globally, forever',
          fix: 'Create a venv per project and keep requirements.txt up to date.',
        },
      ],
      exercises: [
        {
          id: 'l6-2-e1',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Which command installs the requests package?',
          options: [
            { id: 'a', text: 'pip install requests' },
            { id: 'b', text: 'pip add requests' },
            { id: 'c', text: 'python get requests' },
            { id: 'd', text: 'install requests' },
          ],
          answer: 'a',
          hint: 'The package manager command is pip.',
          explanation: 'pip install requests downloads and installs the package.',
          xp: 15,
        },
        {
          id: 'l6-2-e2',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'Why create a virtual environment per project?',
          options: [
            { id: 'a', text: 'So each project can use its own Python version and package versions without conflicts' },
            { id: 'b', text: 'Because Python refuses to run without one' },
            { id: 'c', text: 'To speed up pip' },
            { id: 'd', text: 'To install dumps onto the internet' },
          ],
          answer: 'a',
          hint: 'Isolation — different projects, different versions, no clashes.',
          explanation: 'venvs isolate dependencies per project so versions never clash.',
          xp: 20,
        },
        {
          id: 'l6-2-e3',
          type: 'multiple_choice',
          difficulty: 'easy',
          question: 'What is requirements.txt?',
          options: [
            { id: 'a', text: 'A plain-text list of the project dependencies' },
            { id: 'b', text: 'A compiled binary file' },
            { id: 'c', text: 'Python source code' },
            { id: 'd', text: 'A log of pip errors' },
          ],
          answer: 'a',
          hint: 'It is the file pip freeze writes.',
          explanation: 'requirements.txt lists dependencies, one per line, so environments can be reproduced.',
          xp: 20,
        },
      ],
      miniChallenge: {
        prompt:
          'Write the terminal commands to create a fresh project, a venv, install requests, and save the dependency list.',
        hint: 'python -m venv .venv, then pip install requests, then pip freeze > requirements.txt',
        xp: 30,
      },
    },
  ],
}

export default level