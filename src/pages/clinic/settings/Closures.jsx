import Button from '../../../components/ui/Button.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import TextField from '../../../components/ui/TextField.jsx'
import { useAsyncAction } from '../../../hooks/useAsyncAction.js'
import { settingsService } from '../../../services/backend.js'
import { formatDate, getClinicNow } from '../../../utils/clinicTime.js'
import styles from './Closures.module.css'

const FULL_DATE = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }

/** One-off closed dates, such as holidays. */
export default function Closures({ closures, onChanged }) {
  const { dateKey: today } = getClinicNow()
  const upcoming = closures.filter((dateKey) => dateKey >= today)

  const change = useAsyncAction(async (applyChange, dateKey) => {
    await applyChange(dateKey)
    onChanged()
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const dateKey = new FormData(form).get('closure')
    if (!closures.includes(dateKey)) change.run(settingsService.addClosure, dateKey)
    form.reset()
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Holidays and closed dates</h2>
      <p>Patients cannot book these days. Bookings already made are not cancelled.</p>
      <ErrorMessage error={change.error} />
      {upcoming.length > 0 && (
        <ul className={styles.list}>
          {upcoming.map((dateKey) => (
            <li key={dateKey} className={styles.closure}>
              {formatDate(dateKey, FULL_DATE)}
              <Button
                variant="secondary"
                aria-label={`Reopen ${formatDate(dateKey, FULL_DATE)}`}
                disabled={change.isPending}
                onClick={() => change.run(settingsService.removeClosure, dateKey)}
              >
                Reopen
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextField label="Date" name="closure" type="date" min={today} required />
        <Button type="submit" variant="secondary" disabled={change.isPending}>
          Close this day
        </Button>
      </form>
    </section>
  )
}
