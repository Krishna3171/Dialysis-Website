const INDIAN_MOBILE = /^[6-9]\d{9}$/

/** Drops spaces, dashes and a leading +91 or 0. */
export const normalisePhone = (phone) => phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')

export const isValidPhone = (phone) => INDIAN_MOBILE.test(normalisePhone(phone))

/** Returns a message for each field that needs fixing. */
export function validatePatient({ name, phone, hadDialysis }) {
  const errors = {}

  if (!name.trim()) errors.name = 'Enter the patient’s name'
  if (!isValidPhone(phone)) errors.phone = 'Enter a 10-digit mobile number'
  if (hadDialysis === null) errors.hadDialysis = 'Choose yes or no'

  return errors
}

/** The form that every backend stores. */
export const toStoredPatient = ({ name, phone, hadDialysis }) => ({
  name: name.trim(),
  phone: normalisePhone(phone),
  hadDialysis,
})
