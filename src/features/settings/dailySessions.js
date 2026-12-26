import { parseTime } from '../../utils/clinicTime.js'

/**
 * The sessions in one working day, in minutes after midnight.
 * Mirrors private.sessions_between in the database.
 */
export function getDailySessions({ opensAt, closesAt, sessionMinutes, gapMinutes }) {
  const closes = parseTime(closesAt)
  const sessions = []

  for (
    let start = parseTime(opensAt);
    start + sessionMinutes <= closes;
    start += sessionMinutes + gapMinutes
  ) {
    sessions.push({ start, end: start + sessionMinutes })
  }

  return sessions
}
