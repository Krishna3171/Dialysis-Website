import { useLocation, useSearchParams } from 'react-router'
import TaskPage from '../../components/layout/TaskPage.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import SignInForm from '../../features/auth/SignInForm.jsx'
import SlotPicker from '../../features/booking/components/SlotPicker/SlotPicker.jsx'
import PatientForm from './PatientForm.jsx'
import ReviewStep from './ReviewStep.jsx'
import { BOOKING_STEP, useBookingFlow } from './useBookingFlow.js'

const STEP_TITLES = {
  [BOOKING_STEP.SLOT]: 'Choose your dialysis slot',
  [BOOKING_STEP.DETAILS]: 'Who is the session for?',
  [BOOKING_STEP.SIGN_IN]: 'Sign in to finish booking',
  [BOOKING_STEP.REVIEW]: 'Check your booking',
}

function BookingFlow() {
  const [searchParams] = useSearchParams()
  const flow = useBookingFlow()

  return (
    <TaskPage title={STEP_TITLES[flow.step]} focusTitle={flow.hasMoved}>
      <ErrorMessage error={flow.error} />
      {flow.step === BOOKING_STEP.SLOT && (
        <SlotPicker
          initialStart={flow.slot?.startsAt ?? searchParams.get('start')}
          submitLabel="Continue to details"
          onSubmit={flow.chooseSlot}
        />
      )}
      {flow.step === BOOKING_STEP.DETAILS && (
        <PatientForm
          slot={flow.slot}
          initialPatient={flow.patient}
          onSubmit={flow.savePatient}
          onBack={() => flow.goTo(BOOKING_STEP.SLOT)}
        />
      )}
      {flow.step === BOOKING_STEP.SIGN_IN && <SignInForm />}
      {flow.step === BOOKING_STEP.REVIEW && (
        <ReviewStep
          slot={flow.slot}
          patient={flow.patient}
          isBooking={flow.isBooking}
          onBook={flow.book}
          onBack={() => flow.goTo(BOOKING_STEP.DETAILS)}
        />
      )}
    </TaskPage>
  )
}

/** Following a booking link again starts a fresh booking. */
export default function BookingPage() {
  const { key } = useLocation()
  return <BookingFlow key={key} />
}
