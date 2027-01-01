import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import Form from '../../../components/ui/Form.jsx'
import TextField from '../../../components/ui/TextField.jsx'
import { validateSettings } from '../../../features/settings/validateSettings.js'
import { useAsyncAction } from '../../../hooks/useAsyncAction.js'
import { settingsService } from '../../../services/backend.js'
import { focusField } from '../../../utils/focusField.js'
import SessionPreview from './SessionPreview.jsx'
import styles from './SettingsForm.module.css'
import { NUMBER_FIELDS, PAYMENT_FIELDS, toFormValues, toSettings } from './settingsFormValues.js'
import WeekdayField from './WeekdayField.jsx'

export default function SettingsForm({ settings, onSaved }) {
  const [values, setValues] = useState(() => toFormValues(settings))
  const [errors, setErrors] = useState({})
  const [isSaved, setIsSaved] = useState(false)
  const nextSettings = toSettings(values)

  const save = useAsyncAction(async () => {
    await settingsService.saveSettings(nextSettings)
    setIsSaved(true)
    onSaved()
  })

  const updateField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setIsSaved(false)
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => updateField(name, event.target.value),
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validateSettings(nextSettings)
    const [firstInvalidField] = Object.keys(nextErrors)
    setErrors(nextErrors)

    if (firstInvalidField) focusField(event.currentTarget, firstInvalidField)
    else save.run()
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <WeekdayField
        value={values.openWeekdays}
        error={errors.openWeekdays}
        onChange={(weekdays) => updateField('openWeekdays', weekdays)}
      />
      <div className={styles.grid}>
        <TextField label="Opens at" type="time" {...fieldProps('opensAt')} />
        <TextField label="Closes at" type="time" {...fieldProps('closesAt')} />
        {NUMBER_FIELDS.map(({ name, label, hint }) => (
          <TextField key={name} label={label} hint={hint} inputMode="numeric" {...fieldProps(name)} />
        ))}
      </div>
      <SessionPreview settings={nextSettings} />
      <div className={styles.grid}>
        {PAYMENT_FIELDS.map(({ name, ...labels }) => (
          <TextField key={name} autoComplete="off" {...labels} {...fieldProps(name)} />
        ))}
      </div>
      <p>Bookings already made keep their time and price. Any that no longer fit are marked on the bookings page.</p>
      <ErrorMessage error={save.error} />
      <div className={styles.save}>
        <Button type="submit" disabled={save.isPending}>
          Save settings
        </Button>
        <p aria-live="polite">{isSaved && 'Settings saved'}</p>
      </div>
    </Form>
  )
}
