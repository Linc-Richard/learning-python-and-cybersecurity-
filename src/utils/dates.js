// Date helpers used for streaks and activity history.
// All dates are stored as local "YYYY-MM-DD" strings so a user in any
// timezone gets consistent results.

export function toDateStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftDay(dateStr, amount) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + amount)
  return toDateStr(date)
}

export function todayStr() {
  return toDateStr(new Date())
}

/**
 * Compute the current learning streak from a list of activity date strings.
 * A day counts toward the streak if the user was active that day.
 * If the user has not been active today, the streak survives only if they
 * were active yesterday (the streak is not broken until a full day passes).
 */
export function getStreak(activityDays = []) {
  const days = new Set(activityDays)
  if (days.size === 0) return 0

  let cursor = todayStr()
  if (!days.has(cursor)) {
    cursor = shiftDay(cursor, -1)
    if (!days.has(cursor)) return 0
  }

  let streak = 0
  while (days.has(cursor)) {
    streak += 1
    cursor = shiftDay(cursor, -1)
  }
  return streak
}

export function fmtDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function timeAgo(iso) {
  if (!iso) return '—'
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return fmtDate(toDateStr(new Date(iso)))
}