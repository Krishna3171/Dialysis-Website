import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Form from '../../components/ui/Form.jsx'
import TextField from '../../components/ui/TextField.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'

export default function EmailForm({ initialEmail, onSubmit }) {
  const send = useAsyncAction(onSubmit)

  const handleSubmit = (event) => {
    event.preventDefault()
    send.run(new FormData(event.currentTarget).get('email').trim())
  }

  return (
    <Form onSubmit={handleSubmit}>
      <ErrorMessage error={send.error} />
      <TextField
        label="Email address"
        hint="We’ll email you a code. You don’t need a password."
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={initialEmail}
        required
      />
      <div>
        <Button type="submit" disabled={send.isPending}>
          Email me a code
        </Button>
      </div>
    </Form>
  )
}
