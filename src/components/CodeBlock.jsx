import { useState } from 'react'

/**
 * Display-only code block with a copy button.
 */
export default function CodeBlock({ code, output, title }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard may be unavailable; ignore
    }
  }

  return (
    <figure className="code-block">
      {title && <figcaption className="code-title">{title}</figcaption>}
      <div className="code-block-head">
        <span className="code-lang">python</span>
        <button className="copy-button" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-pre">
        <code>{code}</code>
      </pre>
      {output !== undefined && (
        <div className="code-output">
          <div className="code-output-label">Output</div>
          <pre className="code-pre">{output}</pre>
        </div>
      )}
    </figure>
  )
}