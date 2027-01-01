import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, it } from 'node:test'
import { createTestDatabase } from './createTestDatabase.js'

const ASHA = '00000000-0000-4000-8000-000000000001'
const RAVI = '00000000-0000-4000-8000-000000000002'
const STAFF = '00000000-0000-4000-8000-000000000003'
const UPI_REFERENCE = '123456789012'

describe('UPI payments', () => {
  let db
  let queryAs
  let sessions
  let reference

  before(async () => {
    ;({ db, queryAs } = await createTestDatabase())
    await db.query('insert into auth.users values ($1), ($2), ($3)', [ASHA, RAVI, STAFF])
    await db.query('insert into public.staff values ($1)', [STAFF])
    sessions = await queryAs(ASHA, 'select * from public.get_availability()')
  })

  beforeEach(async () => {
    await db.exec('delete from public.bookings')
    reference = await book(ASHA, 1)
  })

  after(() => db.close())

  async function book(userId, chair) {
    const [booking] = await queryAs(
      userId,
      `select * from public.create_booking($1, $2, 'Test', '9876543210', true)`,
      [sessions[0].starts_at, chair],
    )
    return booking.reference
  }

  const submit = async (userId, bookingReference, upiReference = UPI_REFERENCE) =>
    (await queryAs(userId, 'select * from public.submit_payment($1, $2)', [bookingReference, upiReference]))[0]

  const setPayment = async (userId, status) =>
    (await queryAs(userId, 'select * from public.set_payment_status($1, $2)', [reference, status]))[0]

  it('starts unpaid and waits for staff after the patient pays', async () => {
    assert.equal((await submit(ASHA, reference)).payment_status, 'submitted')
    assert.equal((await submit(ASHA, reference, '999999999999')).payment_reference, '999999999999')
    assert.equal((await setPayment(STAFF, 'received')).payment_status, 'received')
    await assert.rejects(submit(ASHA, reference), /not-allowed/)
  })

  it('refuses a malformed or reused reference', async () => {
    await assert.rejects(submit(ASHA, reference, '12345'), /check constraint/)
    await submit(ASHA, reference)
    const other = await book(RAVI, 2)
    await assert.rejects(submit(RAVI, other), /payment-reference-used/)
  })

  it('keeps patients away from other bookings and from staff decisions', async () => {
    await assert.rejects(submit(RAVI, reference), /not-found/)
    await assert.rejects(setPayment(ASHA, 'received'), /staff-only/)
    await assert.rejects(setPayment(null, 'received'), /permission denied/)
    await assert.rejects(submit(null, reference), /permission denied/)
    await assert.rejects(
      queryAs(ASHA, `update public.bookings set payment_status = 'received'`),
      /permission denied/,
    )
  })

  it('lets staff reject a payment so the patient can enter it again', async () => {
    await submit(ASHA, reference)
    const rejected = await setPayment(STAFF, 'unpaid')
    assert.equal(rejected.payment_reference, null)
    assert.equal((await submit(ASHA, reference)).payment_status, 'submitted')
  })

  it('records a refund only for a cancelled booking that was paid', async () => {
    await setPayment(STAFF, 'received')
    await assert.rejects(setPayment(STAFF, 'refunded'), /not-allowed/)
    await queryAs(STAFF, 'select public.cancel_booking($1)', [reference])
    assert.equal((await setPayment(STAFF, 'refunded')).payment_status, 'refunded')
    await assert.rejects(setPayment(STAFF, 'received'), /not-allowed/)
    await assert.rejects(setPayment(STAFF, 'nonsense'), /not-allowed/)
  })

  it('keeps the payment when a booking is rescheduled', async () => {
    await submit(ASHA, reference)
    await setPayment(STAFF, 'received')
    const [moved] = await queryAs(ASHA, 'select * from public.reschedule_booking($1, $2, 1)', [
      reference,
      sessions[1].starts_at,
    ])
    assert.equal(moved.status, 'awaiting')
    assert.equal(moved.payment_status, 'received')
  })

  it('accepts only a well-formed UPI ID with a name', async () => {
    const save = (id, name) =>
      queryAs(STAFF, 'update public.clinic_settings set upi_id = $1, upi_payee_name = $2', [id, name])
    await save('clinic.name@okbank', 'RenoLife')
    await assert.rejects(save('not a upi id', 'RenoLife'), /check constraint/)
    await assert.rejects(save('clinic@okbank', ' '), /upi_payee_is_named/)
  })
})
