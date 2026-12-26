import { Link } from 'react-router'
import { useAsyncData } from '../../../hooks/useAsyncData.js'
import { bookingService } from '../../../services/backend.js'
import { formatDate, formatTimeRange, toClinicTime } from '../../../utils/clinicTime.js'
import styles from './NextSlots.module.css'

const SLOT_COUNT = 3
const SHORT_DATE = { weekday: 'short', day: 'numeric', month: 'short' }

async function loadNextSessions() {
  const sessions = await bookingService.getAvailability()
  return sessions.filter(({ freeChairs }) => freeChairs.length > 0).slice(0, SLOT_COUNT)
}

export default function NextSlots() {
  const { data: sessions, error } = useAsyncData(loadNextSessions)

  return (
    <div>
      <h3>Next free slots</h3>
      {error && <p>Free slots could not be loaded. Please try again later.</p>}
      {sessions?.length === 0 && <p>There are no free slots right now.</p>}
      <ul className={styles.list}>
        {sessions?.map(({ startsAt, endsAt, freeChairs }) => (
          <li key={startsAt}>
            <Link className={styles.slot} to={`/book?start=${encodeURIComponent(startsAt)}`}>
              <span>
                {formatDate(toClinicTime(startsAt).dateKey, SHORT_DATE)}, {formatTimeRange(startsAt, endsAt)}
              </span>
              <span className={styles.count}>{freeChairs.length} free</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
