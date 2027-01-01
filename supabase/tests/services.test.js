import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createSupabaseBookings } from '../../src/services/supabase/supabaseBookings.js'
import { createSupabaseSettings } from '../../src/services/supabase/supabaseSettings.js'
import { createTestClient } from './createTestClient.js'
import { createTestDatabase } from './createTestDatabase.js'

const PATIENT_ID = '00000000-0000-4000-8000-000000000001'
const STAFF_ID = '00000000-0000-4000-8000-000000000003'
const PATIENT = { name: 'Asha', phone: '9876543210', hadDialysis: false }

describe('website services on the database', () => {
  let db
  let patientBookings
  let staffBookings
  let patientSettings
  let staffSettings

  before(async () => {
    const database = await createTestDatabase()
    db = database.db
    await db.query('insert into auth.users values ($1), ($2)', [PATIENT_ID, STAFF_ID])
    await db.query('insert into public.staff values ($1)', [STAFF_ID])

    const patientClient = createTestClient(database.queryAs, PATIENT_ID)
    const staffClient = createTestClient(database.queryAs, STAFF_ID)
    patientBookings = createSupabaseBookings(patientClient)
    patientSettings = createSupabaseSettings(patientClient)
    staffBookings = createSupabaseBookings(staffClient)
    staffSettings = createSupabaseSettings(staffClient)
  })

  after(() => db.close())

  it('books, confirms, reschedules and cancels', async () => {
    const [first, second] = await patientBookings.getAvailability()
    const slot = { startsAt: first.startsAt, chairNumber: 1 }

    const booking = await patientBookings.createBooking({ slot, patient: PATIENT })
    assert.equal(booking.startsAt, first.startsAt)
    assert.deepEqual(booking.patient, PATIENT)
    assert.deepEqual(await patientBookings.getBooking(booking.reference), booking)
    assert.deepEqual(await patientBookings.listMyBookings(), [booking])

    await assert.rejects(patientBookings.createBooking({ slot, patient: PATIENT }), {
      code: 'slot-unavailable',
    })

    const paid = await patientBookings.submitPayment(booking.reference, '123456789012')
    assert.equal(paid.paymentReference, '123456789012')
    assert.equal(
      (await staffBookings.setPaymentStatus(booking.reference, 'received')).paymentStatus,
      'received',
    )

    assert.equal((await staffBookings.confirmBooking(booking.reference)).status, 'confirmed')
    const moved = await patientBookings.rescheduleBooking(booking.reference, {
      startsAt: second.startsAt,
      chairNumber: 2,
    })
    assert.equal(moved.status, 'awaiting')

    assert.deepEqual(await staffBookings.listClinicBookings(), [{ ...moved, fitsSchedule: true }])
    await assert.rejects(patientBookings.cancelBooking(booking.reference), { code: 'staff-only' })
    assert.equal((await staffBookings.cancelBooking(booking.reference)).status, 'cancelled')
  })

  it('reads and saves settings, for staff only', async () => {
    const settings = await patientSettings.getSettings()
    assert.equal(settings.opensAt, '09:00')
    assert.deepEqual(settings.closures, [])

    const changed = { ...settings, chairCount: 6, opensAt: '08:30', openWeekdays: [1, 2], upiId: 'clinic@okbank', upiPayeeName: 'RenoLife' }
    await assert.rejects(patientSettings.saveSettings(changed), { code: 'staff-only' })
    await staffSettings.saveSettings(changed)
    assert.deepEqual(await patientSettings.getSettings(), changed)
  })

  it('adds and removes closed dates', async () => {
    await staffSettings.addClosure('2030-01-26')
    assert.deepEqual((await patientSettings.getSettings()).closures, ['2030-01-26'])
    await staffSettings.removeClosure('2030-01-26')
    assert.deepEqual((await patientSettings.getSettings()).closures, [])
  })
})
