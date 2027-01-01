import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getDailySessions } from './dailySessions.js'
import { formatOpeningHours, getOpeningStatus } from './openingHours.js'
import { validateSettings } from './validateSettings.js'

const SETTINGS = {
  opensAt: '09:00',
  closesAt: '18:00',
  sessionMinutes: 180,
  gapMinutes: 0,
  openWeekdays: [1, 2, 3, 4, 5, 6],
  chairCount: 4,
  priceInr: 2000,
  bookingWindowDays: 14,
  maxOpenBookings: 6,
  upiId: '',
  upiPayeeName: '',
  closures: ['2026-12-29'],
}

describe('settings', () => {
  it('fits whole sessions into the day', () => {
    assert.equal(getDailySessions(SETTINGS).length, 3)
    assert.deepEqual(getDailySessions({ ...SETTINGS, gapMinutes: 15 }), [
      { start: 540, end: 720 },
      { start: 735, end: 915 },
    ])
  })

  it('describes opening hours', () => {
    assert.equal(formatOpeningHours(SETTINGS), 'Monday to Saturday, 9am to 6pm')
    assert.equal(
      formatOpeningHours({ ...SETTINGS, openWeekdays: [1, 3, 5], opensAt: '09:30' }),
      'Monday, Wednesday and Friday, 9:30am to 6pm',
    )
  })

  it('reports whether the clinic is open', () => {
    assert.equal(getOpeningStatus({ dateKey: '2026-12-28', minutes: 600 }, SETTINGS), 'Open today until 6pm')
    assert.equal(getOpeningStatus({ dateKey: '2026-12-29', minutes: 600 }, SETTINGS), 'Closed today')
    assert.equal(getOpeningStatus({ dateKey: '2026-12-27', minutes: 600 }, SETTINGS), 'Closed today')
  })

  it('rejects settings that cannot work', () => {
    assert.deepEqual(validateSettings(SETTINGS), {})
    const errors = validateSettings({ ...SETTINGS, closesAt: '11:00', chairCount: 0, openWeekdays: [] })
    assert.deepEqual(Object.keys(errors).sort(), ['chairCount', 'closesAt', 'openWeekdays'])
    assert.deepEqual(Object.keys(validateSettings({ ...SETTINGS, upiId: 'clinic' })), ['upiId', 'upiPayeeName'])
  })
})
