import { useState } from 'react'

/** Tracks the pending and error state of something the user starts, such as saving. */
export function useAsyncAction(action) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState(null)

  const run = async (...args) => {
    setIsPending(true)
    setError(null)
    try {
      await action(...args)
    } catch (caught) {
      setError(caught)
    } finally {
      setIsPending(false)
    }
  }

  return { run, isPending, error }
}
