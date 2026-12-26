import { useState } from 'react'

const hasFreeChair = ({ freeChairs }) => freeChairs.length > 0

/**
 * Holds the chosen day, session and chair.
 * `initialStart` picks the day, and the session too if it still has a free chair.
 */
export function useSlotSelection(sessions, initialStart) {
  const bookable = sessions.filter(hasFreeChair)
  const [choice, setChoice] = useState(() => {
    const initial = sessions.find(({ startsAt }) => startsAt === initialStart)
    const isDayBookable = bookable.some(({ dateKey }) => dateKey === initial?.dateKey)
    return {
      dateKey: isDayBookable ? initial.dateKey : bookable[0].dateKey,
      startsAt: initialStart,
      chairNumber: null,
    }
  })

  const session = bookable.find(
    ({ startsAt, dateKey }) => startsAt === choice.startsAt && dateKey === choice.dateKey,
  )

  /** Keeps the same time of day if it is free on the new day. */
  const selectDay = (dateKey) => {
    const sameTime = bookable.find((item) => item.dateKey === dateKey && item.minutes === session?.minutes)
    setChoice({ dateKey, startsAt: sameTime?.startsAt, chairNumber: null })
  }

  return {
    dateKey: choice.dateKey,
    session,
    slot:
      session && choice.chairNumber
        ? { startsAt: session.startsAt, endsAt: session.endsAt, chairNumber: choice.chairNumber }
        : null,
    selectDay,
    selectSession: (startsAt) => setChoice({ ...choice, startsAt, chairNumber: null }),
    selectChair: (chairNumber) => setChoice({ ...choice, chairNumber }),
  }
}
