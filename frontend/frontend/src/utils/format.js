export const currency = (value) => {
  const n = Number(value ?? 0)
  return n.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  })
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const monthLabel = (m) => MONTH_NAMES[(m ?? 1) - 1] ?? m

export const formatDate = (isoDate) => {
  if (!isoDate) return '-'
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
