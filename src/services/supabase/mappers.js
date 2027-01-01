const toIso = (timestamp) => new Date(timestamp).toISOString()

export const toSession = (row) => ({
  startsAt: toIso(row.starts_at),
  endsAt: toIso(row.ends_at),
  freeChairs: row.free_chairs,
})

export const toBooking = (row) => ({
  reference: row.reference,
  startsAt: toIso(row.starts_at),
  endsAt: toIso(row.ends_at),
  chairNumber: row.chair_number,
  priceInr: row.price_inr,
  status: row.status,
  paymentStatus: row.payment_status,
  paymentReference: row.payment_reference,
  patient: {
    name: row.patient_name,
    phone: row.patient_phone,
    hadDialysis: row.had_dialysis,
  },
})

// The database returns times as "09:00:00".
const toHoursAndMinutes = (time) => time.slice(0, 5)

export const toSettings = (row, closureRows) => ({
  opensAt: toHoursAndMinutes(row.opens_at),
  closesAt: toHoursAndMinutes(row.closes_at),
  sessionMinutes: row.session_minutes,
  gapMinutes: row.gap_minutes,
  openWeekdays: row.open_weekdays,
  chairCount: row.chair_count,
  priceInr: row.price_inr,
  bookingWindowDays: row.booking_window_days,
  maxOpenBookings: row.max_open_bookings,
  upiId: row.upi_id,
  upiPayeeName: row.upi_payee_name,
  closures: closureRows.map(({ closed_on }) => closed_on),
})

export const toSettingsRow = (settings) => ({
  opens_at: settings.opensAt,
  closes_at: settings.closesAt,
  session_minutes: settings.sessionMinutes,
  gap_minutes: settings.gapMinutes,
  open_weekdays: settings.openWeekdays,
  chair_count: settings.chairCount,
  price_inr: settings.priceInr,
  booking_window_days: settings.bookingWindowDays,
  max_open_bookings: settings.maxOpenBookings,
  upi_id: settings.upiId,
  upi_payee_name: settings.upiPayeeName,
})
