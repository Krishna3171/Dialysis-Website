import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import Container from './Container.jsx'
import styles from './TaskPage.module.css'

const focusElement = (element) => element?.focus()

/**
 * The frame for pages where people get something done, such as booking.
 * Set `focusTitle` when the title changes in place, so screen readers announce it.
 */
export default function TaskPage({ title, intro, focusTitle = false, children }) {
  useDocumentTitle(title)

  return (
    <Container className={styles.page} narrow>
      <h1 key={title} className={styles.title} ref={focusTitle ? focusElement : undefined} tabIndex={-1}>
        {title}
      </h1>
      {intro && <p className={styles.intro}>{intro}</p>}
      <div className={styles.content}>{children}</div>
    </Container>
  )
}
