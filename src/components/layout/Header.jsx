import { Link } from 'react-router'
import { clinic } from '../../content/clinic.js'
import Button from '../ui/Button.jsx'
import Container from './Container.jsx'
import styles from './Header.module.css'

const SECTION_LINKS = [
  { to: '/#about', label: 'About' },
  { to: '/#services', label: 'Services' },
  { to: '/#why-us', label: 'Why us' },
  { to: '/#visit', label: 'Find us' },
]

export default function Header() {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link className={styles.brand} to="/">
          {clinic.name}
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {SECTION_LINKS.map(({ to, label }) => (
            <Link key={to} className={styles.sectionLink} to={to}>
              {label}
            </Link>
          ))}
          <Button to="/book" variant="secondary">
            Book a slot
          </Button>
        </nav>
      </Container>
    </header>
  )
}
