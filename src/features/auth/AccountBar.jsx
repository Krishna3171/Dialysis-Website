import Button from '../../components/ui/Button.jsx'
import { authService } from '../../services/backend.js'
import styles from './AccountBar.module.css'
import { useAuth } from './AuthContext.js'

export default function AccountBar() {
  const { user } = useAuth()

  return (
    <div className={styles.bar}>
      <p className={styles.email}>Signed in as {user.email}</p>
      <Button variant="secondary" onClick={authService.signOut}>
        Sign out
      </Button>
    </div>
  )
}
