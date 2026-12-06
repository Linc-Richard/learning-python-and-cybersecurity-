// Environments — Section 9 reference page.
// Explains the local Python runtime and the packages each academy track maps
// to. Everything is optional: the academies work fully offline in the browser;
// this page exists so learners know what to install when they want to run the
// real frameworks and libraries on their own machine.

import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { python, EXECUTION_STATUS } from '../services/pythonRunner'

const STATUS_LABEL = {
  [EXECUTION_STATUS.NOT_AVAILABLE]: 'Not connected',
  [EXECUTION_STATUS.CONNECTING]: 'Checking…',
  [EXECUTION_STATUS.READY]: 'Connected',
}

const WEB_PACKAGES = [
  { name: 'flask', purpose: 'Web micro-framework: routes, templates, forms, JSON.', pip: 'pip install flask', builtIn: false },
  { name: 'fastapi', purpose: 'Modern framework: validation, docs, async routes.', pip: 'pip install fastapi uvicorn', builtIn: false },
  { name: 'requests', purpose: 'HTTP client library for talking to REST APIs.', pip: 'pip install requests', builtIn: false },
  { name: 'sqlite3', purpose: 'Bundled database engine used by the web + data tracks.', pip: 'Included with Python', builtIn: true },
]

const DATA_PACKAGES = [
  { name: 'numpy', purpose: 'Arrays and fast numeric math.', pip: 'pip install numpy', builtIn: false },
  { name: 'pandas', purpose: 'Series and DataFrames for tabular data.', pip: 'pip install pandas', builtIn: false },
  { name: 'matplotlib', purpose: 'Line, bar, histogram and scatter charts.', pip: 'pip install matplotlib', builtIn: false },
]

export default function Environments() {
  const { state } = useApp()
  const [status, setStatus] = useState(python.status)
  const [version, setVersion] = useState(python.pythonVersion)
  const [checking, setChecking] = useState(false)

  async function probe() {
    setChecking(true)
    const next = await python.probe()
    setStatus(next)
    setVersion(python.pythonVersion)
    setChecking(false)
  }

  function tracked(pkg) {
    const contexts = pkg.builtIn
      ? ['web', 'data']
      : ['flask', 'fastapi', 'requests'].includes(pkg.name)
        ? ['web']
        : ['data']
    return contexts.join(' + ')
  }

  function table(packages) {
    return (
      <div className="env-table-wrap">
        <table className="env-table">
          <thead>
            <tr>
              <th>Package</th>
              <th>What it powers</th>
              <th>Install</th>
              <th>Used in</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((p) => (
              <tr key={p.name}>
                <td className="mono">{p.name}</td>
                <td>{p.purpose}</td>
                <td className="mono">{p.pip}</td>
                <td>{tracked(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Environments</h1>
          <p className="page-subtitle">
            What you need to run the real web and data tools locally. The academies work fully
            offline in the browser either way — this page is your setup reference.
          </p>
        </div>
        <div className="page-head-stats">
          <span className="stat-chip">{Object.keys(state.webProgress ? state.webProgress.lessons : {}).length} web lessons</span>
          <span className="stat-chip">{Object.keys(state.dataProgress ? state.dataProgress.lessons : {}).length} data lessons</span>
        </div>
      </header>

      <section className="card">
        <div className="card-head">
          <h3>Python runtime</h3>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">
              Status: <span className={status === EXECUTION_STATUS.READY ? 'mono ok-text' : 'mono'}>{STATUS_LABEL[status]}</span>
              {version && <span className="muted"> · Python {version}</span>}
            </div>
            <p className="muted">
              The optional local service runs your Python code on this machine (see Settings). It is not required
              for the web and data academies — lessons, labs, challenges and data projects all work with bundled
              content and the in-app workspace. Python is only needed when you want to run framework and library
              code outside the app.
            </p>
          </div>
          <button className="btn btn--primary" onClick={probe} disabled={checking}>
            {checking ? 'Checking…' : 'Check Python'}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Web Development stack</h3>
          <span className="muted">Web Development Academy</span>
        </div>
        {table(WEB_PACKAGES)}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Data Analysis stack</h3>
          <span className="muted">Data Analysis Academy</span>
        </div>
        {table(DATA_PACKAGES)}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>Recommended setup</h3>
        </div>
        <p className="muted">One virtual environment keeps both stacks clean:</p>
        <pre className="inline-code">python -m venv .venv
.venv\Scripts\activate  (Windows PowerShell)
.venv\Scripts\activate  (Windows cmd)
pip install flask fastapi uvicorn requests numpy pandas matplotlib</pre>
        <p className="muted">
          Install only what you need as you go. PythonNexus never downloads packages for you and never
          connects to the internet — setup is always your call.
        </p>
      </section>
    </div>
  )
}