import styles from './PickerGroup.module.css'

export default function PickerGroup({ legend, children }) {
  return (
    <fieldset>
      <legend className={styles.legend}>{legend}</legend>
      {children}
    </fieldset>
  )
}
