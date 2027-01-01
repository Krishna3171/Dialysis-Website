const UPI_ID_PATTERN = /^[a-z0-9._-]{2,100}@[a-z][a-z0-9]{1,49}$/i
const UPI_REFERENCE_PATTERN = /^\d{12}$/

export const isUpiId = (value) => UPI_ID_PATTERN.test(value)

export const isUpiReference = (value) => UPI_REFERENCE_PATTERN.test(value)

/** People often copy the number with spaces. */
export const normaliseUpiReference = (value) => value.replace(/\s/g, '')

/** What a UPI app reads from the QR code: who to pay, how much and what for. */
export function createUpiLink({ upiId, payeeName, amountInr, note }) {
  const details = [
    ['pn', payeeName],
    ['am', amountInr.toFixed(2)],
    ['cu', 'INR'],
    ['tn', note],
  ].map(([key, value]) => `${key}=${encodeURIComponent(value)}`)

  // Some UPI apps do not accept an encoded "@", so the checked ID goes in as it is.
  return `upi://pay?pa=${upiId}&${details.join('&')}`
}
