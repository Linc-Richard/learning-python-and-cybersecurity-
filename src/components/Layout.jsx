import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

/**
 * App shell: fixed sidebar on desktop, off-canvas drawer on mobile.
 */
export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="layout">
      <div className={`sidebar-backdrop${menuOpen ? ' sidebar-backdrop--open' : ''}`} onClick={() => setMenuOpen(false)} />
      <div className={`sidebar-drawer${menuOpen ? ' sidebar-drawer--open' : ''}`}>
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </div>
      <div className="main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="content">{children}</main>
      </div>
    </div>
  )
}