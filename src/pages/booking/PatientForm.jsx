import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import ButtonRow from '../../components/ui/ButtonRow.jsx'
import Form from '../../components/ui/Form.jsx'
import Note from '../../components/ui/Note.jsx'
import TextField from '../../components/ui/TextField.jsx'
import { formatSlot } from '../../features/booking/formatSlot.js'
import { validatePatient } from '../../features/booking/validatePatient.js'
import { isDemo } from '../../services/backend.js'
import { focusField } from '../../utils/focusField.js'
import DialysisHistoryField from './DialysisHistoryField.jsx'

export default function PatientForm({ slot, initialPatient, onSubmit, onBack }) {
  const [patient, setPatient] = useState(initialPatient)
  const [errors, setErrors] = useState({})

  const updateField = (field, value) => {
    setPatient((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validatePatient(patient)
    const [firstInvalidField] = Object.keys(nextErrors)

    if (firstInvalidField) {
      setErrors(nextErrors)
      focusField(event.currentTarget, firstInvalidField)
      return
    }

    onSubmit(patient)
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>{formatSlot(slot)}</p>
      {isDemo && <Note>This is a demo, so please use made-up details.</Note>}
      <TextField
        label="Patient’s name"
        name="name"
        value={patient.name}
        error={errors.name}
        onChange={(event) => updateField('name', event.target.value)}
      />
      <TextField
        label="Mobile number"
        hint="The clinic uses this to reach you about the booking."
        name="phone"
        type="tel"
        autoComplete="tel"
        value={patient.phone}
        error={errors.phone}
        onChange={(event) => updateField('phone', event.target.value)}
      />
      <DialysisHistoryField
        value={patient.hadDialysis}
        error={errors.hadDialysis}
        onChange={(value) => updateField('hadDialysis', value)}
      />
      <ButtonRow>
        <Button type="submit">Continue</Button>
        <Button variant="secondary" onClick={onBack}>
          Change slot
        </Button>
      </ButtonRow>
    </Form>
  )
}
