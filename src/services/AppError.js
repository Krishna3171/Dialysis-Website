export const ERROR_CODE = {
  SLOT_UNAVAILABLE: 'slot-unavailable',
  TOO_MANY_BOOKINGS: 'too-many-bookings',
  NOT_FOUND: 'not-found',
  NOT_ALLOWED: 'not-allowed',
  NOT_SIGNED_IN: 'not-signed-in',
  STAFF_ONLY: 'staff-only',
  PAYMENT_REFERENCE_USED: 'payment-reference-used',
  WRONG_CODE: 'wrong-code',
  TOO_MANY_EMAILS: 'too-many-emails',
  UNEXPECTED: 'unexpected',
}

const MESSAGES = {
  [ERROR_CODE.SLOT_UNAVAILABLE]: 'That chair is no longer free. Choose another slot.',
  [ERROR_CODE.TOO_MANY_BOOKINGS]:
    'You have reached the limit for upcoming bookings. Please call the clinic to book more.',
  [ERROR_CODE.NOT_FOUND]: 'We could not find that booking in your account.',
  [ERROR_CODE.NOT_ALLOWED]: 'This booking can no longer be changed.',
  [ERROR_CODE.NOT_SIGNED_IN]: 'Sign in to continue.',
  [ERROR_CODE.STAFF_ONLY]: 'Only clinic staff can do that.',
  [ERROR_CODE.PAYMENT_REFERENCE_USED]:
    'That reference number belongs to another booking. Check the number, or call the clinic.',
  [ERROR_CODE.WRONG_CODE]: 'That code is wrong or has expired. Check it, or ask for a new one.',
  [ERROR_CODE.TOO_MANY_EMAILS]: 'Too many codes requested. Wait a few minutes, then try again.',
  [ERROR_CODE.UNEXPECTED]: 'Something went wrong. Check your connection and try again.',
}

export const isErrorCode = (value) => Object.hasOwn(MESSAGES, value)

/** An error with a message that is safe and useful to show on screen. */
export class AppError extends Error {
  constructor(code, options) {
    super(MESSAGES[code], options)
    this.name = 'AppError'
    this.code = code
  }
}
