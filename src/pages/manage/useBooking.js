import { useCallback } from 'react'
import { useParams } from 'react-router'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { bookingService } from '../../services/backend.js'

/** Loads the booking named in the URL. */
export function useBooking() {
  const { reference } = useParams()
  const load = useCallback(() => bookingService.getBooking(reference), [reference])
  return useAsyncData(load)
}
