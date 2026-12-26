import Container from '../../../components/layout/Container.jsx'
import { about } from '../../../content/home.js'
import styles from './About.module.css'

export default function About() {
  return (
    <section id="about" className={styles.about}>
      <Container className={styles.inner}>
        <h2>{about.title}</h2>
        <div className={styles.text}>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Container>
    </section>
  )
}
