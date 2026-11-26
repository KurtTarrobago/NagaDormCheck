export function daysUntil(dateString) {
  if (!dateString) return Infinity
  const [y, m, d] = dateString.split('-').map(Number)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((new Date(y, m - 1, d) - today) / 86400000)
}

export function addDays(dateString, amount) {
  const [y, m, d] = dateString.split('-').map(Number)
  const next = new Date(y, m - 1, d + amount)
  const month = String(next.getMonth() + 1).padStart(2, '0')
  const day = String(next.getDate()).padStart(2, '0')
  return `${next.getFullYear()}-${month}-${day}`
}

export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// The soonest of the two expiry dates decides the status
export function complianceState(expiry) {
  const days = Math.min(daysUntil(expiry.building), daysUntil(expiry.fire))
  if (!Number.isFinite(days)) return { state: 'Not set', days: null }
  if (days < 0) return { state: 'Expired', days }
  if (days <= 60) return { state: 'Expiring soon', days }
  return { state: 'Compliant', days }
}