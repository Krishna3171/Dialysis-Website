import assert from 'node:assert/strict'
import { it } from 'node:test'
import { createUpiLink, isUpiId, isUpiReference, normaliseUpiReference } from './upi.js'

it('puts the payee, amount and booking in the UPI link', () => {
  const link = createUpiLink({
    upiId: 'clinic@okbank',
    payeeName: 'RenoLife & Co',
    amountInr: 2000,
    note: 'RL-ABC234',
  })
  assert.equal(link, 'upi://pay?pa=clinic@okbank&pn=RenoLife%20%26%20Co&am=2000.00&cu=INR&tn=RL-ABC234')
})

it('checks UPI IDs', () => {
  assert.ok(isUpiId('clinic.name-1@okbank'))
  for (const value of ['', 'clinic', 'a@b', 'clinic@ok bank', 'clinic@ok&am=1']) assert.ok(!isUpiId(value))
})

it('accepts a 12-digit reference copied with spaces', () => {
  assert.ok(isUpiReference(normaliseUpiReference(' 1234 5678 9012 ')))
  assert.ok(!isUpiReference('12345678901'))
})
