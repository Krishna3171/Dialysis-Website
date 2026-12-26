import { useMemo } from 'react'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { settingsService } from '../../services/backend.js'
import { SettingsContext } from './SettingsContext.js'

export default function SettingsProvider({ children }) {
  const { data: settings, error, reload } = useAsyncData(settingsService.getSettings)
  const value = useMemo(() => ({ settings, error, reload }), [settings, error, reload])

  return <SettingsContext value={value}>{children}</SettingsContext>
}
