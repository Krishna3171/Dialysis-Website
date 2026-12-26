import { photos } from '../../../content/home.js'
import styles from './Photos.module.css'
import Section from './Section.jsx'

export default function Photos() {
  return (
    <Section id="photos" title="Inside the unit">
      <ul className={styles.grid}>
        {photos.map(({ caption, alt, src }) => (
          <li key={caption}>
            <figure className={styles.figure}>
              {src ? (
                <img className={styles.frame} src={src} alt={alt} loading="lazy" />
              ) : (
                <div className={`${styles.frame} ${styles.placeholder}`}>Photo to be added</div>
              )}
              <figcaption className={styles.caption}>{caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  )
}
