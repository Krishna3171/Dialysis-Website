import { NavLink } from 'react-router'
import AccountBar from '../../features/auth/AccountBar.jsx'
import styles from './ClinicNav.module.css'

export default function ClinicNav() {
  return (
    <>
      <AccountBar />
      <nav className={styles.nav} aria-label="Clinic">
        <NavLink to="/clinic" end>
          Bookings
        </NavLink>
        <NavLink to="/clinic/settings">Settings</NavLink>
      </nav>
    </>
  )
}
