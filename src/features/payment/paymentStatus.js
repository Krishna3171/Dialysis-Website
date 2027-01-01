export const PAYMENT_STATUS = {
  UNPAID: 'unpaid',
  SUBMITTED: 'submitted',
  RECEIVED: 'received',
  REFUNDED: 'refunded',
}

export const PAYMENT_LABELS = {
  [PAYMENT_STATUS.UNPAID]: 'Not paid yet',
  [PAYMENT_STATUS.SUBMITTED]: 'Being checked by the clinic',
  [PAYMENT_STATUS.RECEIVED]: 'Received',
  [PAYMENT_STATUS.REFUNDED]: 'Refunded',
}
