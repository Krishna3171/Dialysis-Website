import TaskPage from '../../../components/layout/TaskPage.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import { useAsyncAction } from '../../../hooks/useAsyncAction.js'
import { useAsyncData } from '../../../hooks/useAsyncData.js'
import { bookingService } from '../../../services/backend.js'
import ClinicNav from '../ClinicNav.jsx'
import ClinicBooking from './ClinicBooking.jsx'
import styles from './ClinicBookingsPage.module.css'

export default function ClinicBookingsPage() {
  const { data: bookings, error, isLoading, reload } = useAsyncData(bookingService.listClinicBookings)
  const change = useAsyncAction(async (applyChange, ...args) => {
    await applyChange(...args)
    reload()
  })

  return (
    <TaskPage title="Clinic bookings">
      <ClinicNav />
      <ErrorMessage error={error ?? change.error} />
      {isLoading && <p>Loading bookings…</p>}
      {bookings?.length === 0 && <p>There are no bookings from today on.</p>}
      {bookings?.length > 0 && (
        <ul className={styles.list}>
          {bookings.map((booking) => (
            <ClinicBooking
              key={booking.reference}
              booking={booking}
              isBusy={change.isPending}
              onConfirm={() => change.run(bookingService.confirmBooking, booking.reference)}
              onPaymentChange={(paymentStatus) =>
                change.run(bookingService.setPaymentStatus, booking.reference, paymentStatus)
              }
              onCancel={() => change.run(bookingService.cancelBooking, booking.reference)}
            />
          ))}
        </ul>
      )}
    </TaskPage>
  )
}
