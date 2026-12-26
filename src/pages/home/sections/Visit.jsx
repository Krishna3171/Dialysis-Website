import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import PhoneLink from '../../../components/ui/PhoneLink.jsx'
import { clinic } from '../../../content/clinic.js'
import OpeningHours from '../../../features/settings/OpeningHours.jsx'
import { getOpeningStatus } from '../../../features/settings/openingHours.js'
import { useSettings } from '../../../features/settings/SettingsContext.js'
import { getClinicNow } from '../../../utils/clinicTime.js'
import Section from './Section.jsx'
import styles from './Visit.module.css'

export default function Visit() {
  const { settings } = useSettings()
  const [now] = useState(getClinicNow)

  return (
    <Section id="visit" title="Find us">
      <dl className={styles.details}>
        <div>
          <dt className={styles.term}>Address</dt>
          <dd>{clinic.address}</dd>
        </div>
        <div>
          <dt className={styles.term}>Hours</dt>
          <dd>
            <OpeningHours />
          </dd>
          <dd>{settings && getOpeningStatus(now, settings)}</dd>
        </div>
        <div>
          <dt className={styles.term}>Phone</dt>
          <dd>
            <PhoneLink />
          </dd>
        </div>
      </dl>
      <Button href={clinic.mapUrl} target="_blank" rel="noreferrer" variant="secondary">
        Get directions
      </Button>
    </Section>
  )
}
