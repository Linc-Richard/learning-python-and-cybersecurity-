// ============================================================================
// Stage 12 — Automation (module 30)
// ============================================================================

export const stage = {
  number: 12,
  id: 's12',
  slug: 'automation',
  title: 'Automation',
  icon: '⚙️',
  description: 'Make your computer do the boring work: file operations, renaming, backups and scheduled tasks.',
}

export const lessons = [
  {
    id: 'm30-l1-file-and-folder-automation',
    title: 'File and folder automation',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Walk directories with os/pathlib',
      'Filter files by extension',
      'Move and copy files programmatically',
    ],
    content: [
      {
        t: 'p',
        text: 'Automation starts with enumerating what you have: Path(".").glob("*.txt") or os.walk to recurse. Then move/copy with shutil. One script can tidy whole folders.',
      },
      {
        t: 'code',
        code: 'from pathlib import Path\nimport shutil\n\nsrc = Path("downloads")\nfor f in src.glob("*.pdf"):\n    shutil.move(str(f), str(Path("documents") / f.name))\n    print("moved", f.name)',
        output: 'moved a.pdf\nmoved b.pdf',
      },
      {
        t: 'note',
        title: 'pathlib is the modern way',
        text: 'Path() objects compose paths with /, glob with patterns, and read/write files. os.path still works, but pathlib reads cleaner.',
      },
    ],
    syntax: [
      { name: 'glob', code: 'Path("d").glob("*.ext" / "**/*.ext")', desc: 'Match files by pattern' },
      { name: 'move', code: 'shutil.move(src, dst)', desc: 'Move a file' },
      { name: 'copy', code: 'shutil.copy(src, dst)', desc: 'Copy a file' },
    ],
    examples: [
      { code: 'from pathlib import Path\nprint(sorted(p.name for p in Path(".").glob("*.txt")))', output: "['a.txt', 'b.txt']" },
    ],
    commonMistakes: [
      { mistake: 'Moving while iterating and misspelling the destination — data loss.', fix: 'Dry-run first: print what would happen, then act.' },
    ],
    tips: ['Always back up before automated moves until you trust the script with a --dry-run flag.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which converts a path object to match files by pattern?',
        options: [
          { id: 'a', text: '.glob("*.txt")' },
          { id: 'b', text: '.split(".txt")' },
          { id: 'c', text: '.exists()' },
        ],
        answer: 'a',
      },
      {
        type: 'write_code',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Using pathlib, print the names of all .py files in "." using glob and sorted().',
        expected: 'from pathlib import Path\nprint(sorted(p.name for p in Path(".").glob("*.py")))',
        expectedOutput: "['a.py', 'b.py']",
        hint: 'glob("*.py"), take p.name, sort.',
      },
    ],
  },
  {
    id: 'm30-l2-renaming-and-backups',
    title: 'Renaming and backups',
    minutes: 9,
    difficulty: 'intermediate',
    objectives: [
      'Rename batches of files with a pattern',
      'Copy a folder recursively with shutil.copytree',
      'Make timestamped backups',
    ],
    content: [
      {
        t: 'p',
        text: 'Batch-rename loops over files and calls .rename(). Backups are timestamped copytree snapshots: copy the whole tree into backup_2026-09-24/.',
      },
      {
        t: 'code',
        code: 'from pathlib import Path\nimport shutil, datetime\n\nfolder = Path("docs")\nfor p in folder.glob("*.txt"):\n    p.rename(p.with_name(p.stem.upper() + ".txt"))\n\nshutil.copytree(\n    folder,\n    Path(f"backup_{datetime.date.today()}"),\n    dirs_exist_ok=True,\n)',
        output: '',
      },
    ],
    syntax: [
      { name: 'rename', code: 'p.rename(new_path)', desc: 'Rename a file' },
      { name: 'copy tree', code: 'shutil.copytree(src, dst, dirs_exist_ok=True)', desc: 'Recursive backup' },
    ],
    examples: [
      {
        code: 'from pathlib import Path\np = Path("notes.txt")\np.rename(p.with_name("NOTES.txt"))\nprint(p.with_name("NOTES.txt").name)',
        output: 'NOTES.txt',
      },
    ],
    commonMistakes: [
      { mistake: 'Renaming files over existing names → overwrite.', fix: 'Check .exists() before rename.' },
      { mistake: 'Backups without timestamps overwriting earlier ones.', fix: 'datetime.date.today() in the folder name.' },
    ],
    tips: ['Keep the last-known-good backup: keep N backups and prune the oldest.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Which makes a full recursive folder copy?',
        options: [
          { id: 'a', text: 'shutil.copytree(src, dst, dirs_exist_ok=True)' },
          { id: 'b', text: 'shutil.copytree only for one file' },
          { id: 'c', text: 'os.move(src, dst)' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'p.stem.on a path "notes.txt" is…',
        options: [
          { id: 'a', text: '"notes" (name without suffix)' },
          { id: 'b', text: '"txt"' },
          { id: 'c', text: 'The full absolute path' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'm30-l3-scheduled-and-command-automation',
    title: 'Scheduled and command automation',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Run Python scripts from the command line',
      'Accept arguments the easy way',
      'Automate a daily task with a scheduler',
    ],
    content: [
      {
        t: 'p',
        text: 'A script becomes an automation when you can run it repeatedly: python backup.py agenda. On Windows, Task Scheduler; on Unix, cron. Both call your command at a set time.',
      },
      {
        t: 'code',
        code: '# script.py\nimport sys\nprint("backup", sys.argv[1])\n\n# run it\npython script.py nightly',
        output: 'backup nightly',
      },
    ],
    syntax: [
      { name: 'argv', code: 'sys.argv[1]', desc: 'First CLI argument after the script' },
      { name: 'run', code: 'python script.py arg1', desc: 'Invoke with arguments' },
    ],
    examples: [
      { code: 'import sys\nprint(len(sys.argv) - 1, "arguments given")', output: '0 arguments given' },
    ],
    commonMistakes: [
      { mistake: 'Hardcoding paths that break when a scheduler runs the script elsewhere.', fix: 'Derive paths from the script location or pass them as arguments.' },
    ],
    tips: ['Keep scheduled scripts idempotent: running twice must be safe.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'sys.argv contains…',
        options: [
          { id: 'a', text: 'Script name plus command-line arguments as strings' },
          { id: 'b', text: 'Environment variables' },
          { id: 'c', text: 'The current working directory' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Windows ships a scheduler called…',
        options: [
          { id: 'a', text: 'Task Scheduler' },
          { id: 'b', text: 'cron' },
          { id: 'c', text: 'launchd' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'm30',
    slug: 'automation-scripts',
    title: 'Automation Scripts',
    difficulty: 'intermediate',
    description: 'Bulk file operations, renaming, backups and scheduled runs.',
    lessons: ['m30-l1-file-and-folder-automation', 'm30-l2-renaming-and-backups', 'm30-l3-scheduled-and-command-automation'],
    projects: ['s30-file-organizer', 's30-backup-tool', 's30-bulk-renamer'],
    quiz: {
      id: 'quiz-m30',
      xp: 45,
      title: 'Automation quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'pathlib.Path(".").glob("*.png") matches…',
          options: [
            { id: 'a', text: 'All .png files in the current folder' },
            { id: 'b', text: 'Every file everywhere' },
            { id: 'c', text: 'Only directories' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'shutil.move moves…',
          options: [
            { id: 'a', text: 'A file to a new location' },
            { id: 'b', text: 'The interpreter itself' },
            { id: 'c', text: 'A folder in memory' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A safe first version of a destructive automation includes…',
          options: [
            { id: 'a', text: 'A --dry-run flag that only prints' },
            { id: 'b', text: 'Deleting files immediately' },
            { id: 'c', text: 'Random ordering' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'sys.argv is…',
          options: [
            { id: 'a', text: 'The list of command-line arguments' },
            { id: 'b', text: 'System environment variables' },
            { id: 'c', text: 'Installed packages' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'The safest scheduler re-run property is…',
          options: [
            { id: 'a', text: 'Idempotency: running twice is harmless' },
            { id: 'b', text: 'Speed above all' },
            { id: 'c', text: 'Printing everything' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'shutil.copytree(dst, src, dirs_exist_ok=True) copies the src tree into dst.',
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