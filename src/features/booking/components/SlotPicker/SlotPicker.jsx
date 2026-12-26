import ErrorMessage from '../../../../components/ui/ErrorMessage.jsx'
import { useAsyncData } from '../../../../hooks/useAsyncData.js'
import { bookingService } from '../../../../services/backend.js'
import { useSettings } from '../../../settings/SettingsContext.js'
import SlotForm from './SlotForm.jsx'

/** Loads what is free, then lets the person choose a slot. */
export default function SlotPicker(props) {
  const { settings, error: settingsError } = useSettings()
  const { data: sessions, error: sessionsError } = useAsyncData(bookingService.getAvailability)
  const error = settingsError ?? sessionsError

  if (error) return <ErrorMessage error={error} />
  if (!settings || !sessions) return <p>Loading free slots…</p>
  if (!sessions.some(({ freeChairs }) => freeChairs.length > 0)) {
    return <p>There are no free slots right now. Please check again later or call the clinic.</p>
  }

  return <SlotForm settings={settings} sessions={sessions} {...props} />
}
