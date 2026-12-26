import { useState } from 'react'
import { authService } from '../../services/backend.js'
import CodeForm from './CodeForm.jsx'
import EmailForm from './EmailForm.jsx'

/** Signs people in with a code sent by email. AuthProvider reports the result. */
export default function SignInForm() {
  const [email, setEmail] = useState('')
  const [isCodeSent, setIsCodeSent] = useState(false)

  if (isCodeSent) return <CodeForm email={email} onChangeEmail={() => setIsCodeSent(false)} />

  const sendCode = async (nextEmail) => {
    await authService.requestCode(nextEmail)
    setEmail(nextEmail)
    setIsCodeSent(true)
  }

  return <EmailForm initialEmail={email} onSubmit={sendCode} />
}
