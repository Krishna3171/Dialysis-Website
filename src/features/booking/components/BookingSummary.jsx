import { formatDate, formatTimeRange, toClinicTime } from '../../../utils/clinicTime.js'
import styles from './BookingSummary.module.css'

/** Extra rows are [label, value] pairs shown after the slot. */
export default function BookingSummary({ slot, extraRows = [] }) {
  const rows = [
    ['Day', formatDate(toClinicTime(slot.startsAt).dateKey)],
    ['Time', formatTimeRange(slot.startsAt, slot.endsAt)],
    ['Chair', slot.chairNumber],
    ...extraRows,
  ]

  return (
    <dl className={styles.list}>
      {rows.map(([label, value]) => (
        <div key={label} className={styles.row}>
          <dt>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
