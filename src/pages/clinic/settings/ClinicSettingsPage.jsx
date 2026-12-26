import TaskPage from '../../../components/layout/TaskPage.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import { useSettings } from '../../../features/settings/SettingsContext.js'
import ClinicNav from '../ClinicNav.jsx'
import Closures from './Closures.jsx'
import SettingsForm from './SettingsForm.jsx'

export default function ClinicSettingsPage() {
  const { settings, error, reload } = useSettings()

  return (
    <TaskPage title="Clinic settings">
      <ClinicNav />
      <ErrorMessage error={error} />
      {!settings && !error && <p>Loading settings…</p>}
      {settings && (
        <>
          <SettingsForm settings={settings} onSaved={reload} />
          <Closures closures={settings.closures} onChanged={reload} />
        </>
      )}
    </TaskPage>
  )
}
