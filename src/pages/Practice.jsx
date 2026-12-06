import { useMemo, useState } from 'react'
import { allExercises } from '../data'
import ExerciseCard from '../components/ExerciseCard'
import EmptyState from '../components/EmptyState'
import { useApp } from '../context/AppContext'

const DIFFICULTIES = ['easy', 'medium', 'hard']
const TYPES = [
  ['multiple_choice', 'Multiple choice'],
  ['predict', 'Predict output'],
  ['fill_in', 'Fill in'],
  ['fix_bug', 'Fix the bug'],
  ['write_code', 'Write code'],
]

export default function Practice() {
  const { state } = useApp()
  const exercises = useMemo(() => allExercises(), [])

  const [levelFilter, setLevelFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [onlyNew, setOnlyNew] = useState(false)

  const levels = useMemo(() => [...new Set(exercises.map((e) => e.levelNumber))], [exercises])

  const filtered = exercises.filter((e) => {
    if (levelFilter !== 'all' && e.levelNumber !== Number(levelFilter)) return false
    if (difficultyFilter !== 'all' && e.difficulty !== difficultyFilter) return false
    if (typeFilter !== 'all' && e.type !== typeFilter) return false
    if (onlyNew && state.completedExercises[e.id]) return false
    if (query.trim()) {
      const hay = `${e.topic} ${e.question}`.toLowerCase()
      if (!hay.includes(query.trim().toLowerCase())) return false
    }
    return true
  })

  const solvedCount = filtered.filter((e) => state.completedExercises[e.id]).length

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h2>Practice</h2>
          <p className="muted">
            {filtered.length} exercise{filtered.length === 1 ? '' : 's'} match · {solvedCount} solved
          </p>
        </div>
      </header>

      <section className="filter-bar">
        <input
          className="search-input"
          type="search"
          placeholder="Search exercises…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="toolbar-label">
          Level
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
            <option value="all">All levels</option>
            {levels.map((n) => (
              <option key={n} value={n}>
                Level {n}
              </option>
            ))}
          </select>
        </label>
        <label className="toolbar-label">
          Difficulty
          <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
            <option value="all">Any</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="toolbar-label">
          Type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">Any</option>
            {TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="toolbar-label toolbar-check">
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
          Unsolved only
        </label>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="No exercises found"
          message="Change your filters or search to see more exercises."
        />
      ) : (
        <div className="exercise-list">
          {filtered.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} />
          ))}
        </div>
      )}
    </div>
  )
}