// Data Analysis Academy — learning roadmap.
//
// Follows the ten-step path: Python -> Data Structures -> Files/CSV/JSON ->
// NumPy -> Pandas -> Data Cleaning -> Data Exploration -> Visualization ->
// Statistics -> Labs. `source` drives progress like the other academies.

export const DATA_ROADMAP_STAGES = [
  {
    number: 1,
    id: 'py-foundations',
    title: 'Python Foundations',
    description: 'Core Python: variables, types, control flow, functions and data structures — the base for all data work.',
    source: { type: 'curriculum', levels: [1, 2] },
  },
  {
    number: 2,
    id: 'data-structures',
    title: 'Data Structures for Data',
    description: 'Lists, dictionaries, tuples and sets the way a data analyst actually uses them.',
    source: { type: 'lessons', stage: 2 },
  },
  {
    number: 3,
    id: 'files-csv-json',
    title: 'Files, CSV & JSON',
    description: 'Reading and writing text files, CSV tables and JSON documents from Python.',
    source: { type: 'lessons', stage: 3 },
  },
  {
    number: 4,
    id: 'numpy',
    title: 'NumPy Concepts',
    description: 'Arrays, dimensions, indexing, slicing and vectorized math — fast numeric work in pure Python concepts.',
    source: { type: 'lessons', stage: 4 },
  },
  {
    number: 5,
    id: 'pandas',
    title: 'Pandas',
    description: 'Series and DataFrames: loading, selecting, filtering, sorting, grouping, missing values, merging and exporting.',
    source: { type: 'lessons', stage: 5 },
  },
  {
    number: 6,
    id: 'data-cleaning',
    title: 'Data Cleaning',
    description: 'Missing values, duplicates, wrong types, inconsistent values, invalid records and the concept of outliers.',
    source: { type: 'lessons', stage: 6 },
  },
  {
    number: 7,
    id: 'data-exploration',
    title: 'Data Exploration',
    description: 'describe(), central values, spread, distributions, correlations and the difference between observation and causation.',
    source: { type: 'lessons', stage: 7 },
  },
  {
    number: 8,
    id: 'visualization',
    title: 'Data Visualization',
    description: 'Line, bar, histogram, scatter, pie and box charts — axes, labels, legends, titles and reading graphs honestly.',
    source: { type: 'lessons', stage: 8 },
  },
  {
    number: 9,
    id: 'statistics',
    title: 'Statistics Fundamentals',
    description: 'Mean, median, mode, range, variance, standard deviation, probability basics, distributions, correlation and sampling.',
    source: { type: 'lessons', stage: 9 },
  },
  {
    number: 10,
    id: 'data-labs',
    title: 'Data Labs',
    description: 'Hands-on local practice: reading tables, filtering, grouping, cleaning and interpreting numbers on bundled datasets.',
    source: { type: 'labs' },
  },
]

export function dataRoadmapStageByNumber(number) {
  return DATA_ROADMAP_STAGES.find((s) => s.number === number) || null
}