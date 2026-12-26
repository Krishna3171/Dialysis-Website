import { Link } from 'react-router'
import styles from './Button.module.css'

/** Renders a router link (`to`), a normal link (`href`) or a button. */
export default function Button({ variant = 'primary', className = '', to, href, type = 'button', ...props }) {
  const classNames = `${styles.button} ${styles[variant]} ${className}`

  if (to) return <Link className={classNames} to={to} {...props} />
  if (href) return <a className={classNames} href={href} {...props} />
  return <button className={classNames} type={type} {...props} />
}
