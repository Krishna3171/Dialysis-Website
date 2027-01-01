import { AppError, ERROR_CODE } from '../AppError.js'
import { toBooking, toSession } from './mappers.js'
import { unwrap } from './unwrap.js'

/** The rules live in the database, so this only sends requests and translates answers. */
export function createSupabaseBookings(client) {
  const callForBooking = async (functionName, args) =>
    toBooking(await unwrap(client.rpc(functionName, args)))

  return {
    async getAvailability() {
      const rows = await unwrap(client.rpc('get_availability'))
      return rows.map(toSession)
    },

    createBooking: ({ slot, patient }) =>
      callForBooking('create_booking', {
        slot_starts_at: slot.startsAt,
        slot_chair: slot.chairNumber,
        patient_name: patient.name,
        patient_phone: patient.phone,
        had_dialysis: patient.hadDialysis,
      }),

    /** The database only returns the signed-in person's own bookings. */
    async listMyBookings() {
      const rows = await unwrap(
        client.from('bookings').select().order('starts_at', { ascending: false }),
      )
      return rows.map(toBooking)
    },

    async getBooking(reference) {
      const row = await unwrap(
        client.from('bookings').select().eq('reference', reference).maybeSingle(),
      )
      if (!row) throw new AppError(ERROR_CODE.NOT_FOUND)
      return toBooking(row)
    },

    rescheduleBooking: (reference, slot) =>
      callForBooking('reschedule_booking', {
        booking_reference: reference,
        slot_starts_at: slot.startsAt,
        slot_chair: slot.chairNumber,
      }),

    submitPayment: (reference, upiReference) =>
      callForBooking('submit_payment', { booking_reference: reference, upi_reference: upiReference }),

    async listClinicBookings() {
      const rows = await unwrap(client.rpc('get_clinic_bookings'))
      return rows.map((row) => ({ ...toBooking(row.booking), fitsSchedule: row.fits_schedule }))
    },

    confirmBooking: (reference) => callForBooking('confirm_booking', { booking_reference: reference }),

    cancelBooking: (reference) => callForBooking('cancel_booking', { booking_reference: reference }),

    setPaymentStatus: (reference, paymentStatus) =>
      callForBooking('set_payment_status', { booking_reference: reference, new_status: paymentStatus }),
  }
}
