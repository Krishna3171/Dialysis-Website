import { Link } from 'react-router'
import TaskPage from '../../components/layout/TaskPage.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import PhoneLink from '../../components/ui/PhoneLink.jsx'
import { BOOKING_STATUS, canReschedule } from '../../features/booking/bookingStatus.js'
import BookingSummary from '../../features/booking/components/BookingSummary.jsx'
import StatusBadge from '../../features/booking/components/StatusBadge.jsx'
import { PAYMENT_LABELS } from '../../features/payment/paymentStatus.js'
import PaymentPanel from '../../features/payment/components/PaymentPanel.jsx'
import { formatPrice } from '../../utils/formatPrice.js'
import { useBooking } from './useBooking.js'

const STATUS_MESSAGES = {
  [BOOKING_STATUS.AWAITING]:
    'Your chair is held. The clinic will check your booking and payment, then confirm it. They may ask to see your prescription and recent reports.',
  [BOOKING_STATUS.CONFIRMED]: 'The clinic has confirmed your session. We look forward to seeing you.',
  [BOOKING_STATUS.CANCELLED]: 'The clinic has cancelled this booking, and the chair has been released.',
}

function BookingDetails({ booking, onChanged }) {
  const { reference, patient, status, priceInr, paymentStatus } = booking

  return (
    <>
      <div>
        <StatusBadge status={status} />
      </div>
      <p>{STATUS_MESSAGES[status]}</p>
      <PaymentPanel booking={booking} onChanged={onChanged} />
      <BookingSummary
        slot={booking}
        extraRows={[
          ['Patient', patient.name],
          ['Price', formatPrice(priceInr)],
          ['Payment', PAYMENT_LABELS[paymentStatus]],
          ['Reference', reference],
        ]}
      />
      {canReschedule(booking) && (
        <>
          <div>
            <Button variant="secondary" to={`/my-bookings/${reference}/reschedule`}>
              Reschedule for free
            </Button>
          </div>
          <p>
            Need to cancel? Please speak to the clinic: <PhoneLink />
          </p>
        </>
      )}
    </>
  )
}

export default function BookingDetailsPage() {
  const { data: booking, error, isLoading, reload } = useBooking()

  return (
    <TaskPage title="Your booking" focusTitle>
      {isLoading && <p>Loading your booking…</p>}
      <ErrorMessage error={error} />
      {booking && <BookingDetails booking={booking} onChanged={reload} />}
      <p>
        <Link to="/my-bookings">See all your bookings</Link>
      </p>
    </TaskPage>
  )
}
