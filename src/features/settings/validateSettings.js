import { parseTime } from '../../utils/clinicTime.js'
import { isUpiId } from '../payment/upi.js'

/** Allowed ranges. The database enforces the same ones. */
export const SETTING_LIMITS = {
  sessionMinutes: { min: 30, max: 720 },
  gapMinutes: { min: 0, max: 240 },
  chairCount: { min: 1, max: 100 },
  priceInr: { min: 0, max: 1000000 },
  bookingWindowDays: { min: 1, max: 60 },
  maxOpenBookings: { min: 1, max: 60 },
}

/** Returns a message for each setting that needs fixing. */
export function validateSettings(settings) {
  const errors = {}

  if (!settings.opensAt) errors.opensAt = 'Enter an opening time'
  if (!settings.closesAt) errors.closesAt = 'Enter a closing time'
  if (settings.openWeekdays.length === 0) errors.openWeekdays = 'Choose at least one day'

  for (const [name, { min, max }] of Object.entries(SETTING_LIMITS)) {
    const value = settings[name]
    if (!Number.isInteger(value) || value < min || value > max) {
      errors[name] = `Enter a whole number from ${min} to ${max}`
    }
  }

  // An empty UPI ID is fine: it turns the QR code off.
  if (settings.upiId && !isUpiId(settings.upiId)) errors.upiId = 'Enter a UPI ID like name@bank'
  if (settings.upiId && !settings.upiPayeeName) errors.upiPayeeName = 'Enter the name on the UPI account'

  const canCompareTimes = !errors.opensAt && !errors.closesAt && !errors.sessionMinutes
  if (
    canCompareTimes &&
    parseTime(settings.closesAt) - parseTime(settings.opensAt) < settings.sessionMinutes
  ) {
    errors.closesAt = 'Close late enough to fit at least one session'
  }

  return errors
}
