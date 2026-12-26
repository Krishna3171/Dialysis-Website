import { useId } from 'react'
import FieldError from '../../components/ui/FieldError.jsx'
import RadioTile from '../../components/ui/RadioTile.jsx'
import styles from './DialysisHistoryField.module.css'

const OPTIONS = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No, this is the first time' },
]

export default function DialysisHistoryField({ value, error, onChange }) {
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={styles.legend}>Has the patient had dialysis before?</legend>
      <div className={styles.options}>
        {OPTIONS.map((option) => (
          <RadioTile
            key={option.label}
            name="hadDialysis"
            value={String(option.value)}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          >
            {option.label}
          </RadioTile>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
