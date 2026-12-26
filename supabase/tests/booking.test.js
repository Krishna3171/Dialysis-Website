import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, it } from 'node:test'
import { createTestDatabase } from './createTestDatabase.js'

const ASHA = '00000000-0000-4000-8000-000000000001'
const RAVI = '00000000-0000-4000-8000-000000000002'
const STAFF = '00000000-0000-4000-8000-000000000003'
const VISITOR = null

describe('booking database', () => {
  let db
  let queryAs

  before(async () => {
    ;({ db, queryAs } = await createTestDatabase())
    await db.query('insert into auth.users values ($1), ($2), ($3)', [ASHA, RAVI, STAFF])
    await db.query('insert into public.staff values ($1)', [STAFF])
  })

  beforeEach(() =>
    db.exec(`
      delete from public.bookings;
      delete from public.closures;
      delete from public.clinic_settings;
      insert into public.clinic_settings default values;
    `),
  )

  after(() => db.close())

  const getAvailability = () => queryAs(VISITOR, 'select * from public.get_availability()')

  const book = async (userId, session, chair = 1, phone = '9876543210') => {
    const [booking] = await queryAs(
      userId,
      `select * from public.create_booking($1, $2, ' Test Patient ', $3, true)`,
      [session.starts_at, chair, phone],
    )
    return booking
  }

  const reschedule = async (userId, reference, session, chair = 1) => {
    const [booking] = await queryAs(
      userId,
      'select * from public.reschedule_booking($1, $2, $3)',
      [reference, session.starts_at, chair],
    )
    return booking
  }

  const setStatus = async (userId, action, reference) => {
    const [booking] = await queryAs(userId, `select * from public.${action}_booking($1)`, [reference])
    return booking
  }

  const updateSettings = (userId, changes) =>
    queryAs(userId, `update public.clinic_settings set ${changes} returning *`)

  const freeChairsFor = async (session) => {
    const sessions = await getAvailability()
    return sessions.find(({ starts_at }) => +starts_at === +session.starts_at)?.free_chairs
  }

  describe('sessions', () => {
    it('offers three 3-hour sessions with four chairs, and none on Sunday', async () => {
      const sessions = await getAvailability()
      const startTimes = new Set(sessions.map(({ starts_at }) => starts_at.toISOString().slice(11, 16)))

      // 9am, 12pm and 3pm in India.
      assert.deepEqual([...startTimes].sort(), ['03:30', '06:30', '09:30'])
      assert.ok(sessions.every(({ starts_at }) => starts_at.getUTCDay() !== 0))
      assert.ok(sessions.every(({ starts_at, ends_at }) => ends_at - starts_at === 3 * 60 * 60 * 1000))
      assert.deepEqual(sessions[0].free_chairs, [1, 2, 3, 4])
    })

    it('follows changes to session length, breaks and chairs', async () => {
      await updateSettings(STAFF, 'session_minutes = 240, gap_minutes = 30, chair_count = 2')
      const sessions = await getAvailability()
      const startTimes = new Set(sessions.map(({ starts_at }) => starts_at.toISOString().slice(11, 16)))

      assert.deepEqual([...startTimes].sort(), ['03:30', '08:00'])
      assert.deepEqual(sessions[0].free_chairs, [1, 2])
    })

    it('leaves out closed dates', async () => {
      const [first] = await getAvailability()
      await queryAs(
        STAFF,
        `insert into public.closures values (($1::timestamptz at time zone 'Asia/Kolkata')::date)`,
        [first.starts_at],
      )
      assert.equal(await freeChairsFor(first), undefined)
    })
  })

  describe('booking', () => {
    it('creates a booking that awaits confirmation and takes the chair', async () => {
      const [session] = await getAvailability()
      const booking = await book(ASHA, session, 2)

      assert.equal(booking.status, 'awaiting')
      assert.equal(booking.patient_name, 'Test Patient')
      assert.equal(booking.price_inr, 2000)
      assert.match(booking.reference, /^RL-[2-9A-HJ-NP-Z]{6}$/)
      assert.deepEqual(await freeChairsFor(session), [1, 3, 4])
    })

    it('refuses a taken chair, a chair that does not exist and a made-up time', async () => {
      const [session] = await getAvailability()
      await book(ASHA, session)

      await assert.rejects(book(RAVI, session), /slot-unavailable/)
      await assert.rejects(book(RAVI, session, 5), /slot-unavailable/)
      await assert.rejects(
        book(RAVI, { starts_at: new Date(+session.starts_at + 60_000) }, 2),
        /slot-unavailable/,
      )
    })

    it('blocks overlaps in the table itself, not only in the functions', async () => {
      const [session] = await getAvailability()
      const { reference } = await book(ASHA, session)

      await assert.rejects(
        db.query(
          `insert into public.bookings
             (user_id, chair_number, starts_at, ends_at, price_inr, patient_name, patient_phone, had_dialysis)
           select $1, chair_number, starts_at + interval '1 hour', ends_at + interval '1 hour', 0, 'X', '9876543210', true
           from public.bookings where reference = $2`,
          [RAVI, reference],
        ),
        /chair_booked_once/,
      )
    })

    it('keeps old bookings protected after the session length changes', async () => {
      const sessions = await getAvailability()
      await book(ASHA, sessions[0])
      await updateSettings(STAFF, 'session_minutes = 60')

      assert.deepEqual(await freeChairsFor(sessions[0]), [2, 3, 4])
    })

    it('refuses visitors who have not signed in', async () => {
      const [session] = await getAvailability()
      await assert.rejects(book(VISITOR, session), /permission denied/)
    })

    it('refuses an invalid phone number', async () => {
      const [session] = await getAvailability()
      await assert.rejects(book(ASHA, session, 1, '12345'), /patient_phone/)
    })

    it('limits how many slots one account can hold', async () => {
      await updateSettings(STAFF, 'max_open_bookings = 2')
      const sessions = await getAvailability()
      await book(ASHA, sessions[0])
      await book(ASHA, sessions[1])
      await assert.rejects(book(ASHA, sessions[2]), /too-many-bookings/)
    })
  })

  describe('changing a booking', () => {
    it('frees the old chair and needs confirming again after a reschedule', async () => {
      const sessions = await getAvailability()
      const { reference } = await book(ASHA, sessions[0])
      await setStatus(STAFF, 'confirm', reference)
      const moved = await reschedule(ASHA, reference, sessions[1], 3)

      assert.equal(moved.status, 'awaiting')
      assert.deepEqual(await freeChairsFor(sessions[0]), [1, 2, 3, 4])
      assert.deepEqual(await freeChairsFor(sessions[1]), [1, 2, 4])
    })

    it('does not let patients touch other people’s bookings', async () => {
      const sessions = await getAvailability()
      const { reference } = await book(ASHA, sessions[0])

      assert.deepEqual(await queryAs(RAVI, 'select * from public.bookings'), [])
      await assert.rejects(reschedule(RAVI, reference, sessions[1]), /not-found/)
    })

    it('does not let patients confirm or cancel, even their own', async () => {
      const [session] = await getAvailability()
      const { reference } = await book(ASHA, session)

      await assert.rejects(setStatus(ASHA, 'confirm', reference), /staff-only/)
      await assert.rejects(setStatus(ASHA, 'cancel', reference), /staff-only/)
      await assert.rejects(
        queryAs(ASHA, `update public.bookings set status = 'confirmed'`),
        /permission denied/,
      )
    })

    it('lets staff cancel, which frees the chair and blocks later changes', async () => {
      const sessions = await getAvailability()
      const { reference } = await book(ASHA, sessions[0])
      const cancelled = await setStatus(STAFF, 'cancel', reference)

      assert.equal(cancelled.status, 'cancelled')
      assert.deepEqual(await freeChairsFor(sessions[0]), [1, 2, 3, 4])
      await assert.rejects(reschedule(ASHA, reference, sessions[1]), /not-allowed/)
    })

    it('refuses to move a session that has started', async () => {
      const sessions = await getAvailability()
      const { reference } = await book(ASHA, sessions[0])
      await db.exec(`update public.bookings
        set starts_at = now() - interval '1 hour', ends_at = now() + interval '1 hour'`)

      await assert.rejects(reschedule(ASHA, reference, sessions[1]), /not-allowed/)
    })
  })

  describe('staff access', () => {
    it('shows staff every booking and flags ones that no longer fit', async () => {
      const [session] = await getAvailability()
      await book(ASHA, session, 1)
      await book(RAVI, session, 4)
      await updateSettings(STAFF, 'chair_count = 2')

      const rows = await queryAs(STAFF, 'select (booking).chair_number, fits_schedule from public.get_clinic_bookings()')
      assert.deepEqual(rows, [
        { chair_number: 1, fits_schedule: true },
        { chair_number: 4, fits_schedule: false },
      ])
    })

    it('hides the clinic list from patients', async () => {
      await assert.rejects(queryAs(ASHA, 'select * from public.get_clinic_bookings()'), /staff-only/)
    })

    it('ignores settings changes from patients and refuses impossible ones', async () => {
      assert.deepEqual(await updateSettings(ASHA, 'price_inr = 1'), [])
      await assert.rejects(updateSettings(VISITOR, 'price_inr = 1'), /permission denied/)
      await assert.rejects(updateSettings(STAFF, `closes_at = '10:00'`), /session_fits_opening_hours/)
    })

    it('does not let anyone make themselves staff', async () => {
      await assert.rejects(queryAs(ASHA, 'insert into public.staff values ($1)', [ASHA]), /permission denied/)
    })

    it('does not expose the internal helpers', async () => {
      await assert.rejects(
        queryAs(ASHA, `select private.set_status_as_staff('RL-AAAAAA', 'confirmed')`),
        /permission denied/,
      )
    })
  })
})
