import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import PhoneLink from '../../../components/ui/PhoneLink.jsx'
import { bookingService } from '../../../services/backend.js'
import { formatPrice } from '../../../utils/formatPrice.js'
import { BOOKING_STATUS } from '../../booking/bookingStatus.js'
import { useSettings } from '../../settings/SettingsContext.js'
import { PAYMENT_STATUS } from '../paymentStatus.js'
import styles from './PaymentPanel.module.css'
import PaymentReferenceForm from './PaymentReferenceForm.jsx'
import UpiQr from './UpiQr.jsx'

function PayByUpi({ booking, onSubmit }) {
  const { settings, error } = useSettings()

  if (error) return <ErrorMessage error={error} />
  if (!settings) return <p>Loading payment details…</p>
  if (!settings.upiId) {
    return (
      <p>
        Please ask the clinic how to pay: <PhoneLink />
      </p>
    )
  }

  return (
    <>
      <UpiQr
        upiId={settings.upiId}
        payeeName={settings.upiPayeeName}
        amountInr={booking.priceInr}
        reference={booking.reference}
      />
      <PaymentReferenceForm onSubmit={onSubmit} />
    </>
  )
}

function SubmittedPayment({ booking, onSubmit }) {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return (
      <PaymentReferenceForm
        initialReference={booking.paymentReference}
        onSubmit={async (upiReference) => {
          await onSubmit(upiReference)
          setIsEditing(false)
        }}
      />
    )
  }

  return (
    <>
      <p>
        You sent UPI reference {booking.paymentReference}. The clinic will check that the payment has arrived.
      </p>
      <div>
        <Button variant="secondary" onClick={() => setIsEditing(true)}>
          Correct the number
        </Button>
      </div>
    </>
  )
}

/** Shows how to pay for a booking, or what has happened to the payment. */
export default function PaymentPanel({ booking, onChanged }) {
  const { reference, status, paymentStatus, priceInr } = booking
  const isCancelled = status === BOOKING_STATUS.CANCELLED
  const price = formatPrice(priceInr)

  if (isCancelled) {
    const mayNeedRefund = [PAYMENT_STATUS.SUBMITTED, PAYMENT_STATUS.RECEIVED].includes(paymentStatus)
    if (paymentStatus === PAYMENT_STATUS.REFUNDED) return <p>The clinic has refunded your payment.</p>
    if (!mayNeedRefund) return null
    return (
      <p>
        To ask about a refund, please speak to the clinic: <PhoneLink />
      </p>
    )
  }

  const submitPayment = async (upiReference) => {
    await bookingService.submitPayment(reference, upiReference)
    onChanged()
  }

  return (
    <section className={styles.panel} aria-label="Payment">
      <h2 className={styles.title}>
        {paymentStatus === PAYMENT_STATUS.UNPAID ? `Pay ${price} by UPI` : 'Payment'}
      </h2>
      {paymentStatus === PAYMENT_STATUS.UNPAID && <PayByUpi booking={booking} onSubmit={submitPayment} />}
      {paymentStatus === PAYMENT_STATUS.SUBMITTED && (
        <SubmittedPayment booking={booking} onSubmit={submitPayment} />
      )}
      {paymentStatus === PAYMENT_STATUS.RECEIVED && <p>The clinic has received your {price}.</p>}
    </section>
  )
}
