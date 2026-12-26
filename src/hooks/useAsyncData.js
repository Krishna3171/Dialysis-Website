import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data whenever `load` changes, ignoring answers that arrive too late.
 * Wrap `load` in useCallback, or define it outside the component.
 */
export function useAsyncData(load) {
  const [result, setResult] = useState({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let isActive = true

    load().then(
      (data) => isActive && setResult({ load, data }),
      (error) => isActive && setResult({ load, error }),
    )

    return () => {
      isActive = false
    }
  }, [load, version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])
  const isCurrent = result.load === load

  return {
    data: isCurrent ? result.data : undefined,
    error: isCurrent ? result.error : undefined,
    isLoading: !isCurrent,
    reload,
  }
}
