import { addDays, toClinicTime } from '../../utils/clinicTime.js'

/** Adds the clinic's calendar day and time to each session. */
export const withClinicTime = (sessions) =>
  sessions.map((session) => ({ ...session, ...toClinicTime(session.startsAt) }))

/** Every day in the booking window, with whether it can be chosen. */
export function getBookingDays(sessions, today, windowDays) {
  return Array.from({ length: windowDays }, (_, offset) => {
    const dateKey = addDays(today, offset)
    const daySessions = sessions.filter((session) => session.dateKey === dateKey)
    const hasFreeChair = daySessions.some(({ freeChairs }) => freeChairs.length > 0)

    return { dateKey, isBookable: hasFreeChair, reason: daySessions.length > 0 ? 'Full' : 'Closed' }
  })
}
