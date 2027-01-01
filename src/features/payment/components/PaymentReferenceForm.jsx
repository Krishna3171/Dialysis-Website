import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx'
import Form from '../../../components/ui/Form.jsx'
import TextField from '../../../components/ui/TextField.jsx'
import { useAsyncAction } from '../../../hooks/useAsyncAction.js'
import { focusField } from '../../../utils/focusField.js'
import { isUpiReference, normaliseUpiReference } from '../upi.js'

export default function PaymentReferenceForm({ initialReference, onSubmit }) {
  const [fieldError, setFieldError] = useState()
  const send = useAsyncAction(onSubmit)

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const upiReference = normaliseUpiReference(new FormData(form).get('upiReference'))

    if (isUpiReference(upiReference)) {
      setFieldError(undefined)
      send.run(upiReference)
    } else {
      setFieldError('Enter the 12-digit number from your UPI app')
      focusField(form, 'upiReference')
    }
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <ErrorMessage error={send.error} />
      <TextField
        label="UPI reference number"
        hint="After you pay, your UPI app shows this 12-digit number. It may be called UTR or UPI transaction ID."
        name="upiReference"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={initialReference}
        error={fieldError}
      />
      <div>
        <Button type="submit" disabled={send.isPending}>
          Send payment details
        </Button>
      </div>
    </Form>
  )
}
