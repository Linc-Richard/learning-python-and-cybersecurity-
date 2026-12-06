// ============================================================================
// Stage 16 — Career Path: Productivity Automation (elective)
// ============================================================================

export const stage = {
  number: 16,
  id: 's16',
  slug: 'path-automation',
  title: 'Career Path: Automation',
  icon: '🤖',
  description: 'Combine everything into real productivity workflows: files, system tasks and API glue.',
  elective: true,
}

export const lessons = [
  {
    id: 'p-automation-l1-system-automation',
    title: 'System automation',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Control processes and the shell',
      'Gather system info programmatically',
      'Make daily chores scriptable',
    ],
    content: [
      {
        t: 'p',
        text: 'Automation scripts reach outside Python into the operating system: list processes, run shell tools, check disk and network. Stand on os, subprocess and psutil.',
      },
      {
        t: 'code',
        code: 'import subprocess\n\nresult = subprocess.run(\n    ["python", "--version"],\n    capture_output=True,\n    text=True,\n)\nprint(result.stdout.strip())',
        output: 'Python 3.12.x',
      },
    ],
    syntax: [
      { name: 'run', code: 'subprocess.run(args, capture_output=True, text=True)', desc: 'Run an external command' },
    ],
    examples: [
      { code: 'import subprocess\nr = subprocess.run(["echo", "hi"], capture_output=True, text=True)\nprint(r.stdout.strip())', output: 'hi' },
    ],
    commonMistakes: [
      { mistake: 'Passing unchecked user text into a shell command → injection.', fix: 'Pass argument lists (no shell=True) and validate inputs.' },
    ],
    tips: ['Prefer argument lists over shell=True — safer and more predictable.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'subprocess.run with capture_output=True lets you read…',
        options: [
          { id: 'a', text: 'stdout and stderr as strings' },
          { id: 'b', text: 'Only the exit code' },
          { id: 'c', text: 'Nothing' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Passing arguments as a list instead of shell=True…',
        options: [
          { id: 'a', text: 'Avoids shell injection' },
          { id: 'b', text: 'Is slower and unsafe' },
          { id: 'c', text: 'Is only for Windows' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-automation-l2-api-playbooks',
    title: 'API-driven workflows',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Chain API calls into a workflow',
      'Persist results to disk',
      'Handle pagination and rate limits',
    ],
    content: [
      {
        t: 'p',
        text: 'A playbook: fetch a list, process each item, save the outcome. Respect pagination (loop pages) and rate limits (sleep between calls).',
      },
      {
        t: 'code',
        code: 'import requests, json, time\n\nresults = []\nfor page in range(1, 3):\n    r = requests.get(\n        "https://api.example.com/items",\n        params={"page": page},\n        timeout=10,\n    )\n    r.raise_for_status()\n    results.extend(r.json())\n    time.sleep(1)\n\nwith open("items.json", "w") as f:\n    json.dump(results, f, indent=2)',
        output: 'saved 20 items',
      },
    ],
    syntax: [
      { name: 'params', code: 'params={"page": page}', desc: 'Query-string pagination' },
      { name: 'rest', code: 'time.sleep(1)', desc: 'Rate-limit respect' },
    ],
    examples: [
      { code: 'print("->".join(["fetch", "process", "save"]))', output: 'fetch->process->save' },
    ],
    commonMistakes: [
      { mistake: 'Not sleeping between requests → 429 bans.', fix: 'Add short sleeps and honour Retry-After.' },
    ],
    tips: ['Log your progress mid-run; long playbooks die and you want a checkpoint.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'To fetch many pages you typically…',
        options: [
          { id: 'a', text: 'Loop while incrementing the page parameter until an empty page' },
          { id: 'b', text: 'Request page 9999' },
          { id: 'c', text: 'Fetch only once' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'A 429 response usually means…',
        options: [
          { id: 'a', text: 'Slow down — you are rate-limited' },
          { id: 'b', text: 'Your code is perfect' },
          { id: 'c', text: 'The server is upgrading' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-automation-l3-wrapping-up-automation',
    title: 'Automation combos',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Compose file + system + API steps',
      'Add error handling and retries',
      'Ship a tiny CLI around it',
    ],
    content: [
      {
        t: 'p',
        text: 'Real automation is composition: read yesterday’s report, POST it to an API, archive the folder, log success. Wrap it in a CLI with argparse and retry on transient failures.',
      },
      {
        t: 'code',
        code: 'import time, argparse\n\ndef run_once(task):\n    raise ConnectionError("transient")\n\ndef with_retry(fn, tries=3):\n    for attempt in range(tries):\n        try:\n            return fn()\n        except ConnectionError:\n            if attempt == tries - 1:\n                raise\n            time.sleep(1)\n\nprint(with_retry(run_once))',
        output: '',
      },
    ],
    syntax: [
      { name: 'retry', code: 'for attempt in range(tries): try … except: sleep', desc: 'Basic retry loop' },
    ],
    examples: [
      {
        code: 'def retry(fn, tries=2):\n    for _ in range(tries):\n        try:\n            return fn()\n        except ValueError:\n            pass\n    return None\nprint(retry(lambda: (_ for _ in ()).throw(ValueError())))',
        output: 'None',
      },
    ],
    commonMistakes: [
      { mistake: 'Unbounded retries on a dead server → hours of spinning.', fix: 'Cap tries and add exponential backoff.' },
      { mistake: 'No logging between steps → opaque failures.', fix: 'Log before and after each composed step.' },
    ],
    tips: ['Backoff: retry after 1s, 2s, 4s… never hammer a failing endpoint.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'A good retry strategy for network flakiness is…',
        options: [
          { id: 'a', text: 'Limited attempts with backoff and a cap' },
          { id: 'b', text: 'An infinite while loop' },
          { id: 'c', text: 'No retries ever' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'To make an automation reusable for humans you should…',
        options: [
          { id: 'a', text: 'Wrap it in an argparse CLI with clear flags' },
          { id: 'b', text: 'Hardcode the inputs' },
          { id: 'c', text: 'Delete the help text' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'p-automation',
    slug: 'path-automation',
    title: 'Automation',
    difficulty: 'intermediate',
    description: 'System tasks, API playbooks and combined CLI workflows.',
    lessons: [
      'p-automation-l1-system-automation',
      'p-automation-l2-api-playbooks',
      'p-automation-l3-wrapping-up-automation',
    ],
    projects: ['s30-file-organizer', 's30-backup-tool', 's30-bulk-renamer'],
    elective: true,
    quiz: {
      id: 'quiz-p-automation',
      xp: 50,
      title: 'Automation path quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'subprocess.run(["git", "status"]) runs git…',
          options: [
            { id: 'a', text: 'Without a shell, avoiding injection' },
            { id: 'b', text: 'Inside a web browser' },
            { id: 'c', text: 'With no output capture' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Pagination loops usually end when…',
          options: [
            { id: 'a', text: 'A page returns no more items' },
            { id: 'b', text: 'You reach the year 2030' },
            { id: 'c', text: 'RAM fills up' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Backoff between retries means…',
          options: [
            { id: 'a', text: 'Increasing wait: 1s, 2s, 4s…' },
            { id: 'b', text: 'Waiting zero time' },
            { id: 'c', text: 'Retrying simultaneously' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Logging between automation steps helps you…',
          options: [
            { id: 'a', text: 'Locate exactly where a run failed' },
            { id: 'b', text: 'Make the script slower' },
            { id: 'c', text: 'Hide errors' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The right argument-handling for a reusable CLI is…',
          options: [
            { id: 'a', text: 'argparse with flags and help' },
            { id: 'b', text: 'sys.stdin prompts only' },
            { id: 'c', text: 'Hardcoded globals' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Rate limits exist so one client cannot starve everyone else.',
          options: [
            { id: 't', text: 'True' },
            { id: 'f', text: 'False' },
          ],
          answer: 't',
        },
      ],
    },
  },
]