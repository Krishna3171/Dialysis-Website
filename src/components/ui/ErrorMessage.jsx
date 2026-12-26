import styles from './ErrorMessage.module.css'

/** Announces a problem that affects the whole form or page. */
export default function ErrorMessage({ error }) {
  if (!error) return null

  return (
    <p className={styles.message} role="alert">
      {error.message}
    </p>
  )
}
