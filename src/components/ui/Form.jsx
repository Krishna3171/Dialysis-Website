import styles from './Form.module.css'

export default function Form({ className = '', ...props }) {
  return <form className={`${styles.form} ${className}`} {...props} />
}
