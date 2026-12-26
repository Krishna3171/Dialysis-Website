export const BOOKING_STATUS = {
  AWAITING: 'awaiting',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
}

/** Backends check this again, so it only decides what to show. */
export const canReschedule = ({ status, startsAt }) =>
  status !== BOOKING_STATUS.CANCELLED && new Date(startsAt) > new Date()

export const STATUS_LABELS = {
  [BOOKING_STATUS.AWAITING]: 'Awaiting clinic confirmation',
  [BOOKING_STATUS.CONFIRMED]: 'Confirmed',
  [BOOKING_STATUS.CANCELLED]: 'Cancelled',
}
