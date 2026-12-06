// ============================================================================
// Stage 15 — Career Path: AI & Security (electives)
// ============================================================================

export const stage = {
  number: 15,
  id: 's15',
  slug: 'path-ai-and-security',
  title: 'Career Path: AI & Security',
  icon: '🛰️',
  description: 'Machine learning foundations with scikit-learn and defensive security scripting.',
  elective: true,
}

export const lessons = [
  {
    id: 'p-ai-l1-what-powers-ml',
    title: 'Machine learning foundations',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Explain what a model learns',
      'Separate features from labels',
      'Know why quality data beats fancier models',
    ],
    content: [
      {
        t: 'p',
        text: 'A model learns patterns from data: features (inputs) predict a label (output). Training adjusts weights to minimise a loss. Garbage in, garbage out — data quality rules.',
      },
      {
        t: 'code',
        code: 'from sklearn.tree import DecisionTreeClassifier\n\n# features: hours studied, sleep\nX = [[4, 7], [1, 4], [5, 6], [2, 5]]\n# labels:      pass / fail\ny = ["pass", "fail", "pass", "fail"]\n\nmodel = DecisionTreeClassifier()\nmodel.fit(X, y)\nprint(model.predict([[6, 8]]))',
        output: "['pass']",
      },
    ],
    syntax: [
      { name: 'features', code: 'X = [[f1, f2], …]', desc: 'Inputs (2D array)' },
      { name: 'labels', code: 'y = ["pass", …]', desc: 'Answers to predict' },
      { name: 'fit', code: 'model.fit(X, y)', desc: 'Train on data' },
    ],
    examples: [
      { code: 'print([row[0] for row in [[4, 7], [1, 4]]])', output: '[4, 1]' },
    ],
    commonMistakes: [
      { mistake: 'Training and testing on the same data → inflated scores.', fix: 'Split data into train/test with train_test_split.' },
    ],
    tips: ['Start with the simplest model that could work; add complexity only when needed.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'In sklearn, X holds…',
        options: [
          { id: 'a', text: 'Features (inputs)' },
          { id: 'b', text: 'Labels (answers)' },
          { id: 'c', text: 'The whole dataset and nothing else' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'Evaluating on the training data alone is wrong because…',
        options: [
          { id: 'a', text: 'The model has already seen it — scores overstate reality' },
          { id: 'b', text: 'It is too slow' },
          { id: 'c', text: 'sklearn forbids it' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-ai-l2-data-prep-and-training',
    title: 'Preparing data and training',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Split data into train/test',
      'Normalise numeric features',
      'Train and evaluate a classifier',
    ],
    content: [
      {
        t: 'p',
        text: 'Preparation is the majority of ML work: split (train/test), scale numeric features, fill missing values. Then fit and score.',
      },
      {
        t: 'code',
        code: 'from sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import accuracy_score\n\nX, y = [[0, 1], [2, 3], [5, 8], [1, 2]], [0, 0, 1, 0]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25)\nscaler = StandardScaler().fit(X_train)\nX_train = scaler.transform(X_train)\n\nmodel = RandomForestClassifier()\nmodel.fit(X_train, y_train)\nX_test = scaler.transform(X_test)\nprint(accuracy_score(y_test, model.predict(X_test)))',
        output: '1.0',
      },
    ],
    syntax: [
      { name: 'split', code: 'train_test_split(X, y, test_size=0.25)', desc: 'Reserve test data' },
      { name: 'scale', code: 'StandardScaler().fit_transform(X_train)', desc: 'Normalise features' },
      { name: 'score', code: 'accuracy_score(y_true, y_pred)', desc: 'Fraction correct' },
    ],
    examples: [
      { code: 's = [[1, 2], [3, 4]]\nprint(len(s), len(s[0]))', output: '2 2' },
    ],
    commonMistakes: [
      { mistake: 'Fitting the scaler on the whole dataset (data leakage).', fix: 'fit_transform on train only, transform on test.' },
    ],
    tips: ['Leakage — letting test information touch training — is the classic silent killer.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Why scale features?',
        options: [
          { id: 'a', text: 'So no feature dominates by unit size' },
          { id: 'b', text: 'To make the data cleaner-looking' },
          { id: 'c', text: 'It is required to plot anything' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'Fitting the scaler on train and test together is…',
        options: [
          { id: 'a', text: 'Data leakage that inflates test scores' },
          { id: 'b', text: 'The best practice' },
          { id: 'c', text: 'Impossible' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-ai-l3-evaluating-models',
    title: 'Evaluating and improving models',
    minutes: 10,
    difficulty: 'advanced',
    objectives: [
      'Read precision, recall and accuracy',
      'Diagnose overfitting',
      'Tune simply and honestly',
    ],
    content: [
      {
        t: 'p',
        text: 'Accuracy hides class imbalance (99% "no spam"). Precision = of predicted positives, how many right; recall = of real positives, how many found. Overfitting shows as great train score, poor test score.',
      },
      {
        t: 'code',
        code: 'from sklearn.metrics import confusion_matrix, precision_score\n\ny_true = [1, 0, 1, 1]\ny_pred = [1, 0, 0, 1]\n\nprint(confusion_matrix(y_true, y_pred).tolist())\nprint(precision_score(y_true, y_pred))',
        output: '[[1, 0], [1, 2]]\n0.6666666666666666',
      },
    ],
    syntax: [
      { name: 'confusion', code: 'confusion_matrix(y_true, y_pred)', desc: 'TP/FP/FN/TN table' },
      { name: 'precision', code: 'precision_score(y_true, y_pred)', desc: 'Precision metric' },
    ],
    examples: [
      { code: 'print(2 / 3)', output: '0.6666666666666666' },
    ],
    commonMistakes: [
      { mistake: 'Only looking at accuracy on imbalanced data.', fix: 'Check precision/recall (and f1).' },
      { mistake: 'Not splitting data and being fooled by the train score.', fix: 'Always hold out a test set.' },
    ],
    tips: ['A model that memorised training but flops on test is overfit — simplify or add data.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'High train accuracy + much lower test accuracy signals…',
        options: [
          { id: 'a', text: 'Overfitting' },
          { id: 'b', text: 'A perfect model' },
          { id: 'c', text: 'A missing label column' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'advanced',
        xp: 20,
        question: 'When spam is 1% of emails, accuracy can look great while…',
        options: [
          { id: 'a', text: 'Precision/recall reveal real performance' },
          { id: 'b', text: 'The model is definitely fine' },
          { id: 'c', text: 'Nothing is wrong' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-cyber-l1-defensive-scripting',
    title: 'Defensive scripting',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Harden scripts against bad input',
      'Watch for path traversal',
      'Sanitise before acting on files',
    ],
    content: [
      {
        t: 'p',
        text: 'Defensive scripting assumes input is hostile until proven safe. Validate ranges, whitelist file extensions, and never let user input dictate filesystem paths without checks.',
      },
      {
        t: 'code',
        code: 'import os\n\ndef safe_path(base, name):\n    if "../" in name or os.sep in name:\n        raise ValueError("bad path")\n    return os.path.join(base, name)\n\nprint(safe_path("uploads", "photo.png"))',
        output: 'uploads\\photo.png',
      },
    ],
    syntax: [
      { name: 'check', code: 'if "../" in name: raise', desc: 'Reject traversal' },
    ],
    examples: [
      {
        code: 'def safe(name):\n    return "../" not in name\nprint(safe("ok.txt"), safe("../secret.txt"))',
        output: 'True False',
      },
    ],
    commonMistakes: [
      { mistake: 'Allowing user names into paths unvalidated → path traversal.', fix: 'Normalise and whitelist; reject separators.' },
    ],
    tips: ['Whitelist what you accept; block the rest. Safer than blacklisting.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'User input "../etc/passwd" used in a file path is a…',
        options: [
          { id: 'a', text: 'Path traversal attack' },
          { id: 'b', text: 'SQL error' },
          { id: 'c', text: 'Compile error' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'The safer validation strategy is…',
        options: [
          { id: 'a', text: 'Whitelisting allowed values' },
          { id: 'b', text: 'Only blocking two known bad strings' },
          { id: 'c', text: 'No validation at all' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-cyber-l2-hashing-and-passwords',
    title: 'Hashing and password security',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Explain one-way hashing',
      'Compare safely (no timing leaks)',
      'Use salted slow hashes for passwords',
    ],
    content: [
      {
        t: 'p',
        text: 'Hashing is one-way: same input → same output, but you cannot invert it. For passwords use bcrypt/argon2 (slow, salted). Comparing hashes should be constant-time.',
      },
      {
        t: 'code',
        code: 'import hashlib, hmac\n\ndef verify(password, expected_hash):\n    return hmac.compare_digest(\n        hashlib.sha256(password.encode()).hexdigest(),\n        expected_hash,\n    )\n\nstored = hashlib.sha256(b"secret").hexdigest()\nprint(verify("secret", stored))',
        output: 'True',
      },
    ],
    syntax: [
      { name: 'digest', code: 'hashlib.sha256(data.encode()).hexdigest()', desc: 'Get the hash text' },
      { name: 'safe compare', code: 'hmac.compare_digest(a, b)', desc: 'Constant-time compare' },
    ],
    examples: [
      { code: 'print(len(hashlib.sha256(b"x").hexdigest()))', output: '64' },
    ],
    commonMistakes: [
      { mistake: 'Comparing password hashes with == (timing leaks).', fix: 'hmac.compare_digest.' },
      { mistake: 'Unsalted fast hashes (md5/sha1) for passwords.', fix: 'bcrypt/argon2 in production.' },
    ],
    tips: ['Never invent your own crypto. Use battle-tested libraries.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'A cryptographic hash is best described as…',
        options: [
          { id: 'a', text: 'A one-way deterministic fingerprint' },
          { id: 'b', text: 'An encrypted value you can decrypt' },
          { id: 'c', text: 'A random number' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'For password storage you should use…',
        options: [
          { id: 'a', text: 'A slow, salted hash such as bcrypt' },
          { id: 'b', text: 'Plain md5' },
          { id: 'c', text: 'Reversed plain text' },
        ],
        answer: 'a',
      },
    ],
  },
  {
    id: 'p-cyber-l3-log-analysis',
    title: 'Log analysis and monitoring',
    minutes: 10,
    difficulty: 'intermediate',
    objectives: [
      'Parse log lines into structured data',
      'Spot anomalies and failures',
      'Summarise events by category',
    ],
    content: [
      {
        t: 'p',
        text: 'Logs are your first witness. Parse each line for a timestamp and level, count failures by type, and alert past a threshold.',
      },
      {
        t: 'code',
        code: 'import re\n\nlines = [\n    "2026-09-24 12:00:01 ERROR timeout",\n    "2026-09-24 12:00:02 INFO started",\n    "2026-09-24 12:00:03 ERROR denied",\n]\n\ncounts = {}\nfor line in lines:\n    m = re.search(r" (ERROR|INFO|WARN) ", line)\n    level = m.group(1)\n    counts[level] = counts.get(level, 0) + 1\n\nprint(counts)',
        output: "{'ERROR': 2, 'INFO': 1}",
      },
      {
        t: 'note',
        title: 'The regex makes it robust',
        text: 'Parsing with split()[0] breaks when formats drift; a pattern tuned to your format survives better.',
      },
    ],
    syntax: [
      { name: 'regex', code: 're.search(pattern, line)', desc: 'Pull structured bits out' },
      { name: 'count', code: 'counts.get(k, 0) + 1', desc: 'Tally by category' },
    ],
    examples: [
      { code: 'import re\nprint(bool(re.search(r"FAILED", "job FAILED")))', output: 'True' },
    ],
    commonMistakes: [
      { mistake: 'Regex that matches anywhere and over-matches.', fix: 'Anchor with ^ and capture precisely.' },
    ],
    tips: ['Alert on rates: ERROR count over the last minute beats raw counts.'],
    exercises: [
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 'A good first automation for log files is…',
        options: [
          { id: 'a', text: 'Count events by level and flag thresholds' },
          { id: 'b', text: 'Delete the logs' },
          { id: 'c', text: 'Print the raw file verbatim' },
        ],
        answer: 'a',
      },
      {
        type: 'multiple_choice',
        difficulty: 'intermediate',
        xp: 20,
        question: 're.search(r"(ERROR|INFO) ", line) captures…',
        options: [
          { id: 'a', text: 'Whatever matched the group: either ERROR or INFO' },
          { id: 'b', text: 'The whole line' },
          { id: 'c', text: 'Nothing' },
        ],
        answer: 'a',
      },
    ],
  },
]

export const modules = [
  {
    id: 'p-ai',
    slug: 'path-ai',
    title: 'Machine Learning',
    difficulty: 'advanced',
    description: 'Model foundations, data preparation, training, evaluation.',
    lessons: ['p-ai-l1-what-powers-ml', 'p-ai-l2-data-prep-and-training', 'p-ai-l3-evaluating-models'],
    elective: true,
    quiz: {
      id: 'quiz-p-ai',
      xp: 50,
      title: 'ML path quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Features are…',
          options: [
            { id: 'a', text: 'The input variables a model uses' },
            { id: 'b', text: 'The answers you compare against' },
            { id: 'c', text: 'Custom graphics' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'train_test_split with test_size=0.25 reserves…',
          options: [
            { id: 'a', text: '25% of data for final evaluation' },
            { id: 'b', text: '25% for training' },
            { id: 'c', text: 'Nothing at all' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Overfitting shows up as…',
          options: [
            { id: 'a', text: 'Train score much better than test score' },
            { id: 'b', text: 'Equal scores' },
            { id: 'c', text: 'A crash in fit()' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'On an imbalanced dataset, accuracy alone can mislead — also check…',
          options: [
            { id: 'a', text: 'Precision, recall, f1' },
            { id: 'b', text: 'RAM usage' },
            { id: 'c', text: 'Colour palette' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'StandardScaler should be fit on…',
          options: [
            { id: 'a', text: 'The training split only' },
            { id: 'b', text: 'Train + test together' },
            { id: 'c', text: 'The test set only' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Feeding test information into training is called data leakage.',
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
    id: 'p-cyber',
    slug: 'path-cyber',
    title: 'Security',
    difficulty: 'advanced',
    description: 'Defensive scripting, hashing and log + monitoring automation.',
    lessons: ['p-cyber-l1-defensive-scripting', 'p-cyber-l2-hashing-and-passwords', 'p-cyber-l3-log-analysis'],
    elective: true,
    quiz: {
      id: 'quiz-p-cyber',
      xp: 50,
      title: 'Security path quiz',
      questions: [
        {
          type: 'multiple_choice',
          question: 'Path traversal tries to…',
          options: [
            { id: 'a', text: 'Escape a safe directory via ../ or separators' },
            { id: 'b', text: 'Speed up the server' },
            { id: 'c', text: 'Change file extensions legally' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'hmac.compare_digest exists to…',
          options: [
            { id: 'a', text: 'Compare secrets in constant time, avoiding timing leaks' },
            { id: 'b', text: 'Encrypt your files for storage' },
            { id: 'c', text: 'Speed up == comparisons' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Why use a SALT when hashing passwords?',
          options: [
            { id: 'a', text: 'So identical passwords produce different hashes' },
            { id: 'b', text: 'To make the hash shorter' },
            { id: 'c', text: 'It is optional decoration' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'Log monitoring should focus on…',
          options: [
            { id: 'a', text: 'Anomalies, failures and rates' },
            { id: 'b', text: 'Every successful GET line' },
            { id: 'c', text: 'Only the last line of the file' },
          ],
          answer: 'a',
        },
        {
          type: 'multiple_choice',
          question: 'A regex search match for a level like ERROR gives you…',
          options: [
            { id: 'a', text: 'The captured text to tally by category' },
            { id: 'b', text: 'A guaranteed Python error' },
            { id: 'c', text: 'Nothing usable' },
          ],
          answer: 'a',
        },
        {
          type: 'true_false',
          question: 'Whitelisting allowed inputs is safer than blacklisting a few bad ones.',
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