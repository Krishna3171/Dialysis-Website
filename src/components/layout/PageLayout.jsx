import { Outlet } from 'react-router'
import DemoBanner from './DemoBanner.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import styles from './PageLayout.module.css'
import ScrollManager from './ScrollManager.jsx'

export default function PageLayout() {
  return (
    <div className={styles.page}>
      <ScrollManager />
      <DemoBanner />
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
