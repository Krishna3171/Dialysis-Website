import { formatMinutes, formatMinutesRange, getWeekday, parseTime } from '../../utils/clinicTime.js'

/** Weekday 0 is Sunday. */
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The order people expect to read a week in. */
export const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0]

function formatOpenDays(openWeekdays) {
  const positions = WEEK_FROM_MONDAY.flatMap((weekday, index) =>
    openWeekdays.includes(weekday) ? [index] : [],
  )
  const names = positions.map((position) => WEEKDAY_NAMES[WEEK_FROM_MONDAY[position]])
  const isOneRun = positions.at(-1) - positions[0] === positions.length - 1

  if (isOneRun && names.length > 2) return `${names[0]} to ${names.at(-1)}`
  return new Intl.ListFormat('en-IN').format(names)
}

/** For example "Monday to Saturday, 9am to 6pm". */
export const formatOpeningHours = ({ openWeekdays, opensAt, closesAt }) =>
  `${formatOpenDays(openWeekdays)}, ${formatMinutesRange(parseTime(opensAt), parseTime(closesAt))}`

export const isOpenOn = (dateKey, { openWeekdays, closures }) =>
  openWeekdays.includes(getWeekday(dateKey)) && !closures.includes(dateKey)

export function getOpeningStatus({ dateKey, minutes }, settings) {
  const opens = parseTime(settings.opensAt)
  const closes = parseTime(settings.closesAt)

  if (!isOpenOn(dateKey, settings)) return 'Closed today'
  if (minutes < opens) return `Opens today at ${formatMinutes(opens)}`
  if (minutes < closes) return `Open today until ${formatMinutes(closes)}`
  return 'Closed for today'
}
