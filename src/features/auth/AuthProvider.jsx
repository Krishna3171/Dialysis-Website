import { useEffect, useMemo, useState } from 'react'
import { authService } from '../../services/backend.js'
import { AuthContext } from './AuthContext.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => authService.subscribe(setUser), [])

  const value = useMemo(() => ({ user: user ?? null, isLoading: user === undefined }), [user])

  return <AuthContext value={value}>{children}</AuthContext>
}
