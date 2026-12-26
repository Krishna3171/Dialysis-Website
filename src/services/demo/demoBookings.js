import { BOOKING_STATUS } from '../../features/booking/bookingStatus.js'
import { getDailySessions } from '../../features/settings/dailySessions.js'
import { isOpenOn } from '../../features/settings/openingHours.js'
import { addDays, toClinicTime, toInstant } from '../../utils/clinicTime.js'
import { AppError, ERROR_CODE } from '../AppError.js'
import { createReference } from './createReference.js'
import { isSampleTaken } from './sampleOccupancy.js'

const isActive = (booking) => booking.status !== BOOKING_STATUS.CANCELLED

// ISO strings in UTC sort in time order, so they can be compared directly.
const overlaps = (a, b) => a.startsAt < b.endsAt && b.startsAt < a.endsAt

/** Follows the same rules as the database functions in supabase/migrations. */
export function createDemoBookings({ store, getUser, readSettings, getNow, wait }) {
  const nowIso = () => new Date(getNow()).toISOString()

  function getSessionsOn(dateKey, settings) {
    if (!isOpenOn(dateKey, settings)) return []
    return getDailySessions(settings).map(({ start, end }) => ({
      startsAt: toInstant(dateKey, start),
      endsAt: toInstant(dateKey, end),
    }))
  }

  function getFreeChairs(session, chairCount) {
    const takenChairs = store
      .read()
      .filter((booking) => isActive(booking) && overlaps(booking, session))
      .map(({ chairNumber }) => chairNumber)

    return Array.from({ length: chairCount }, (_, index) => index + 1).filter(
      (chair) => !takenChairs.includes(chair) && !isSampleTaken(session.startsAt, chair),
    )
  }

  function findAvailability() {
    const settings = readSettings()
    const { dateKey: today } = toClinicTime(getNow())

    return Array.from({ length: settings.bookingWindowDays }, (_, offset) => addDays(today, offset))
      .flatMap((dateKey) => getSessionsOn(dateKey, settings))
      .filter(({ startsAt }) => startsAt > nowIso())
      .map((session) => ({ ...session, freeChairs: getFreeChairs(session, settings.chairCount) }))
  }

  function requireFreeSlot({ startsAt, chairNumber }) {
    const session = findAvailability().find((item) => item.startsAt === startsAt)
    if (!session?.freeChairs.includes(chairNumber)) throw new AppError(ERROR_CODE.SLOT_UNAVAILABLE)
    return { startsAt, endsAt: session.endsAt, chairNumber }
  }

  function requireUser() {
    const user = getUser()
    if (!user) throw new AppError(ERROR_CODE.NOT_SIGNED_IN)
    return user
  }

  const readOwn = () => {
    const user = requireUser()
    return store.read().filter(({ userId }) => userId === user.id)
  }

  function changeBooking(booking, changes) {
    if (!booking) throw new AppError(ERROR_CODE.NOT_FOUND)
    if (!isActive(booking)) throw new AppError(ERROR_CODE.NOT_ALLOWED)

    const updated = { ...booking, ...changes }
    store.write(
      store.read().map((item) => (item.reference === booking.reference ? updated : item)),
    )
    return updated
  }

  const setStatus = async (reference, status) => {
    await wait()
    return changeBooking(store.read().find((item) => item.reference === reference), { status })
  }

  function fitsSchedule(booking) {
    const settings = readSettings()
    const { dateKey } = toClinicTime(booking.startsAt)

    return (
      booking.chairNumber <= settings.chairCount &&
      getSessionsOn(dateKey, settings).some(
        ({ startsAt, endsAt }) => startsAt === booking.startsAt && endsAt === booking.endsAt,
      )
    )
  }

  return {
    /** Every session that can still be booked, with its free chair numbers. */
    async getAvailability() {
      await wait()
      return findAvailability()
    },

    async createBooking({ slot, patient }) {
      await wait()
      const user = requireUser()
      const { maxOpenBookings, priceInr } = readSettings()
      const openBookings = readOwn().filter((item) => isActive(item) && item.startsAt > nowIso())
      if (openBookings.length >= maxOpenBookings) throw new AppError(ERROR_CODE.TOO_MANY_BOOKINGS)

      const booking = {
        ...requireFreeSlot(slot),
        reference: createReference(),
        userId: user.id,
        patient,
        priceInr,
        status: BOOKING_STATUS.AWAITING,
      }
      store.write([...store.read(), booking])
      return booking
    },

    async listMyBookings() {
      await wait()
      return readOwn().sort((a, b) => b.startsAt.localeCompare(a.startsAt))
    },

    async getBooking(reference) {
      await wait()
      const booking = readOwn().find((item) => item.reference === reference)
      if (!booking) throw new AppError(ERROR_CODE.NOT_FOUND)
      return booking
    },

    /** The clinic has to confirm the new slot, so the booking goes back to awaiting. */
    async rescheduleBooking(reference, slot) {
      await wait()
      const booking = readOwn().find((item) => item.reference === reference)
      if (booking && booking.startsAt <= nowIso()) throw new AppError(ERROR_CODE.NOT_ALLOWED)
      return changeBooking(booking, { ...requireFreeSlot(slot), status: BOOKING_STATUS.AWAITING })
    },

    /** Staff only: bookings from today on, with whether each still fits the settings. */
    async listClinicBookings() {
      await wait()
      const { dateKey: today } = toClinicTime(getNow())
      return store
        .read()
        .filter(({ startsAt }) => toClinicTime(startsAt).dateKey >= today)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.chairNumber - b.chairNumber)
        .map((booking) => ({ ...booking, fitsSchedule: fitsSchedule(booking) }))
    },

    confirmBooking: (reference) => setStatus(reference, BOOKING_STATUS.CONFIRMED),

    /** Staff only: patients have to speak to the clinic to cancel. */
    cancelBooking: (reference) => setStatus(reference, BOOKING_STATUS.CANCELLED),
  }
}
