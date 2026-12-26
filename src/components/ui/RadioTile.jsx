import styles from './RadioTile.module.css'

/** A native radio button, or checkbox, drawn as a tile. Restyle it with the --tile-* variables. */
export default function RadioTile({ className = '', type = 'radio', children, ...inputProps }) {
  return (
    <label className={`${styles.tile} ${className}`}>
      <input className={styles.input} type={type} {...inputProps} />
      {children}
    </label>
  )
}
