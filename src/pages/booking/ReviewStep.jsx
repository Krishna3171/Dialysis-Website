import Button from '../../components/ui/Button.jsx'
import ButtonRow from '../../components/ui/ButtonRow.jsx'
import Note from '../../components/ui/Note.jsx'
import BookingSummary from '../../features/booking/components/BookingSummary.jsx'
import { useSettings } from '../../features/settings/SettingsContext.js'
import { paymentService } from '../../services/backend.js'
import { formatPrice } from '../../utils/formatPrice.js'

export default function ReviewStep({ slot, patient, isBooking, onBook, onBack }) {
  const { settings } = useSettings()
  const price = formatPrice(settings.priceInr)
  const bookLabel = paymentService ? `Pay ${price} and book` : 'Book this slot'

  return (
    <>
      <BookingSummary
        slot={slot}
        extraRows={[
          ['Patient', patient.name],
          ['Mobile number', patient.phone],
          ['Price', price],
        ]}
      />
      <p>The clinic checks every booking before confirming it. Rescheduling is free.</p>
      <Note>
        {paymentService
          ? 'This is a demo. No money will be taken.'
          : 'You are not paying anything online for this booking.'}
      </Note>
      <ButtonRow>
        <Button onClick={onBook} disabled={isBooking}>
          {isBooking ? 'Booking…' : bookLabel}
        </Button>
        <Button variant="secondary" onClick={onBack} disabled={isBooking}>
          Change details
        </Button>
      </ButtonRow>
    </>
  )
}
