export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-title">{title}</div>
      {message && <p className="empty-state-message">{message}</p>}
      {action}
    </div>
  )
}