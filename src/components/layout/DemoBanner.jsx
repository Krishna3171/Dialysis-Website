import { Link } from 'react-router'
import { isDemo } from '../../services/backend.js'
import styles from './DemoBanner.module.css'

export default function DemoBanner() {
  if (!isDemo) return null

  return (
    <aside className={styles.banner} aria-label="Demo notice">
      Demo with sample slots. Nothing is really booked or paid for. <Link to="/clinic">See the clinic’s view</Link>
    </aside>
  )
}
