import Container from '../../../components/layout/Container.jsx'
import styles from './Section.module.css'

export default function Section({ id, title, tinted = false, children }) {
  return (
    <section id={id} className={`${styles.section} ${tinted ? styles.tinted : ''}`}>
      <Container>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </Container>
    </section>
  )
}
