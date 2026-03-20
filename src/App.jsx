import CtaButton from './components/CtaButton'
import Section from './components/Section'
import TrustCard from './components/TrustCard'
import './App.css'

const PHONE = '89059999240'
const PHONE_LINK = `tel:${PHONE}`
const MAP_LINK = 'https://maps.app.goo.gl/fFdN1FR6PfLR1WfQ6?g_st=aw'

const services = [
  {
    title: 'In-Center Hemodialysis',
    text: 'Comfortable, supervised dialysis sessions with trained clinicians and modern monitoring equipment.',
  },
  {
    title: 'Diet and Lifestyle Guidance',
    text: 'Personalized kidney-friendly nutrition and care guidance to support treatment outcomes.',
  },
  {
    title: 'Continuous Patient Support',
    text: 'A responsive care team that helps patients and families understand each step of dialysis care.',
  },
]

const trustPoints = [
  {
    icon: '24/7',
    title: 'Dedicated Clinical Team',
    text: 'Experienced nephrology-focused professionals committed to safe and compassionate care.',
  },
  {
    icon: 'Q+',
    title: 'Quality-Focused Protocols',
    text: 'Structured treatment pathways, hygiene standards, and regular clinical review for every patient.',
  },
  {
    icon: 'HF',
    title: 'Human-First Experience',
    text: 'A calm environment designed for dignity, comfort, and clear communication with families.',
  },
]

const gallery = [
  {
    src: '/images/facility-1.svg',
    alt: 'Placeholder photo of RenoLife reception area',
  },
  {
    src: '/images/facility-2.svg',
    alt: 'Placeholder photo of RenoLife dialysis floor',
  },
  {
    src: '/images/facility-3.svg',
    alt: 'Placeholder photo of RenoLife patient waiting lounge',
  },
]

function App() {
  return (
    <>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="RenoLife homepage">
          <span className="brand-mark" aria-hidden="true">
            RL
          </span>
          <span>
            <strong>RenoLife</strong>
            <small>Medsovis Hospital Dialysis Unit</small>
          </span>
        </a>
        <nav className="quick-nav" aria-label="Main sections">
          <a href="#services">Services</a>
          <a href="#location">Location</a>
          <a href="#contact">Contact</a>
        </nav>
        <CtaButton href={PHONE_LINK} label={`Call Now: ${PHONE}`} />
      </header>

      <main>
        <section id="home" className="hero reveal">
          <p className="eyebrow">Kidney Care With Compassion</p>
          <h1>
            Dialysis Care You Can Trust at <span>RenoLife</span>
          </h1>
          <p className="lead">
            RenoLife at Medsovis Hospital provides safe, structured, and patient-focused dialysis care to help
            you live with confidence.
          </p>
          <div className="hero-actions">
            <CtaButton href={PHONE_LINK} label="Call Now" />
            <a className="link-btn" href="#services">
              Explore Services
            </a>
          </div>
          <ul className="hero-points" aria-label="Quick center highlights">
            <li>Mon-Sat: 9am to 6pm</li>
            <li>Medsovis Hospital, Sector 52, Gurugram</li>
            <li>Supportive care team and clean treatment environment</li>
          </ul>
        </section>

        <Section
          id="about"
          className="reveal"
          eyebrow="About Us"
          title="Personalized Dialysis Support For Every Stage"
          description="At RenoLife, we combine clinical precision with a warm, respectful patient experience. Our dialysis unit is designed to make treatment days easier for patients and reassuring for families."
        >
          <div className="about-cards">
            <article>
              <h3>Our Mission</h3>
              <p>
                Deliver dependable dialysis care with empathy, safety, and transparent communication at every
                visit.
              </p>
            </article>
            <article>
              <h3>Our Setting</h3>
              <p>
                Located inside Medsovis Hospital, RenoLife provides coordinated care access and trusted medical
                infrastructure.
              </p>
            </article>
          </div>
        </Section>

        <Section
          id="services"
          className="reveal"
          eyebrow="Dialysis Services"
          title="Focused Services For Better Routine Care"
          description="Our center provides dialysis-focused support designed around comfort, consistency, and clinical quality."
        >
          <div className="service-grid">
            {services.map((service) => (
              <article key={service.title} className="service-card">
                <h3>{service.title}</h3>
                <p>{service.text}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="trust"
          className="reveal"
          eyebrow="Why Choose Us"
          title="Built Around Patient Safety and Peace of Mind"
          description="We focus on consistency, cleanliness, and compassionate communication so patients feel informed and supported."
        >
          <div className="trust-grid">
            {trustPoints.map((point) => (
              <TrustCard key={point.title} icon={point.icon} title={point.title} text={point.text} />
            ))}
          </div>
        </Section>

        <Section
          id="photos"
          className="reveal"
          eyebrow="Facility Photos"
          title="A Glimpse of RenoLife"
          description="Dummy placeholders are used for now and can be replaced with real center photos anytime."
        >
          <div className="photo-grid">
            {gallery.map((photo) => (
              <figure key={photo.src} className="photo-card">
                <img src={photo.src} alt={photo.alt} loading="lazy" />
              </figure>
            ))}
          </div>
        </Section>

        <Section
          id="location"
          className="reveal"
          eyebrow="Location and Timings"
          title="Visit RenoLife at Medsovis Hospital"
          description="Conveniently located in Gurugram with clearly defined treatment hours."
        >
          <div className="location-card">
            <h3>RenoLife Dialysis Center</h3>
            <p>Medsovis Hospital, Sector 52, Gurugram</p>
            <p>Working Days: Mon-Sat</p>
            <p>Timing: 9am to 6pm</p>
            <div className="location-actions">
              <CtaButton href={MAP_LINK} label="Get Directions" external />
              <CtaButton href={PHONE_LINK} label="Call the Center" />
            </div>
          </div>
        </Section>

        <Section
          id="contact"
          className="contact reveal"
          eyebrow="Contact Us"
          title="Speak With Our Dialysis Team"
          description="For appointment guidance and dialysis-related queries, call our center directly."
        >
          <div className="contact-box">
            <a className="phone-pill" href={PHONE_LINK} aria-label={`Call RenoLife at ${PHONE}`}>
              {PHONE}
            </a>
            <p>Our team will help you with next steps and treatment information.</p>
          </div>
        </Section>

        <section className="disclaimer reveal" aria-label="Medical disclaimer">
          <h2>Important Medical Notice</h2>
          <p>
            This website is for informational purposes only and does not replace professional medical advice,
            diagnosis, or treatment.
          </p>
          <p>If you have a medical emergency, please call emergency services immediately or visit the nearest emergency department.</p>
        </section>
      </main>

      <a className="floating-call" href={PHONE_LINK} aria-label="Call RenoLife now">
        Call Now
      </a>

      <footer className="footer">
        <p>RenoLife Dialysis Unit, Medsovis Hospital, Sector 52, Gurugram</p>
        <p>Mon-Sat | 9am to 6pm</p>
      </footer>
    </>
  )
}

export default App
