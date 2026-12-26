const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const DAY_MS = 24 * 60 * 60 * 1000

export function pad2(value) {
  return String(value).padStart(2, '0')
}

export function parseISODate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = parseISODate(value)
  return !Number.isNaN(date.getTime()) && toISODate(date) === value
}

export function addDays(iso, amount) {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + amount)
  return toISODate(date)
}

export function daysBetween(fromIso, toIso) {
  const from = parseISODate(fromIso).getTime()
  const to = parseISODate(toIso).getTime()
  return Math.round((to - from) / DAY_MS)
}

export function startOfWeek(iso) {
  const date = parseISODate(iso)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return toISODate(date)
}

export function getMonthMatrix(year, monthIndex) {
  const first = new Date(year, monthIndex, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7

  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(year, monthIndex, 1 - offset + index)
    return {
      iso: toISODate(date),
      date,
      day: date.getDate(),
      inMonth: date.getMonth() === monthIndex,
    }
  })
}

export function formatShortMonth(iso) {
  return MONTHS_SHORT[parseISODate(iso).getMonth()]
}

export function formatLongMonth(date) {
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDayMonth(iso) {
  const date = parseISODate(iso)
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`
}

export function formatFullDate(iso) {
  const date = parseISODate(iso)
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date)
  return `${weekday}, ${MONTHS_LONG[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

export function formatDateRange(startIso, endIso) {
  const start = parseISODate(startIso)
  const end = parseISODate(endIso)
  const sameYear = start.getFullYear() === end.getFullYear()
  const sameMonth = sameYear && start.getMonth() === end.getMonth()

  if (sameMonth) {
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()} – ${end.getDate()}, ${end.getFullYear()}`
  }

  if (sameYear) {
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`
  }

  return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`
}

export function describeCampaignTiming(startIso, endIso, today = todayISO()) {
  if (today < startIso) {
    const days = daysBetween(today, startIso)
    if (days === 1) return 'Starts tomorrow'
    return `Starts in ${days} days`
  }

  if (today > endIso) {
    const days = daysBetween(endIso, today)
    if (days === 1) return 'Ended yesterday'
    return `Ended ${days} days ago`
  }

  const daysLeft = daysBetween(today, endIso)
  if (daysLeft === 0) return 'Ends today'
  if (daysLeft === 1) return '1 day left'
  return `${daysLeft} days left`
}

export function formatCurrency(value) {
  const amount = Number.isFinite(Number(value)) ? Number(value) : 0
  const rounded = Math.round(amount * 100) / 100
  const hasCents = !Number.isInteger(rounded)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(rounded)
}
