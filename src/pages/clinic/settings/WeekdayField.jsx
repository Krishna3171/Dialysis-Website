import { useId } from 'react'
import FieldError from '../../../components/ui/FieldError.jsx'
import RadioTile from '../../../components/ui/RadioTile.jsx'
import { WEEK_FROM_MONDAY, WEEKDAY_NAMES } from '../../../features/settings/openingHours.js'
import styles from './WeekdayField.module.css'

export default function WeekdayField({ value, error, onChange }) {
  const errorId = useId()

  const toggle = (weekday) =>
    onChange(
      value.includes(weekday)
        ? value.filter((item) => item !== weekday)
        : [...value, weekday].sort((a, b) => a - b),
    )

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={styles.legend}>Open days</legend>
      <div className={styles.days}>
        {WEEK_FROM_MONDAY.map((weekday) => (
          <RadioTile
            key={weekday}
            type="checkbox"
            name="openWeekdays"
            checked={value.includes(weekday)}
            aria-label={WEEKDAY_NAMES[weekday]}
            onChange={() => toggle(weekday)}
          >
            {WEEKDAY_NAMES[weekday].slice(0, 3)}
          </RadioTile>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
