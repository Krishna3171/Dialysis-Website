import { Link } from 'react-router'
import { clinic } from '../../content/clinic.js'
import OpeningHours from '../../features/settings/OpeningHours.jsx'
import PhoneLink from '../ui/PhoneLink.jsx'
import Container from './Container.jsx'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <div>
          <p className={styles.name}>{clinic.name}</p>
          <p>{clinic.address}</p>
          <p>
            <OpeningHours />
          </p>
          <p>
            Phone: <PhoneLink />
          </p>
          <p>
            <Link to="/my-bookings">See or change a booking</Link>
          </p>
          <p>
            <Link to="/clinic">Clinic staff</Link>
          </p>
        </div>
        <p className={styles.notice}>
          This website gives general information and does not replace medical advice. In an emergency, call
          112 or go to the nearest emergency department.
        </p>
      </Container>
    </footer>
  )
}
