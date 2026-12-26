import { useEffect } from 'react'
import { clinic } from '../content/clinic.js'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = `${title} | ${clinic.name}`
  }, [title])
}
