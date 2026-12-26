import assert from 'node:assert/strict'
import { it } from 'node:test'
import { formatMinutes, toClinicTime, toInstant } from './clinicTime.js'

it('uses the day in India, not the visitor’s', () => {
  assert.deepEqual(toClinicTime('2026-12-27T19:00:00Z'), { dateKey: '2026-12-28', minutes: 30 })
})

it('converts clinic time to an instant and back', () => {
  assert.equal(toInstant('2026-12-28', 540), '2026-12-28T03:30:00.000Z')
  assert.deepEqual(toClinicTime(toInstant('2026-12-28', 540)), { dateKey: '2026-12-28', minutes: 540 })
})

it('writes times the way people say them', () => {
  assert.deepEqual([540, 570, 720, 0, 1080].map(formatMinutes), ['9am', '9:30am', '12pm', '12am', '6pm'])
})
