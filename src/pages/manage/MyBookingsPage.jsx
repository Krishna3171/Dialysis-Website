import { Link } from 'react-router'
import TaskPage from '../../components/layout/TaskPage.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import AccountBar from '../../features/auth/AccountBar.jsx'
import StatusBadge from '../../features/booking/components/StatusBadge.jsx'
import { formatSlot } from '../../features/booking/formatSlot.js'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { bookingService } from '../../services/backend.js'
import styles from './MyBookingsPage.module.css'

export default function MyBookingsPage() {
  const { data: bookings, error, isLoading } = useAsyncData(bookingService.listMyBookings)

  return (
    <TaskPage title="Your bookings">
      <AccountBar />
      {isLoading && <p>Loading your bookings…</p>}
      <ErrorMessage error={error} />
      {bookings?.length === 0 && <p>You have no bookings yet.</p>}
      {bookings?.length > 0 && (
        <ul className={styles.list}>
          {bookings.map((booking) => (
            <li key={booking.reference} className={styles.booking}>
              <Link to={`/my-bookings/${booking.reference}`}>{formatSlot(booking)}</Link>
              <StatusBadge status={booking.status} />
            </li>
          ))}
        </ul>
      )}
      <div>
        <Button to="/book">Book a slot</Button>
      </div>
    </TaskPage>
  )
}
