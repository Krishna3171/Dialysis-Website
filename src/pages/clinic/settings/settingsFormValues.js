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

/** Where the payment QR code sends money. */
export const PAYMENT_FIELDS = [
  {
    name: 'upiId',
    label: 'UPI ID',
    hint: 'Patients pay this account, so check it carefully. Leave it empty to hide the QR code.',
  },
  { name: 'upiPayeeName', label: 'Name on the UPI account', maxLength: 50 },
]

// Inputs hold text, so numbers become text on the way in and go back on the way out.
const mapFields = (fields, values, convert) =>
  Object.fromEntries(fields.map(({ name }) => [name, convert(values[name])]))

export const toFormValues = ({ opensAt, closesAt, openWeekdays, ...rest }) => ({
  opensAt,
  closesAt,
  openWeekdays,
  ...mapFields(NUMBER_FIELDS, rest, String),
  ...mapFields(PAYMENT_FIELDS, rest, String),
})

export const toSettings = (values) => ({
  ...values,
  ...mapFields(NUMBER_FIELDS, values, (text) => (text.trim() === '' ? NaN : Number(text))),
  ...mapFields(PAYMENT_FIELDS, values, (text) => text.trim()),
})
