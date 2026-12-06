// Data Analysis Academy — career paths.
//
// Each path names the data roadmap stages that matter most (ids from
// src/data/dataacad/roadmap.js) plus academy projects (by project id from
// src/data/projects/data.js) that map to that role.

export const DATA_CAREERS = [
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    short: 'Turn tables into answers',
    summary:
      'Data analysts load, clean, explore and summarize tables, then explain findings with descriptions and charts. This academy maps to that role with the files/CSV/JSON, Pandas, cleaning, exploration, visualization and statistics stages.',
    skills: [
      'Reading and cleaning tabular data',
      'Filtering, grouping and summarizing',
      'Descriptive statistics',
      'Clear charts and honest reporting',
    ],
    roadmap: [
      'data-structures',
      'files-csv-json',
      'pandas',
      'data-cleaning',
      'data-exploration',
      'visualization',
      'statistics',
      'data-labs',
    ],
    projects: [
      'dt-student-results-report',
      'dt-csv-stats-tool',
      'dt-weather-analyzer',
      'dt-sales-dashboard',
      'dt-data-cleaning-pipeline',
    ],
  },
  {
    id: 'data-developer',
    title: 'Data / Analytics Developer',
    short: 'Build tools that crunch data',
    summary:
      'Analytics developers write the Python that imports, processes and repackages data: analyzers, converters, cleaning pipelines and simple dashboards. The NumPy, Pandas and automation-heavy projects in this academy build exactly those skills.',
    skills: [
      'NumPy-style vectorized thinking',
      'Pandas pipelines for import and reshape',
      'CSV/JSON handling and export',
      'Reusable, tested analytics tooling',
    ],
    roadmap: [
      'data-structures',
      'files-csv-json',
      'numpy',
      'pandas',
      'data-cleaning',
      'visualization',
      'data-labs',
    ],
    projects: [
      'dt-expense-analyzer',
      'dt-sales-dashboard',
      'dt-population-explorer',
      'dt-multi-dataset-toolkit',
      'dt-viz-dashboard',
      'dt-data-analytics-suite',
    ],
  },
]

export function dataCareerById(id) {
  return DATA_CAREERS.find((career) => career.id === id) || null
}