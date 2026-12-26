import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

/** `user` is null when signed out. `isLoading` is true until we know. */
export const useAuth = () => useContext(AuthContext)
