import { AppError, ERROR_CODE, isErrorCode } from '../AppError.js'

const AUTH_ERROR_CODES = {
  otp_expired: ERROR_CODE.WRONG_CODE,
  over_email_send_rate_limit: ERROR_CODE.TOO_MANY_EMAILS,
  over_request_rate_limit: ERROR_CODE.TOO_MANY_EMAILS,
}

function toAppError(error) {
  // Our database functions use an error code as the whole message.
  if (isErrorCode(error.message)) return new AppError(error.message)

  const authCode = AUTH_ERROR_CODES[error.code]
  if (authCode) return new AppError(authCode)

  console.error(error)
  return new AppError(ERROR_CODE.UNEXPECTED, { cause: error })
}

/** Waits for a Supabase request, then returns its data or throws an AppError. */
export async function unwrap(request) {
  const { data, error } = await request
  if (error) throw toAppError(error)
  return data
}
