import { formatDate, formatTimeRange, toClinicTime } from '../../utils/clinicTime.js'

export const formatSlot = ({ startsAt, endsAt, chairNumber }) =>
  `${formatDate(toClinicTime(startsAt).dateKey)}, ${formatTimeRange(startsAt, endsAt)}, chair ${chairNumber}`
