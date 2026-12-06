// Beginner-friendly explanations for common Python errors.
//
// The original Python error is never hidden — it is shown alongside a plain
// explanation of what it means and how to start fixing it.

const EXPLANATIONS = {
  SyntaxError: {
    title: 'Python cannot understand this line',
    text: 'Something in the spelling or punctuation of the statement is wrong. Common causes: a missing colon after if/for/def, an unclosed quote or parenthesis, or a stray character. Read the line carefully — Python points at the exact spot with a "^^^^" caret.',
  },
  IndentationError: {
    title: 'The indentation is inconsistent',
    text: 'Python uses spaces at the start of a line to group code. Make sure lines inside a block are indented by the same number of spaces and that you did not mix tabs and spaces (the app uses 4 spaces). Check the intented (indented) lines under if/for/while/def.',
  },
  TabError: {
    title: 'Tabs and spaces are mixed',
    text: 'Python refuses to mix tab and space characters inside one block. Use only spaces (preferably 4) everywhere. The editor inserts spaces when you press Tab.',
  },
  NameError: {
    title: 'Python cannot find this name',
    text: 'You are using a variable or function that Python has never seen. Check that it is spelled exactly the same everywhere and that the line that creates it ran before this line. Remember: names are case-sensitive.',
  },
  TypeError: {
    title: 'A value has the wrong type for this operation',
    text: 'You tried to do something a value cannot do, like adding a number to text ("3" + 5) or calling a number as if it were a function. Check which values you are combining and convert them with int(), float() or str() when needed.',
  },
  ValueError: {
    title: 'A value is not what a function expected',
    text: 'The value had the right type but the wrong content, for example int("hello") — "hello" is text, not a number. When reading input, convert it only if the user typed a number. Consider using try/except to handle this gracefully.',
  },
  IndexError: {
    title: 'You asked for an element that does not exist',
    text: 'You used an index that is out of range, like items[5] on a list with only 3 items. Remember indexes start at 0, so the last item of a list is at len(items) - 1.',
  },
  KeyError: {
    title: 'This key is not in the dictionary',
    text: 'You looked up a key with [] or .get() style access but the dictionary does not contain it. Check the spelling of the key, or use the .get(key, default) method to provide a fallback.',
  },
  ZeroDivisionError: {
    title: 'You divided by zero',
    text: 'A division or % operation used 0 as the divisor, which is not allowed in math (or Python). Check that the bottom value cannot become 0, for example by adding an if check or catching the error.',
  },
  AttributeError: {
    title: 'That value has no such method or property',
    text: 'You called a method or attribute that this type of value does not have, for example "hello".append(1) — strings do not have append. Check the object you are working with and the exact method name.',
  },
  FileNotFoundError: {
    title: 'No file with that name',
    text: 'open() could not find the file you named. Check the spelling and the path. The service runs code in an empty temporary folder, so files from a previous run are not kept — the file must be created by the program itself.',
  },
  ImportError: {
    title: 'A module could not be imported',
    text: 'The import name is wrong or the module is not installed. Only Python’s standard library is guaranteed to exist offline. Check the spelling, or reorder so that files you define yourself are in the right place.',
  },
  ModuleNotFoundError: {
    title: 'No module with that name',
    text: 'Python could not find the module you asked to import. Standard-library modules are always there; third-party ones are not installed for this local service.',
  },
  OverflowError: {
    title: 'The number got too large for this operation',
    text: 'A calculation produced a value too big to store, often in math like int(10 ** 1000). Realistic numbers are usually fine — double-check that you are not accidentally making a tiny number into a huge power.',
  },
  RecursionError: {
    title: 'A function kept calling itself too deeply',
    text: 'Your recursive function does not have a working stopping condition (or keeps restarting without reaching the base case). Make sure the recursion reduces the problem each step and has an if that returns without calling itself.',
  },
  EOFError: {
    title: 'input() ran out of input',
    text: 'Your program called input() more times than the input panel provided lines. Either provide input for every input() call, or read fewer lines.',
  },
  UnboundLocalError: {
    title: 'A variable is used before it exists in this function',
    text: 'Python thinks the variable is a "local" variable of the function, but the line that gives it a value runs AFTER the line that uses it (or never runs). Move the assignment before the use, or pass the value in as a parameter.',
  },
  PermissionError: {
    title: 'Python cannot access that file or folder',
    text: 'The file or folder exists but Python is not allowed to read or write it, or it is a folder and you tried to open it as a file. Check the path and permissions, and close the file in other programs when you write to it.',
  },
  OSError: {
    title: 'The operating system refused an operation',
    text: 'Something went wrong outside of Python itself — commonly a file path that does not exist, a folder used as a file, or a permission problem. Check the exact name and path you handed to the function.',
  },
  StopIteration: {
    title: 'Something asked for one more value than a stream had',
    text: 'An iterator that had nothing left was asked for its next value. This usually means a loop or next() call ran too many times, or an unpacking expected more values than the iterator produced.',
  },
  AssertionError: {
    title: 'An assert check failed',
    text: 'The code used assert (a built-in sanity check) and the condition was False. Read the assert message — it tells you which assumption about your data was wrong.',
  },
  FloatingPointError: {
    title: 'A floating-point calculation went wrong',
    text: 'Python’s standard floating-point math failed in an unexpected way. This is rare — it usually points to a division or calculation producing a value that is not a real number.',
  },
}

