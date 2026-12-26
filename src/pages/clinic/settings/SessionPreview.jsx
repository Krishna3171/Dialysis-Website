import Note from '../../../components/ui/Note.jsx'
import { getDailySessions } from '../../../features/settings/dailySessions.js'
import { validateSettings } from '../../../features/settings/validateSettings.js'
import { formatMinutesRange } from '../../../utils/clinicTime.js'

/** Shows what the settings would mean before they are saved. */
export default function SessionPreview({ settings }) {
  const errors = validateSettings(settings)
  if (errors.opensAt || errors.closesAt || errors.sessionMinutes || errors.gapMinutes) return null

  const times = getDailySessions(settings).map(({ start, end }) => formatMinutesRange(start, end))

  return (
    <Note>
      {times.length} {times.length === 1 ? 'session' : 'sessions'} a day: {times.join(', ')}
    </Note>
  )
}
