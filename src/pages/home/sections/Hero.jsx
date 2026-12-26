import Container from '../../../components/layout/Container.jsx'
import Button from '../../../components/ui/Button.jsx'
import styles from './Hero.module.css'
import TreatmentRoom from './TreatmentRoom.jsx'

export default function Hero() {
  return (
    <section>
      <Container className={styles.hero}>
        <div>
          <h1>Dialysis care you can trust</h1>
          <p className={styles.lead}>
            RenoLife is the dialysis unit at Medsovis Hospital, Gurugram. We provide safe, structured treatment
            and a team that takes time for you and your family.
          </p>
          <div className={styles.actions}>
            <Button to="/#services">See our services</Button>
            <Button to="/#visit" variant="secondary">
              Find us
            </Button>
          </div>
        </div>
        <TreatmentRoom className={styles.picture} />
      </Container>
    </section>
  )
}
