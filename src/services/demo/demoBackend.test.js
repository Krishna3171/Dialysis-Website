import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { BOOKING_STATUS } from '../../features/booking/bookingStatus.js'
import { toInstant } from '../../utils/clinicTime.js'
import { ERROR_CODE } from '../AppError.js'
import { createDemoBackend } from './createDemoBackend.js'

const PATIENT = { name: 'Asha', phone: '9876543210', hadDialysis: true }
const MONDAY = '2026-12-28'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

describe('demo backend', () => {
  let backend
  let slots

  beforeEach(async () => {
    backend = createDemoBackend({
      storage: createMemoryStorage(),
      getNow: () => Date.parse(toInstant(MONDAY, 8 * 60)),
      delayMs: 0,
    })
    await backend.authService.verifyCode('asha@example.com', '123456')
    const sessions = await backend.bookingService.getAvailability()
    slots = sessions
      .filter(({ freeChairs }) => freeChairs.length > 0)
      .map(({ startsAt, freeChairs }) => ({ startsAt, chairNumber: freeChairs[0] }))
  })

  const book = (slot) => backend.bookingService.createBooking({ slot, patient: PATIENT })

  it('needs the right code to sign in and an account to book', async () => {
    await assert.rejects(backend.authService.verifyCode('a@example.com', '000000'), {
      code: ERROR_CODE.WRONG_CODE,
    })
    await backend.authService.signOut()
    await assert.rejects(book(slots[0]), { code: ERROR_CODE.NOT_SIGNED_IN })
  })

  it('creates a booking that awaits confirmation and cannot be booked twice', async () => {
    const booking = await book(slots[0])
    assert.equal(booking.status, BOOKING_STATUS.AWAITING)
    await assert.rejects(book(slots[0]), { code: ERROR_CODE.SLOT_UNAVAILABLE })
  })

  it('needs confirming again after a reschedule', async () => {
    const { reference } = await book(slots[0])
    await backend.bookingService.confirmBooking(reference)
    const moved = await backend.bookingService.rescheduleBooking(reference, slots[1])
    assert.equal(moved.status, BOOKING_STATUS.AWAITING)
    assert.equal(moved.startsAt, slots[1].startsAt)
    await book(slots[0])
  })

  it('blocks changes after cancellation', async () => {
    const { reference } = await book(slots[0])
    await backend.bookingService.cancelBooking(reference)
    await assert.rejects(backend.bookingService.rescheduleBooking(reference, slots[1]), {
      code: ERROR_CODE.NOT_ALLOWED,
    })
  })

  it('takes a payment from sent to received, then refunded after cancellation', async () => {
    const { bookingService } = backend
    const first = await book(slots[0])
    const second = await book(slots[1])
    await bookingService.submitPayment(first.reference, '123456789012')
    await assert.rejects(bookingService.submitPayment(second.reference, '123456789012'), {
      code: ERROR_CODE.PAYMENT_REFERENCE_USED,
    })

    const received = await bookingService.setPaymentStatus(first.reference, 'received')
    assert.equal(received.paymentStatus, 'received')
    await assert.rejects(bookingService.setPaymentStatus(first.reference, 'refunded'), {
      code: ERROR_CODE.NOT_ALLOWED,
    })
    await bookingService.cancelBooking(first.reference)
    const refunded = await bookingService.setPaymentStatus(first.reference, 'refunded')
    assert.equal(refunded.paymentStatus, 'refunded')
  })

  it('hides bookings from other accounts', async () => {
    const { reference } = await book(slots[0])
    await backend.authService.verifyCode('ravi@example.com', '123456')
    assert.deepEqual(await backend.bookingService.listMyBookings(), [])
    await assert.rejects(backend.bookingService.getBooking(reference), { code: ERROR_CODE.NOT_FOUND })
  })

  it('applies new settings and flags bookings that no longer fit', async () => {
    await book(slots[0])
    const settings = await backend.settingsService.getSettings()
    await backend.settingsService.saveSettings({ ...settings, sessionMinutes: 240, gapMinutes: 30 })

    const sessions = await backend.bookingService.getAvailability()
    assert.deepEqual(
      sessions.slice(0, 2).map(({ startsAt }) => startsAt),
      [toInstant(MONDAY, 9 * 60), toInstant(MONDAY, 13 * 60 + 30)],
    )
    const [booking] = await backend.bookingService.listClinicBookings()
    assert.equal(booking.fitsSchedule, false)
  })

  it('offers nothing on closed dates', async () => {
    await backend.settingsService.addClosure(MONDAY)
    const [first] = await backend.bookingService.getAvailability()
    assert.ok(first.startsAt > toInstant(MONDAY, 24 * 60 - 1))
  })
})
