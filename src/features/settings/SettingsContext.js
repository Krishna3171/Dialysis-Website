import { createContext, useContext } from 'react'

export const SettingsContext = createContext(null)

/** `settings` is undefined until it has loaded. Call `reload` after changing it. */
export const useSettings = () => useContext(SettingsContext)
