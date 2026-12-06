import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { uid } from '../utils/id'
import EmptyState from '../components/EmptyState'
import { fmtDate } from '../utils/dates'

export default function Notes() {
  const { state, actions } = useApp()
  const [editingId, setEditingId] = useState(null) // note id or '__new__'
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [query, setQuery] = useState('')

  const allNotes = state.notes.slice().sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1))
  const q = query.trim().toLowerCase()
  const notes = q
    ? allNotes.filter(
        (n) => (n.title || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q),
      )
    : allNotes
  const editing = allNotes.find((n) => n.id === editingId)

  function startNew() {
    setEditingId('__new__')
    setTitle('')
    setBody('')
  }

  function startEdit(note) {
    setEditingId(note.id)
    setTitle(note.title)
    setBody(note.body)
  }

  function save() {
    if (!body.trim() && !title.trim()) return
    if (editingId === '__new__') {
      actions.addNote({ id: uid('note'), title: title.trim(), body })
    } else if (editingId) {
      actions.updateNote(editingId, title.trim() || 'Untitled note', body)
    }
    setEditingId(null)
    setTitle('')
    setBody('')
  }

  function remove() {
    if (editingId && editingId !== '__new__') actions.deleteNote(editingId)
    setEditingId(null)
    setTitle('')
    setBody('')
  }

  const isDirty = editingId !== null

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Notes</h2>
          <p className="muted">Store explanations, snippets and ideas — saved locally.</p>
        </div>
        <button className="btn btn--primary" onClick={startNew}>
          New note
        </button>
      </header>

      <div className="notes-layout">
        <section className="notes-list">
          {allNotes.length > 0 && (
            <input
              className="input notes-search"
              placeholder="Search notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}
          {notes.length === 0 ? (
            <EmptyState
              title={q ? 'No matching notes' : 'No notes yet'}
              message={q ? 'Try a different search term.' : 'Click “New note” to write your first one.'}
            />
          ) : (
            notes.map((note) => (
              <button
                key={note.id}
                className={`note-row${editingId === note.id ? ' note-row--active' : ''}`}
                onClick={() => startEdit(note)}
              >
                <span className="note-row-title">{note.title || 'Untitled note'}</span>
                <span className="note-row-meta">{fmtDate(note.updatedAt.slice(0, 10))}</span>
              </button>
            ))
          )}
        </section>

        <section className="note-editor card">
          {!isDirty ? (
            <EmptyState title="No note selected" message="Pick a note from the list or start a new one." />
          ) : (
            <div className="note-form">
              <input
                className="note-title-input"
                placeholder="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                className="note-body-input"
                placeholder="Write your note here…"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={14}
              />
              <div className="note-actions">
                <button
                  className="btn btn--primary"
                  onClick={save}
                  disabled={!body.trim() && !title.trim()}
                >
                  {editingId === '__new__' ? 'Create note' : 'Save changes'}
                </button>
                {editing && (
                  <button className="btn btn--danger" onClick={remove}>
                    Delete
                  </button>
                )}
                <button className="btn btn--ghost" onClick={() => { setEditingId(null); setTitle(''); setBody('') }}>
                  Cancel
                </button>
                <span className="muted note-saved-at">
                  Saved {editing ? fmtDate(editing.updatedAt.slice(0, 10)) : ''}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}