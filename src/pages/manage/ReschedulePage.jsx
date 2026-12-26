import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import TaskPage from '../../components/layout/TaskPage.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import { canReschedule } from '../../features/booking/bookingStatus.js'
import SlotPicker from '../../features/booking/components/SlotPicker/SlotPicker.jsx'
import { formatSlot } from '../../features/booking/formatSlot.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { bookingService } from '../../services/backend.js'
import { useBooking } from './useBooking.js'

export default function ReschedulePage() {
  const navigate = useNavigate()
  const { data: booking, error: loadError, isLoading } = useBooking()
  const bookingPath = `/my-bookings/${booking?.reference}`

  const [failureCount, setFailureCount] = useState(0)

  const reschedule = useAsyncAction(async (slot) => {
    try {
      await bookingService.rescheduleBooking(booking.reference, slot)
      navigate(bookingPath, { replace: true })
    } catch (error) {
      setFailureCount((count) => count + 1)
      throw error
    }
  })

  if (booking && !canReschedule(booking)) return <Navigate to={bookingPath} replace />

  return (
    <TaskPage
      title="Choose a new slot"
      intro="Rescheduling is free. The clinic will need to confirm the new time."
      focusTitle
    >
      {isLoading && <p>Loading your booking…</p>}
      <ErrorMessage error={loadError ?? reschedule.error} />
      {booking && (
        <>
          <p>Current slot: {formatSlot(booking)}</p>
          <SlotPicker
            // A failure means the free chairs have changed, so start again with fresh ones.
            key={failureCount}
            initialStart={booking.startsAt}
            submitLabel="Move my booking"
            isSubmitting={reschedule.isPending}
            onSubmit={reschedule.run}
          />
          <div>
            <Button to={bookingPath} variant="secondary">
              Keep current slot
            </Button>
          </div>
        </>
      )}
    </TaskPage>
  )
}
