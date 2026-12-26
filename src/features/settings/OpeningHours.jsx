import { formatOpeningHours } from './openingHours.js'
import { useSettings } from './SettingsContext.js'

/** The clinic's current hours as text, or nothing until they load. */
export default function OpeningHours() {
  const { settings } = useSettings()
  return settings ? formatOpeningHours(settings) : null
}
