export default function ProgressBar({ value, max = 100, label }) {
  const clamped = Math.max(0, Math.min(max, value))
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0
  return (
    <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
      <div className="progress-fill" style={{ width: `${percent}%` }} />
    </div>
  )
}