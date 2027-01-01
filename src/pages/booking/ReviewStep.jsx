import Button from '../../components/ui/Button.jsx'
import ButtonRow from '../../components/ui/ButtonRow.jsx'
import Note from '../../components/ui/Note.jsx'
import BookingSummary from '../../features/booking/components/BookingSummary.jsx'
import { useSettings } from '../../features/settings/SettingsContext.js'
import { formatPrice } from '../../utils/formatPrice.js'

export default function ReviewStep({ slot, patient, isBooking, onBook, onBack }) {
  const { settings } = useSettings()

  return (
    <>
      <BookingSummary
        slot={slot}
        extraRows={[
          ['Patient', patient.name],
          ['Mobile number', patient.phone],
          ['Price', formatPrice(settings.priceInr)],
        ]}
      />
      <p>The clinic checks every booking before confirming it. Rescheduling is free.</p>
      <Note>You’ll see how to pay after you book.</Note>
      <ButtonRow>
        <Button onClick={onBook} disabled={isBooking}>
          {isBooking ? 'Booking…' : 'Book this slot'}
        </Button>
        <Button variant="secondary" onClick={onBack} disabled={isBooking}>
          Change details
        </Button>
      </ButtonRow>
    </>
  )
}
