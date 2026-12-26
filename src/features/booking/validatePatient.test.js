import assert from 'node:assert/strict'
import { it } from 'node:test'
import { toStoredPatient, validatePatient } from './validatePatient.js'

it('accepts common ways to write a mobile number', () => {
  const patient = { name: ' Asha ', phone: '+91 98765 43210', hadDialysis: false }
  assert.deepEqual(validatePatient(patient), {})
  assert.deepEqual(toStoredPatient(patient), { name: 'Asha', phone: '9876543210', hadDialysis: false })
})

it('reports every missing field', () => {
  const errors = validatePatient({ name: ' ', phone: '89059999240', hadDialysis: null })
  assert.deepEqual(Object.keys(errors), ['name', 'phone', 'hadDialysis'])
})
