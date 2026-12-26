import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import About from './sections/About.jsx'
import Booking from './sections/Booking.jsx'
import Hero from './sections/Hero.jsx'
import Photos from './sections/Photos.jsx'
import Reasons from './sections/Reasons.jsx'
import Services from './sections/Services.jsx'
import Visit from './sections/Visit.jsx'

export default function HomePage() {
  useDocumentTitle('Dialysis at Medsovis Hospital, Gurugram')

  return (
    <>
      <Hero />
      <About />
      <Services />
      <Reasons />
      <Photos />
      <Booking />
      <Visit />
    </>
  )
}
