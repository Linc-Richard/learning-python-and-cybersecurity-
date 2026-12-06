import { useApp } from '../context/AppContext'

export default function Achievements() {
  const { achievements, achievedCount } = useApp()
  const total = achievements.length

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Achievements</h2>
          <p className="muted">
            {achievedCount} of {total} unlocked
          </p>
        </div>
      </header>

      <section className="achievement-grid">
        {achievements.map((a) => (
          <div key={a.id} className={`achievement-card${a.unlocked ? ' achievement-card--unlocked' : ''}`}>
            <span className="achievement-mark">{a.unlocked ? '✓' : '·'}</span>
            <div className="achievement-info">
              <div className="achievement-name">{a.name}</div>
              <p className="achievement-desc">{a.description}</p>
            </div>
            <span className="achievement-state">{a.unlocked ? 'Unlocked' : 'Locked'}</span>
          </div>
        ))}
      </section>
    </div>
  )
}