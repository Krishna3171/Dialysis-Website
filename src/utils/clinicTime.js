const CLINIC_TIME_ZONE = 'Asia/Kolkata'
const CLINIC_UTC_OFFSET = '+05:30'

const clinicClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

const pad = (number) => String(number).padStart(2, '0')

// Date keys ("2026-12-28") are calendar days, so they are always handled in UTC
// to keep the visitor's own time zone from shifting them.
const toUtcDate = (dateKey) => new Date(`${dateKey}T00:00:00Z`)

/** The calendar day, and minutes after midnight, at the clinic at this instant. */
export function toClinicTime(instant) {
  const parts = Object.fromEntries(
    clinicClock.formatToParts(new Date(instant)).map(({ type, value }) => [type, value]),
  )

  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

export const getClinicNow = () => toClinicTime(Date.now())

/** The reverse of toClinicTime, as an ISO string. */
export function toInstant(dateKey, minutes) {
  const time = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
  return new Date(`${dateKey}T${time}:00${CLINIC_UTC_OFFSET}`).toISOString()
}

export function addDays(dateKey, count) {
  const date = toUtcDate(dateKey)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export const getWeekday = (dateKey) => toUtcDate(dateKey).getUTCDay()

export function formatDate(dateKey, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(toUtcDate(dateKey))
}

/** Turns "09:30" into 570. */
export function parseTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** Turns 570 into "9:30am". */
export function formatMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const suffix = hours % 24 < 12 ? 'am' : 'pm'
  return `${hours % 12 || 12}${minutes ? `:${pad(minutes)}` : ''}${suffix}`
}

export const formatMinutesRange = (start, end) => `${formatMinutes(start)} to ${formatMinutes(end)}`

export const formatTimeRange = (startsAt, endsAt) =>
  formatMinutesRange(toClinicTime(startsAt).minutes, toClinicTime(endsAt).minutes)
