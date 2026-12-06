// Data Explorer — the hands-on tab of the Data Analysis Academy.
//
// Lets the learner inspect bundled synthetic datasets or upload their own CSV
// file. Everything runs in-browser: table preview, column filters, summary
// statistics from statistics.js, a simple bar-bucket chart and CSV export via
// Blob. No network calls, no Python required.

import { useMemo, useState } from 'react'
import { DATA_DATASETS, datasetById, parseCsv } from '../../data/dataacad/index'
import {
  asNumbers,
  countNonEmpty,
  mean,
  median,
  mode,
  minValue,
  maxValue,
  range,
  stdDev,
  sampleStdDev,
  bucketize,
} from '../../data/dataacad/statistics'

function downloadCsv(headers, rows, name) {
  const text = [headers.join(',')]
    .concat(rows.map((row) => headers.map((h) => String(row[h] == null ? '' : row[h])).join(',')))
    .join('\n')
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name || 'explorer_export.csv'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export default function DataExplorer({ initialDatasetId }) {
  const [datasetId, setDatasetId] = useState(() => initialDatasetId || null)
  const [upload, setUpload] = useState(null)
  const [filterColumn, setFilterColumn] = useState('')
  const [filterQuery, setFilterQuery] = useState('')
  const [statsColumn, setStatsColumn] = useState('')

  const bundled = datasetById(datasetId || DATA_DATASETS[0].id)

  const source = upload
    ? { headers: upload.headers, rows: upload.rows, name: upload.name }
    : bundled
      ? { headers: bundled.headers, rows: bundled.rows, name: bundled.id }
      : { headers: [], rows: [], name: '' }

  const headers = source.headers
  const rows = source.rows

  const numericColumns = useMemo(() => {
    return headers.filter((h) => asNumbers(rows.map((r) => r[h])).length > 0)
  }, [headers, rows])

  const filteredRows = useMemo(() => {
    const query = filterQuery.trim().toLowerCase()
    if (!filterColumn || !query) return rows
    return rows.filter((row) => String(row[filterColumn] == null ? '' : row[filterColumn]).toLowerCase().includes(query))
  }, [rows, filterColumn, filterQuery])

  const statsCol = numericColumns.includes(statsColumn) ? statsColumn : numericColumns[0] || ''
  const statsValues = statsCol ? filteredRows.map((r) => r[statsCol]) : []

  function onFile(event) {
    const file = event.target.files && event.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseCsv(String(reader.result || ''))
      if (parsed.headers.length >= 2 && parsed.rows.length > 0) {
        setUpload({ headers: parsed.headers, rows: parsed.rows, name: file.name })
        setDatasetId(null)
        setFilterColumn('')
        setFilterQuery('')
        setStatsColumn('')
      }
    }
    reader.readAsText(file)
  }

  const buckets = statsCol ? bucketize(statsValues, 6) : []
  const bucketMax = buckets.reduce((acc, b) => Math.max(acc, b.count), 0)

  return (
    <section className="de-explorer">
      <p className="muted">
        Explore bundled synthetic tables or upload your own CSV. Every calculation runs in
        your browser — row counts, filters, stats and charts work offline.
      </p>

      <div className="de-controls">
        <label className="de-control">
          <span className="de-control-label">Dataset</span>
          <select
            className="input input--select"
            value={upload ? '' : datasetId || DATA_DATASETS[0].id}
            onChange={(e) => {
              setDatasetId(e.target.value || DATA_DATASETS[0].id)
              setUpload(null)
              setFilterColumn('')
              setFilterQuery('')
              setStatsColumn('')
            }}
          >
            {DATA_DATASETS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id} ({d.headers[0]} table)
              </option>
            ))}
            {upload && <option value="">{upload.name} (uploaded)</option>}
          </select>
        </label>

        <label className="de-control">
          <span className="de-control-label">Or upload a CSV</span>
          <input type="file" accept=".csv,text/csv" className="de-file" onChange={onFile} />
        </label>
      </div>

      <div className="de-summary">
        <span className="stat-chip">{rows.length} rows</span>
        <span className="stat-chip">{headers.length} columns</span>
        {upload && <span className="stat-chip">{upload.name}</span>}
        {!upload && <span className="stat-chip">bundled dataset</span>}
      </div>

      <div className="de-controls de-controls--inline">
        <label className="de-control">
          <span className="de-control-label">Filter by column</span>
          <select
            className="input input--select"
            value={filterColumn}
            onChange={(e) => setFilterColumn(e.target.value)}
          >
            <option value="">None</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </label>
        <label className="de-control de-control--grow">
          <span className="de-control-label">Contains text</span>
          <input
            type="text"
            className="input"
            value={filterQuery}
            placeholder="e.g. Planner, Coffee, Sales"
            onChange={(e) => setFilterQuery(e.target.value)}
          />
        </label>
        {(filterColumn || filterQuery) && (
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => {
              setFilterColumn('')
              setFilterQuery('')
            }}
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="de-table-wrap">
        {headers.length > 0 ? (
          <table className="de-table">
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.slice(0, 50).map((row, i) => (
                <tr key={i}>
                  {headers.map((h) => (
                    <td key={h}>{String(row[h] == null ? '' : row[h])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">Upload a CSV to see its rows here.</p>
        )}
        <p className="de-table-foot muted">
          Showing {Math.min(50, filteredRows.length)} of {filteredRows.length} rows
          {filteredRows.length !== rows.length && ' (filtered)'}
        </p>
      </div>

      {numericColumns.length > 0 && (
        <div className="de-stats">
          <label className="de-control">
            <span className="de-control-label">Summary statistics for</span>
            <select
              className="input input--select"
              value={statsCol}
              onChange={(e) => setStatsColumn(e.target.value)}
            >
              {numericColumns.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>

          <div className="de-stat-grid">
            <div className="de-stat"><span className="de-stat-label">count</span><span className="de-stat-value mono">{countNonEmpty(statsValues)}</span></div>
            <div className="de-stat"><span className="de-stat-label">mean</span><span className="de-stat-value mono">{fmt(mean(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">median</span><span className="de-stat-value mono">{fmt(median(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">mode</span><span className="de-stat-value mono">{fmtList(mode(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">min</span><span className="de-stat-value mono">{fmt(minValue(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">max</span><span className="de-stat-value mono">{fmt(maxValue(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">range</span><span className="de-stat-value mono">{fmt(range(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">std dev</span><span className="de-stat-value mono">{fmt(stdDev(statsValues))}</span></div>
            <div className="de-stat"><span className="de-stat-label">sample std dev</span><span className="de-stat-value mono">{fmt(sampleStdDev(statsValues))}</span></div>
          </div>

          {steps(buckets).length > 1 && (
            <div className="de-chart">
              <h4 className="section-title">{statsCol} distribution</h4>
              <div className="de-bars">
                {steps(buckets).map((b, i) => (
                  <div key={i} className="de-bar-col">
                    <div
                      className="de-bar"
                      style={{ height: `${bucketMax ? Math.round((b.count / bucketMax) * 100) : 0}%` }}
                    />
                    <span className="de-bar-label mono">{fmt(b.from)}</span>
                    <span className="de-bar-count mono">{b.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="de-actions">
        <button
          className="btn btn--primary btn--sm"
          disabled={!headers.length}
          onClick={() => downloadCsv(headers, filteredRows, `${source.name}_filtered.csv`)}
        >
          Export filtered CSV
        </button>
        {!upload ? (
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => downloadCsv(headers, rows, `${source.name}.csv`)}
          >
            Export full CSV
          </button>
        ) : (
          <button
            className="btn btn--ghost btn--sm"
            disabled={!headers.length}
            onClick={() => {
              setUpload(null)
              setDatasetId(DATA_DATASETS[0].id)
              setFilterColumn('')
              setFilterQuery('')
              setStatsColumn('')
            }}
          >
            Back to bundled datasets
          </button>
        )}
      </div>
    </section>
  )
}

function fmt(value) {
  if (value === null || value === undefined) return '—'
  const n = Number(value)
  if (!Number.isFinite(n)) return String(value)
  return Number.isInteger(n) ? String(n) : n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
}

function fmtList(values) {
  const list = (values || []).map(fmt)
  return list.length ? list.join(', ') : '—'
}

function steps(buckets) {
  return (buckets || []).filter((b) => b.count > 0)
}