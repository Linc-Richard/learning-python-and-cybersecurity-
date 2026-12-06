// ============================================================================
// Stage 6 — Modules and Packages (modules 14-15)
// ============================================================================

export const stage = {
  number: 6,
  id: 's6',
  slug: 'modules-and-packages',
  title: 'Modules and Packages',
  icon: '📦',
  description: 'Split code into modules, reuse what others wrote, and manage dependencies with pip and venv.',
}

export const lessons = [
  {
    id: 'm14-l2-creating-your-own-module',
    title: 'Creating your own module',
    minutes: 8,
    difficulty: 'intermediate',
    objectives: [
      'Turn a .py file into an importable module',
      'Import your own functions into another script',
      'Explain how Python finds modules',
    ],
    content: [
      {
        t: 'p',
        text: 'Any .py file is a module. Put functions in helpers.py and import them elsewhere. Python finds modules in the current folder and on sys.path.',
      },
      {
        t: 'code',
        code: '# helpers.py\ndef double(x):\n    return x * 2\n\n# main.py\nimport helpers\nprint(helpers.double(4))',
        output: '8',
      },
      {
        t: 'note',
        title: 'Import runs the module',
        text: 'Importing executes the file top to bottom. Put test prints under if __name__ == "__main__": to avoid side effects on import.',
      },
    ],
    syntax: [
      { name: 'import module', code: 'import helpers', desc: 'Import the whole file, call helpers.double' },
      { name: 'from', code: 'from helpers import double', desc: 'Import one name directly' },
    ],
    examples: [
      { code: 'from helpers import double\nprint(double(21))', output: '42' },
    ],
    commonMistakes: [
      { mistake: 'Naming your file the same as a standard module (e.g. random.py) and shadowing it.', fix: 'Pick a unique name for your script files.' },
    ],
    tips: ['One module = one responsibility: put helper math in math_utils.py, I/O in file_io.py.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which file is a valid Python module named shapes?',
        options: [
          { id: 'a', text: 'shapes.py' },
          { id: 'b', text: 'shapes.txt' },
          { id: 'c', text: 'shape-s.py' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Inside main.py, import helpers and call its triple function. Which is correct?',
        options: [
          { id: 'a', text: 'import helpers  then helpers.triple(3)' },
          { id: 'b', text: 'from helpers import *  then helpers.triple(3)' },
          { id: 'c', text: 'include helpers  then triple(3)' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Import only the double function from helpers.',
        starter: '`______` helpers import double\nprint(double(5))',
        expected: 'from helpers import double\nprint(double(5))',
        hint: 'Use the from … import … syntax.',
      },
    ],
  },
  {
    id: 'm14-l3-name-and-main',
    title: '__name__ and __main__',
    minutes: 7,
    difficulty: 'intermediate',
    objectives: [
      'Explain what __name__ equals when a file is run directly',
      'Use the main-guard idiom',
      'Keep importable modules side-effect free',
    ],
    content: [
      {
        t: 'p',
        text: 'Every module gets a magic variable __name__. When you run a file directly, its __name__ is "__main__". When it is imported, __name__ is the module name.',
      },
      {
        t: 'code',
        code: 'print(__name__)   # "__main__" when run directly',
        output: '__main__',
      },
      {
        t: 'note',
        title: 'The guard',
        text: 'if __name__ == "__main__":  normally holds the demo/tests. On import nothing runs; running the file runs the demo. Best of both.',
      },
    ],
    syntax: [
      { name: 'guard', code: 'if __name__ == "__main__":\n    main()', desc: 'Runs only when the file is executed directly' },
    ],
    examples: [
      {
        code: '# utils.py\ndef square(n):\n    return n * n\n\nif __name__ == "__main__":\n    print(square(4))',
        output: '16',
      },
    ],
    commonMistakes: [
      { mistake: 'Putting expensive code at the top level of a module — it runs on import.', fix: 'Move it under the main guard (or into a main()).' },
    ],
    tips: ['Type the guard from memory once — you will write it in almost every real script.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'When you run a file directly with python script.py, its __name__ is…',
        options: [
          { id: 'a', text: '"__main__"' },
          { id: 'b', text: '"script"' },
          { id: 'c', text: 'None' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Why put demo code under the __main__ guard?',
        options: [
          { id: 'a', text: 'So importing the module does not run the demo' },
          { id: 'b', text: 'So the code runs twice and is faster' },
          { id: 'c', text: 'It is required by the syntax' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm15-l1-packages-and-requirements',
    title: 'Packages and requirements.txt',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Explain what a package is (a folder of modules)',
      'Install packages with pip',
      'List dependencies in requirements.txt',
    ],
    content: [
      {
        t: 'p',
        text: 'A package is a directory of modules with an __init__.py. The term is also used for published libraries you install with pip.',
      },
      {
        t: 'code',
        code: '# without family tree\npip install requests\n\n# lock versions so everyone runs the same\n# requirements.txt:\n#   requests==2.31.0\n#   flask>=3.0,<4',
        output: '',
      },
      {
        t: 'note',
        title: 'Two meanings of "package"',
        text: 'A namespace package is just a folder of code; a PyPI package is a distributable library. Both are common in conversation.',
      },
    ],
    syntax: [
      { name: 'install', code: 'python -m pip install requests', desc: 'Install a package from PyPI' },
      { name: 'freeze', code: 'python -m pip freeze > requirements.txt', desc: 'Export exact versions' },
      { name: 'install all', code: 'python -m pip install -r requirements.txt', desc: 'Install a full dependency list' },
    ],
    examples: [
      { code: 'import requests\nprint(requests.__version__)', output: '2.31.0' },
    ],
    commonMistakes: [
      { mistake: 'Installing packages into the global Python for a project.', fix: 'Create a virtual environment per project (next lesson).' },
    ],
    tips: ['Pin versions with == for reproducible builds; use >=upper bounds for evolving libraries.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which command installs the requests library?',
        options: [
          { id: 'a', text: 'python -m pip install requests' },
          { id: 'b', text: 'pip uninstall requests' },
          { id: 'c', text: 'python import requests' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'requirements.txt is used to…',
        options: [
          { id: 'a', text: 'Describe the dependencies so they install with -r requirements.txt' },
          { id: 'b', text: 'Store compiled bytecode' },
          { id: 'c', text: 'Rename packages' },
        ],
        answer: 'a',
      },
      {
        type: 'fill_in',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Complete the pip freeze redirect that exports dependencies to requirements.txt.',
        starter: 'python -m pip freeze `______` requirements.txt',
        expected: 'python -m pip freeze > requirements.txt',
        hint: 'On Windows, the redirect symbol is >.',
      },
    ],
  },
  {
    id: 'm15-l2-virtual-environments',
    title: 'Virtual environments (venv)',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Create and activate a venv',
      'Explain why each project gets its own environment',
      'Keep dependency conflicts away',
    ],
    content: [
      {
        t: 'p',
        text: 'A virtual environment is an isolated Python install for one project. Project A can use requests 2.x while Project B uses 3.x without stepping on each other.',
      },
      {
        t: 'code',
        code: '# create — one time per project\npython -m venv .venv\n\n# activate\\.venv\\Scripts\\activate      # Windows\nsource .venv/bin/activate        # macOS / Linux',
        output: '',
      },
      {
        t: 'note',
        title: 'Then everything is local',
        text: 'After activating, pip install puts packages inside .venv — clean and removable. Deactivate whenever you finish.',
      },
    ],
    syntax: [
      { name: 'create', code: 'python -m venv .venv', desc: 'Make the environment folder' },
      { name: 'activate', code: '.venv\\Scripts\\activate', desc: 'Windows activation' },
      { name: 'deactivate', code: 'deactivate', desc: 'Leave the environment' },
    ],
    examples: [
      {
        code: '# what you see in the prompt after activating\n(.venv) C:\\projects\\app> python --version',
        output: '(venv active)',
      },
    ],
    commonMistakes: [
      { mistake: 'Installing packages outside the venv (global).', fix: 'Check the (.venv) prefix in your prompt and that pip belongs to the venv.' },
      { mistake: 'Committing the .venv folder.', fix: 'Add .venv/ to .gitignore and share requirements.txt instead.' },
    ],
    tips: ['You can delete .venv and recreate it any time from requirements.txt — it is disposable by design.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'The main purpose of a virtual environment is…',
        options: [
          { id: 'a', text: 'Isolating each project’s dependencies' },
          { id: 'b', text: 'Speeding up Python startup' },
          { id: 'c', text: 'Compiling code to C' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which command creates a virtual environment named env?',
        options: [
          { id: 'a', text: 'python -m venv env' },
          { id: 'b', text: 'pip venv env' },
          { id: 'c', text: 'python new env' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'How do you know a venv is active on Windows?',
        options: [
          { id: 'a', text: 'Your prompt shows (.venv) or similar before the path' },
          { id: 'b', text: 'Your code runs faster' },
          { id: 'c', text: 'The folder disappears' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm14',
    slug: 'modules',
    title: 'Modules',
    difficulty: 'easy',
    description: 'import, from…import, aliases, writing your own modules and the __main__ guard.',
    lessons: ['l6-1-modules-and-imports', 'm14-l2-creating-your-own-module', 'm14-l3-name-and-main'],
    quiz: {
      id: 'quiz-m14',
      xp: 45,
      title: 'Modules quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Which import style makes math.sqrt(16) usable after importing?',
          options: [
            { id: 'a', text: 'import math' },
            { id: 'b', text: 'from math import sqrt as sqrt' },
            { id: 'c', text: 'use math' },
          ],
          answer: 'a',
        },
        {
          type: 'predict',
          question: 'When utils.py is imported (not run directly), its __name__ is…',
          starter: 'print(__name__)',
          options: [
            { id: 'a', text: 'utils' },
            { id: 'b', text: '__main__' },
            { id: 'c', text: 'module' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Import math and call sqrt only — which is leaner?',
          options: [
            { id: 'a', text: 'from math import sqrt  then sqrt(16)' },
            { id: 'b', text: 'import math  then math.sqrt(16)' },
            { id: 'c', text: 'Both are correct; a is narrower' },
          ],
          answer: 'c',
        },
        {
          type: 'true_false',
          question: 'Importing a module runs its top-level code.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'Which alias import is valid?',
          options: [
            { id: 'a', text: 'import numpy as np' },
            { id: 'b', text: 'import numpy alias np' },
            { id: 'c', text: 'as import numpy np' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A file that imports utils and changes nothing is protected from utils printing by…',
          options: [
            { id: 'a', text: 'The __main__ guard in utils' },
            { id: 'b', text: 'Aliasing' },
            { id: 'c', text: 'Pinning versions' },
          ],
          answer: 'a',
        },
      ],
    },
  },
  {
    id: 'm15',
    slug: 'packages-and-environments',
    title: 'Packages and Environments',
    difficulty: 'easy',
    description: 'pip, requirements.txt and isolated virtual environments.',
    lessons: ['l6-2-pip-and-virtual-environments', 'm15-l1-packages-and-requirements', 'm15-l2-virtual-environments'],
    quiz: {
      id: 'quiz-m15',
      xp: 40,
      title: 'Packages and Environments quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'pip install requests installs…',
          options: [
            { id: 'a', text: 'The requests library from PyPI' },
            { id: 'b', text: 'A new Python version' },
            { id: 'c', text: 'Your own module' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The file that lists a project’s dependencies is…',
          options: [
            { id: 'a', text: 'requirements.txt' },
            { id: 'b', text: 'package.json' },
            { id: 'c', text: 'deps.py' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'pip freeze > requirements.txt exports…',
          options: [
            { id: 'a', text: 'All installed packages with exact versions' },
            { id: 'b', text: 'Only the Python version' },
            { id: 'c', text: 'Your source files' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Each project should normally have its own virtual environment.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
        {
          type: 'multiple_choice',
          question: 'After activating a venv, where do installed packages live?',
          options: [
            { id: 'a', text: 'Inside the venv folder' },
            { id: 'b', text: 'In the system registry' },
            { id: 'c', text: 'Nowhere' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'You should put which of these in version control?',
          options: [
            { id: 'a', text: 'requirements.txt' },
            { id: 'b', text: '.venv/' },
            { id: 'c', text: 'Downloaded wheels' },
          ],
          answer: 'a',
        },
      ],
    },
  },
]