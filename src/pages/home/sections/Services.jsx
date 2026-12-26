import { services } from '../../../content/home.js'
import Section from './Section.jsx'
import styles from './Services.module.css'

export default function Services() {
  return (
    <Section id="services" title="What we do">
      <ul className={styles.list}>
        {services.map(({ title, text }) => (
          <li key={title} className={styles.row}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
