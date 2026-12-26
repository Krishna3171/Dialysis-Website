import { reasons } from '../../../content/home.js'
import styles from './Reasons.module.css'
import Section from './Section.jsx'

export default function Reasons() {
  return (
    <Section id="why-us" title="Why patients choose RenoLife" tinted>
      <ul className={styles.list}>
        {reasons.map(({ title, text }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p className={styles.text}>{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
