import RadioTile from '../../../../components/ui/RadioTile.jsx'
import { formatTimeRange } from '../../../../utils/clinicTime.js'
import PickerGroup from './PickerGroup.jsx'
import styles from './SessionPicker.module.css'

export default function SessionPicker({ sessions, value, onChange }) {
  return (
    <PickerGroup legend="Time">
      <div className={styles.sessions}>
        {sessions.map(({ startsAt, endsAt, freeChairs }) => (
          <RadioTile
            key={startsAt}
            name="session"
            value={startsAt}
            checked={startsAt === value}
            disabled={freeChairs.length === 0}
            onChange={() => onChange(startsAt)}
          >
            <span className={styles.label}>{formatTimeRange(startsAt, endsAt)}</span>
            <span>{freeChairs.length > 0 ? `${freeChairs.length} free` : 'Full'}</span>
          </RadioTile>
        ))}
      </div>
    </PickerGroup>
  )
}
