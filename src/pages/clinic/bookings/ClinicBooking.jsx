import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import { BOOKING_STATUS } from '../../../features/booking/bookingStatus.js'
import StatusBadge from '../../../features/booking/components/StatusBadge.jsx'
import { formatSlot } from '../../../features/booking/formatSlot.js'
import styles from './ClinicBooking.module.css'
import ClinicPayment from './ClinicPayment.jsx'

export default function ClinicBooking({ booking, isBusy, onConfirm, onCancel, onPaymentChange }) {
  const { reference, patient, status, fitsSchedule } = booking
  const isActive = status !== BOOKING_STATUS.CANCELLED
  const [isCancelling, setIsCancelling] = useState(false)

  return (
    <li className={styles.booking}>
      <div className={styles.heading}>
        <h2 className={styles.name}>{patient.name}</h2>
        <StatusBadge status={status} />
      </div>
      <p>{formatSlot(booking)}</p>
      <p>
        {patient.phone}, reference {reference}
      </p>
      {!patient.hadDialysis && <p className={styles.flag}>First-time dialysis patient</p>}
      {isActive && !fitsSchedule && (
        <p className={styles.flag}>
          This no longer matches the clinic’s hours, sessions or chairs. Call the patient to move it.
        </p>
      )}

      <ClinicPayment booking={booking} isBusy={isBusy} onChange={onPaymentChange} />

      {isActive && !isCancelling && (
        <div className={styles.actions}>
          {status === BOOKING_STATUS.AWAITING && (
            <Button onClick={onConfirm} disabled={isBusy}>
              Confirm booking
            </Button>
          )}
          <Button variant="secondary" onClick={() => setIsCancelling(true)} disabled={isBusy}>
            Cancel booking
          </Button>
        </div>
      )}

      {isActive && isCancelling && (
        <div className={styles.actions} role="group" aria-label={`Cancel ${patient.name}’s booking`}>
          <p>Have you spoken to the patient? Cancelling releases the chair.</p>
          <Button onClick={onCancel} disabled={isBusy}>
            Yes, cancel it
          </Button>
          <Button variant="secondary" onClick={() => setIsCancelling(false)} disabled={isBusy}>
            Keep booking
          </Button>
        </div>
      )}
    </li>
  )
}
