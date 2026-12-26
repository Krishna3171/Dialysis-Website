import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../features/auth/AuthContext.js'
import { toStoredPatient } from '../../features/booking/validatePatient.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { ERROR_CODE } from '../../services/AppError.js'
import { bookingService, paymentService } from '../../services/backend.js'

export const BOOKING_STEP = { SLOT: 'slot', DETAILS: 'details', SIGN_IN: 'sign-in', REVIEW: 'review' }

const EMPTY_PATIENT = { name: '', phone: '', hadDialysis: null }

/** Carries the slot and patient through the steps, then books. */
export function useBookingFlow() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState(BOOKING_STEP.SLOT)
  const [hasMoved, setHasMoved] = useState(false)
  const [slot, setSlot] = useState(null)
  const [patient, setPatient] = useState(EMPTY_PATIENT)

  const goTo = (nextStep) => {
    setCurrentStep(nextStep)
    setHasMoved(true)
  }

  const booking = useAsyncAction(async () => {
    try {
      // A real payment must hold the slot first. The demo has no money to protect.
      await paymentService?.pay()
      const { reference } = await bookingService.createBooking({ slot, patient: toStoredPatient(patient) })
      navigate(`/my-bookings/${reference}`, { replace: true })
    } catch (error) {
      if (error.code === ERROR_CODE.SLOT_UNAVAILABLE) goTo(BOOKING_STEP.SLOT)
      throw error
    }
  })

  const needsSignIn = currentStep === BOOKING_STEP.REVIEW && !user

  return {
    step: needsSignIn ? BOOKING_STEP.SIGN_IN : currentStep,
    hasMoved,
    slot,
    patient,
    goTo,
    chooseSlot: (nextSlot) => {
      setSlot(nextSlot)
      goTo(BOOKING_STEP.DETAILS)
    },
    savePatient: (nextPatient) => {
      setPatient(nextPatient)
      goTo(BOOKING_STEP.REVIEW)
    },
    book: booking.run,
    isBooking: booking.isPending,
    error: booking.error,
  }
}
