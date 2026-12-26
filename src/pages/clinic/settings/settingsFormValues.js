/** The whole-number settings, in the order the form shows them. */
export const NUMBER_FIELDS = [
  { name: 'sessionMinutes', label: 'Session length (minutes)' },
  { name: 'gapMinutes', label: 'Break between sessions (minutes)', hint: 'For cleaning and set-up.' },
  { name: 'chairCount', label: 'Number of chairs' },
  { name: 'priceInr', label: 'Price for each session (₹)' },
  { name: 'bookingWindowDays', label: 'How many days ahead patients can book' },
  {
    name: 'maxOpenBookings',
    label: 'Most upcoming bookings for one account',
    hint: 'Stops one person from reserving every chair.',
  },
]

// Inputs hold text, so numbers become text on the way in and go back on the way out.
const mapNumbers = (values, convert) =>
  Object.fromEntries(NUMBER_FIELDS.map(({ name }) => [name, convert(values[name])]))

export const toFormValues = ({ opensAt, closesAt, openWeekdays, ...rest }) => ({
  opensAt,
  closesAt,
  openWeekdays,
  ...mapNumbers(rest, String),
})

export const toSettings = (values) => ({
  ...values,
  ...mapNumbers(values, (text) => (text.trim() === '' ? NaN : Number(text))),
})
