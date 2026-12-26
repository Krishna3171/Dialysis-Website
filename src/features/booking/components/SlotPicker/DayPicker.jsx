import RadioTile from '../../../../components/ui/RadioTile.jsx'
import { formatDate } from '../../../../utils/clinicTime.js'
import styles from './DayPicker.module.css'
import PickerGroup from './PickerGroup.jsx'

export default function DayPicker({ days, value, onChange }) {
  return (
    <PickerGroup legend="Day">
      <div className={styles.days}>
        {days.map(({ dateKey, isBookable, reason }) => (
          <RadioTile
            key={dateKey}
            className={styles.day}
            name="day"
            value={dateKey}
            checked={dateKey === value}
            disabled={!isBookable}
            aria-label={`${formatDate(dateKey)}${isBookable ? '' : `, ${reason.toLowerCase()}`}`}
            onChange={() => onChange(dateKey)}
          >
            <span className={styles.weekday}>{formatDate(dateKey, { weekday: 'short' })}</span>
            <span className={styles.date}>{formatDate(dateKey, { day: 'numeric' })}</span>
            <span className={styles.weekday}>
              {isBookable ? formatDate(dateKey, { month: 'short' }) : reason}
            </span>
          </RadioTile>
        ))}
      </div>
    </PickerGroup>
  )
}
