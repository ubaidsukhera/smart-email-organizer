import { TODAY } from './mock-data.js'

// the one place that knows "today"; the fixed mock date goes away when the real API is connected
export const today = () => TODAY

export const daysLeft = date => (date ? Math.round((new Date(date) - today()) / 864e5) : null)

export const fmt = date => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function ago(date) {
  const minutes = Math.round((today() - new Date(date)) / 6e4)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? '1 day ago' : `${days} days ago`
}
