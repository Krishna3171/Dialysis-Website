import { useMemo } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import { getClinicNow } from '../../../../utils/clinicTime.js'
import { getBookingDays, withClinicTime } from '../../bookingDays.js'
import { formatSlot } from '../../formatSlot.js'
import { useSlotSelection } from '../../hooks/useSlotSelection.js'
import ChairPicker from './ChairPicker.jsx'
import DayPicker from './DayPicker.jsx'
import SessionPicker from './SessionPicker.jsx'
import styles from './SlotForm.module.css'

export default function SlotForm({
  settings,
  sessions: rawSessions,
  initialStart,
  submitLabel,
  isSubmitting = false,
  onSubmit,
}) {
  const { bookingWindowDays, chairCount } = settings
  const sessions = useMemo(() => withClinicTime(rawSessions), [rawSessions])
  const days = useMemo(
    () => getBookingDays(sessions, getClinicNow().dateKey, bookingWindowDays),
    [sessions, bookingWindowDays],
  )
  const { dateKey, session, slot, selectDay, selectSession, selectChair } = useSlotSelection(
    sessions,
    initialStart,
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    if (slot) onSubmit(slot)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <DayPicker days={days} value={dateKey} onChange={selectDay} />
      <SessionPicker
        sessions={sessions.filter((item) => item.dateKey === dateKey)}
        value={session?.startsAt}
        onChange={selectSession}
      />
      {session && (
        <ChairPicker
          chairCount={chairCount}
          freeChairs={session.freeChairs}
          value={slot?.chairNumber}
          onChange={selectChair}
        />
      )}
      <div className={styles.summary}>
        <p aria-live="polite">{slot ? formatSlot(slot) : 'Pick a time and a free chair to continue'}</p>
        {slot && (
          <Button type="submit" disabled={isSubmitting}>
            {submitLabel}
          </Button>
        )}
      </div>
    </form>
  )
}
