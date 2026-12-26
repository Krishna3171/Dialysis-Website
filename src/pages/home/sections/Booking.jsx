import { Link } from 'react-router'
import Button from '../../../components/ui/Button.jsx'
import styles from './Booking.module.css'
import NextSlots from './NextSlots.jsx'
import Section from './Section.jsx'

export default function Booking() {
  return (
    <Section id="booking" title="Book a session online" tinted>
      <div className={styles.columns}>
        <div>
          <p>
            Choose a free chair, add the patient’s details and book. The clinic then checks and confirms your
            booking.
          </p>
          <p className={styles.policy}>
            Rescheduling is free. To cancel a booking, please speak to the clinic first.
          </p>
          <div className={styles.actions}>
            <Button to="/book">Book a slot</Button>
            <Link to="/my-bookings">See or change a booking</Link>
          </div>
        </div>
        <NextSlots />
      </div>
    </Section>
  )
}