const TIMEOUT_KIND = { title: 'The program took too long', text: 'Execution was stopped because the program ran longer than the time limit. An input() call waiting for input that was never provided, or a loop that never ends (while True with no way out) are the usual causes.' }
const CONNECTION_KIND = {
  title: 'The Python execution service is not connected',
  text: 'Python did not run at all — the program never reached your code. Start the local service (python_service\\start_python_service.bat) and check the connection in Settings.',
}

const TIMEOUT_MARKERS = ['timed out after']
const CONNECTION_MARKERS = ['could not reach', 'not connected', 'execution service is not']

export function isTimeout(stderr) {
  if (!stderr) return false
  const lower = String(stderr).toLowerCase()
  return TIMEOUT_MARKERS.some((marker) => lower.includes(marker))
}

export function isConnectionError(stderr) {
  if (!stderr) return false
  const lower = String(stderr).toLowerCase()
  return CONNECTION_MARKERS.some((marker) => lower.includes(marker))
}

/**
 * Pull the last "Kind: message" line out of a Python traceback.
 * Returns null when nothing matches (e.g. stderr from the service itself).
 */
function extractErrorLine(stderr) {
  const lines = String(stderr || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  for (let i = lines.length - 1; i >= 0; i--) {
    const match = lines[i].match(/^([A-Za-z_][\w.]*Error):\s*(.+)$/)
    if (match) return { kind: match[1], message: match[2], line: lines[i] }
  }
  return null
}

/**
 * Explain a Python stderr output.
 * @param {string} stderr raw stderr from the execution service
 * @returns {{ kind: string, title: string, text: string, original: string } | null}
 */
export function explainPythonError(stderr) {
  const found = extractErrorLine(stderr)
  if (!found) return null

  const entry = EXPLANATIONS[found.kind]
  return {
    kind: found.kind,
    title: entry ? entry.title : 'The program raised an error',
    text: entry
      ? entry.text
      : 'The program printed an error of a kind we do not have a custom explanation for yet. Read the message below and fix the cause it names.',
    original: found.line,
  }
}

/**
 * Descriptive entry for a special/known error kind, including synthetic
 * kinds this app itself produces (Timeout, ConnectionError).
 */
export function errorKindEntry(kind) {
  if (kind === 'Timeout') return TIMEOUT_KIND
  if (kind === 'ConnectionError') return CONNECTION_KIND
  return EXPLANATIONS[kind] || null
}

export { extractErrorLine }

export default explainPythonError