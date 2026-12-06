import { useEffect } from 'react'

function isTypingTarget(target) {
  if (!target) return true
  const tag = String(target.tagName || '').toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable
}

// Global keyboard shortcuts. Components listen for the custom events below,
// e.g. window.dispatchEvent(new Event('pythonnexus:open-search')).
//   Ctrl/Cmd + K  -> open the Search / Command palette
//   Ctrl/Cmd + B  -> toggle the sidebar navigation
//   ?             -> show keyboard shortcut help (ignored while typing)
// Shortcuts are documented in Settings -> Keyboard shortcuts.
export function useShortcuts() {
  useEffect(() => {
    function onKeyDown(e) {
      const mod = e.ctrlKey || e.metaKey
      const key = (e.key || '').toLowerCase()

      if (mod && key === 'k') {
        e.preventDefault()
        window.dispatchEvent(new Event('pythonnexus:open-search'))
        return
      }
      if (mod && key === 'b') {
        e.preventDefault()
        window.dispatchEvent(new Event('pythonnexus:toggle-sidebar'))
        return
      }
      if (key === '?' && !isTypingTarget(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        window.dispatchEvent(new Event('pythonnexus:help'))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}