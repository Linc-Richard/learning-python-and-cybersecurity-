// ============================================================
// Editor tabs for the coding workspace.
//
// Deliberately simple: a horizontal strip of open files with a close button on
// each, plus a marker on unsaved work. There is no tab-reordering drag — that
// is a nicety the app does not need yet, and dragging tabs in a keyboard-first
// editor adds more friction than it removes.
// ============================================================

/**
 * @param {object} props
 * @param {string[]} props.openPaths
 * @param {string} props.activePath
 * @param {(path: string) => void} props.onSelect
 * @param {(path: string) => void} props.onClose
 */
export default function EditorTabs({ openPaths, activePath, onSelect, onClose }) {
  if (!openPaths || openPaths.length === 0) return null

  return (
    <div className="ws-tabs" role="tablist" aria-label="Open files">
      {openPaths.map((path) => {
        const active = path === activePath
        const name = path.split('/').pop()
        return (
          <div className="ws-tab-wrap" key={path}>
            <button
              type="button"
              role="tab"
              aria-selected={active}
              className={`ws-tab${active ? ' ws-tab--active' : ''}`}
              onClick={() => onSelect(path)}
              title={path}
            >
              <span className="ws-tab-name">{name}</span>
              {path.includes('/') && <span className="ws-tab-dir">{path.split('/').slice(0, -1).join('/')}</span>}
            </button>
            {openPaths.length > 1 && (
              <button
                type="button"
                className="ws-tab-close"
                onClick={() => onClose(path)}
                aria-label={`Close ${path}`}
                title={`Close ${path}`}
              >
                ×
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}