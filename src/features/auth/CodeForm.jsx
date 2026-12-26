import Button from '../../components/ui/Button.jsx'
import ButtonRow from '../../components/ui/ButtonRow.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Form from '../../components/ui/Form.jsx'
import Note from '../../components/ui/Note.jsx'
import TextField from '../../components/ui/TextField.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { authService } from '../../services/backend.js'

export default function CodeForm({ email, onChangeEmail }) {
  const verify = useAsyncAction((code) => authService.verifyCode(email, code))

  const handleSubmit = (event) => {
    event.preventDefault()
    verify.run(new FormData(event.currentTarget).get('code').trim())
  }

  return (
    <Form onSubmit={handleSubmit}>
      <p>We sent a code to {email}. It can take a minute to arrive.</p>
      {authService.demoCode && <Note>This is a demo, so no email was sent. Use {authService.demoCode}.</Note>}
      <ErrorMessage error={verify.error} />
      <TextField label="Code" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required />
      <ButtonRow>
        <Button type="submit" disabled={verify.isPending}>
          Sign in
        </Button>
        <Button variant="secondary" onClick={onChangeEmail}>
          Use another email
        </Button>
      </ButtonRow>
    </Form>
  )
}
