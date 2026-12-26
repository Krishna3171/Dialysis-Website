import RadioTile from '../../../../components/ui/RadioTile.jsx'
import styles from './ChairPicker.module.css'
import PickerGroup from './PickerGroup.jsx'

export default function ChairPicker({ chairCount, freeChairs, value, onChange }) {
  const chairs = Array.from({ length: chairCount }, (_, index) => index + 1)

  return (
    <PickerGroup legend="Chair">
      <div className={styles.station}>Nurses’ station</div>
      <div className={styles.chairs}>
        {chairs.map((number) => {
          const isFree = freeChairs.includes(number)

          return (
            <RadioTile
              key={number}
              className={styles.chair}
              name="chair"
              value={number}
              checked={number === value}
              disabled={!isFree}
              onChange={() => onChange(number)}
            >
              <span className={styles.name}>Chair {number}</span>
              <span>{isFree ? 'Free' : 'Taken'}</span>
            </RadioTile>
          )
        })}
      </div>
    </PickerGroup>
  )
}
