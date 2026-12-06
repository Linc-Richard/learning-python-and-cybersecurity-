// Data Analysis Academy — bundled synthetic datasets.
//
// Everything here is generated practice data so the academy works fully
// offline. Each dataset is exposed as an array of row objects (for the Data
// Explorer and JS analysis) and as CSV text (so it can be imported into the
// explorer the same way a real file would be).

const bake = (headers, rows) => {
  const text = [headers.join(',')].concat(rows.map((r) => headers.map((h) => String(r[h])).join(','))).join('\n')
  return { headers, rows, csv: text }
}

export const DATA_DATASETS = [
  bake(
    ['name', 'math', 'reading', 'science', 'total'],
    [
      { name: 'Ada', math: 92, reading: 88, science: 95, total: 275 },
      { name: 'Bob', math: 74, reading: 80, science: 77, total: 231 },
      { name: 'Clara', math: 88, reading: 91, science: 85, total: 264 },
      { name: 'Diego', math: 65, reading: 58, science: 62, total: 185 },
      { name: 'Elena', math: 96, reading: 93, science: 98, total: 287 },
      { name: 'Farid', math: 81, reading: 76, science: 79, total: 236 },
      { name: 'Gina', math: 70, reading: 72, science: 68, total: 210 },
      { name: 'Hassan', math: 89, reading: 84, science: 90, total: 263 },
      { name: 'Ivy', math: 58, reading: 66, science: 60, total: 184 },
      { name: 'Jonas', math: 77, reading: 82, science: 74, total: 233 },
      { name: 'Kira', math: 94, reading: 90, science: 92, total: 276 },
      { name: 'Luis', math: 63, reading: 60, science: 66, total: 189 },
    ],
  ),
  bake(
    ['month', 'product', 'units', 'revenue'],
    [
      { month: 'Jan', product: 'Planner', units: 120, revenue: 1800 },
      { month: 'Jan', product: 'Sticker', units: 300, revenue: 450 },
      { month: 'Feb', product: 'Planner', units: 135, revenue: 2025 },
      { month: 'Feb', product: 'Sticker', units: 280, revenue: 420 },
      { month: 'Mar', product: 'Planner', units: 150, revenue: 2250 },
      { month: 'Mar', product: 'Sticker', units: 320, revenue: 480 },
      { month: 'Apr', product: 'Planner', units: 142, revenue: 2130 },
      { month: 'Apr', product: 'Sticker', units: 350, revenue: 525 },
      { month: 'May', product: 'Planner', units: 168, revenue: 2520 },
      { month: 'May', product: 'Sticker', units: 400, revenue: 600 },
      { month: 'Jun', product: 'Planner', units: 180, revenue: 2700 },
      { month: 'Jun', product: 'Sticker', units: 410, revenue: 615 },
    ],
  ),
  bake(
    ['city', 'high', 'low', 'rain_mm'],
    [
      { city: 'North', high: 21, low: 12, rain_mm: 42 },
      { city: 'South', high: 27, low: 18, rain_mm: 8 },
      { city: 'East', high: 19, low: 9, rain_mm: 65 },
      { city: 'West', high: 24, low: 15, rain_mm: 20 },
      { city: 'Center', high: 26, low: 17, rain_mm: 12 },
      { city: 'Valley', high: 30, low: 20, rain_mm: 3 },
      { city: 'Coast', high: 22, low: 14, rain_mm: 35 },
      { city: 'Ridge', high: 17, low: 7, rain_mm: 80 },
    ],
  ),
  bake(
    ['id', 'name', 'department', 'years', 'score'],
    [
      { id: 1, name: 'Ari', department: 'Sales', years: 3, score: 78 },
      { id: 2, name: 'Bea', department: 'Support', years: 2, score: 85 },
      { id: 3, name: 'Cid', department: 'Sales', years: 4, score: 81 },
      { id: 4, name: 'Dee', department: 'Support', years: 1, score: 70 },
      { id: 5, name: 'Eli', department: 'Engineering', years: 5, score: 92 },
      { id: 6, name: 'Fay', department: 'Engineering', years: 3, score: 88 },
      { id: 7, name: 'Gil', department: 'Sales', years: 2, score: 74 },
      { id: 8, name: 'Had', department: 'Support', years: 3, score: 80 },
      { id: 9, name: 'Ira', department: 'Engineering', years: 6, score: 95 },
      { id: 10, name: 'Jan', department: 'Sales', years: 1, score: 66 },
    ],
  ),
  bake(
    ['day', 'category', 'amount'],
    [
      { day: 'Mon', category: 'Coffee', amount: 4.5 },
      { day: 'Mon', category: 'Lunch', amount: 12 },
      { day: 'Tue', category: 'Coffee', amount: 4.5 },
      { day: 'Tue', category: 'Lunch', amount: 9.5 },
      { day: 'Wed', category: 'Coffee', amount: 5 },
      { day: 'Wed', category: 'Lunch', amount: 11 },
      { day: 'Thu', category: 'Coffee', amount: 4 },
      { day: 'Thu', category: 'Lunch', amount: 14 },
      { day: 'Fri', category: 'Coffee', amount: 4.5 },
      { day: 'Fri', category: 'Lunch', amount: 10 },
      { day: 'Sat', category: 'Games', amount: 20 },
      { day: 'Sun', category: 'Coffee', amount: 6 },
    ],
  ),
]

export function datasetById(id) {
  return DATA_DATASETS.find((d, index) => (d.id || `dataset-${index + 1}`) === id) || null
}

// attach stable ids
DATA_DATASETS.forEach((dataset, index) => {
  dataset.id = dataset.id || `dt-dataset-${index + 1}`
})

/** Parse CSV text into { headers, rows } — trimmed, header from line 1. */
export function parseCsv(text) {
  const lines = String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
  if (lines.length < 2) return { headers: [], rows: [] }
  const headers = lines[0].split(',').map((h) => h.trim())
  const rows = lines.slice(1).map((line) => {
    const cells = line.split(',')
    const row = {}
    headers.forEach((h, i) => {
      row[h] = cells[i] !== undefined ? cells[i].trim() : ''
    })
    return row
  })
  return { headers, rows }
}

export default {
  DATA_DATASETS,
  datasetById,
  parseCsv,
}