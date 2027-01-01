import Button from '../../../components/ui/Button.jsx'
import ButtonRow from '../../../components/ui/ButtonRow.jsx'
import { BOOKING_STATUS } from '../../../features/booking/bookingStatus.js'
import { PAYMENT_STATUS } from '../../../features/payment/paymentStatus.js'
import { formatPrice } from '../../../utils/formatPrice.js'

const { UNPAID, SUBMITTED, RECEIVED, REFUNDED } = PAYMENT_STATUS

function describePayment({ priceInr, paymentStatus, paymentReference }) {
  const price = formatPrice(priceInr)
  const reference = paymentReference ? `, UPI reference ${paymentReference}` : ''

  return {
    [UNPAID]: `Payment: ${price} not paid yet`,
    [SUBMITTED]: `Check your account for ${price}${reference}`,
    [RECEIVED]: `Payment: ${price} received${reference}`,
    [REFUNDED]: `Payment: ${price} refunded${reference}`,
  }[paymentStatus]
}

/** The changes staff can make from each state, as [button label, new status]. */
function getPaymentActions({ status, paymentStatus }) {
  const isCancelled = status === BOOKING_STATUS.CANCELLED

  if (paymentStatus === SUBMITTED) {
    return [
      ['Payment received', RECEIVED],
      ['Payment not found', UNPAID],
    ]
  }
  if (paymentStatus === UNPAID && !isCancelled) return [['Mark as paid', RECEIVED]]
  if (paymentStatus === RECEIVED) {
    return isCancelled ? [['Mark as refunded', REFUNDED]] : [['Undo payment received', UNPAID]]
  }
  return []
}

export default function ClinicPayment({ booking, isBusy, onChange }) {
  return (
    <>
      <p>{describePayment(booking)}</p>
      <ButtonRow>
        {getPaymentActions(booking).map(([label, nextStatus]) => (
          <Button key={label} variant="secondary" disabled={isBusy} onClick={() => onChange(nextStatus)}>
            {label}
          </Button>
        ))}
      </ButtonRow>
    </>
  )
}
