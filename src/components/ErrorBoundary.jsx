import { Component } from 'react'
import { logger, exportLogsAsText } from '../services/logger'

// Last-resort crash recovery for the UI. Shows a friendly message instead of
// a blank screen, offers a retry, and lets the user copy a diagnostics report
// (app version + recent log lines) so they can share it with a human or a bug
// report. Used alongside the version information in Settings.

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error, info) {
    logger.error('UI error boundary caught a crash', `${String((error && error.message) || error)}\n${info.componentStack || ''}`)
  }

  handleRetry() {
    this.setState({ error: null })
  }

  handleDiagnostics() {
    const report = [
      `PythonNexus diagnostic report`,
      `Generated: ${new Date().toISOString()}`,
      ``,
      `Error: ${this.state.error ? this.state.error.message : 'unknown'}`,
      ``,
      `--- recent log ---`,
      exportLogsAsText() || '(no log entries)',
    ].join('\n')
    downloadText(`pythonnexus-diagnostics-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`, report)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="page">
          <section className="card error-panel">
            <h2>Something went wrong</h2>
            <p className="muted">
              PythonNexus hit an unexpected error. Your progress is saved on this device and has not
              been affected. You can retry, or export a diagnostics report before continuing.
            </p>
            {this.state.error.message && <pre className="inline-code">{this.state.error.message}</pre>}
            <div className="setting-actions">
              <button className="btn btn--primary" onClick={() => this.handleRetry()}>
                Try again
              </button>
              <button className="btn btn--secondary" onClick={() => this.handleDiagnostics()}>
                Export diagnostics
              </button>
            </div>
          </section>
        </div>
      )
    }
    return this.props.children
  }
}