import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateData } from '../../src/utils/validate.js'

const schema = {
  name: { type: 'string', required: true, max: 5, requiredMessage: 'Nom requis.' },
  level: { type: 'int', required: true, min: 0, max: 100 },
  kind: { type: 'enum', values: ['A', 'B'], required: true },
  mail: { type: 'email' },
  link: { type: 'url' },
  day: { type: 'date' },
  tags: { type: 'csv', max: 50 }
}

test('accepte des données valides et nettoie les valeurs', () => {
  const { data, errors } = validateData(schema, {
    name: '  Ana ', level: '42', kind: 'A', mail: 'a@b.mg', link: 'https://x.io', day: '2024-06-18', tags: ' a, b ,, c '
  })
  assert.deepEqual(errors, {})
  assert.equal(data.name, 'Ana')
  assert.equal(data.level, 42)
  assert.equal(data.tags, 'a,b,c')
})

test('signale les champs requis manquants avec le message fourni', () => {
  const { errors } = validateData(schema, {})
  assert.equal(errors.name, 'Nom requis.')
  assert.ok(errors.level && errors.kind)
})

test('champs optionnels vides → null', () => {
  const { data, errors } = validateData(schema, { name: 'x', level: 1, kind: 'B', mail: '', link: '   ' })
  assert.deepEqual(errors, {})
  assert.equal(data.mail, null)
  assert.equal(data.link, null)
})

test('rejette les valeurs hors règles', () => {
  const { errors } = validateData(schema, {
    name: 'trop long', level: 101, kind: 'Z', mail: 'pas-un-mail', link: 'javascript:alert(1)', day: '2024-02-31'
  })
  for (const field of ['name', 'level', 'kind', 'mail', 'link', 'day']) assert.ok(errors[field], `${field} devrait être refusé`)
})

test('refuse un entier décimal ou non numérique', () => {
  assert.ok(validateData(schema, { name: 'x', level: 1.5, kind: 'A' }).errors.level)
  assert.ok(validateData(schema, { name: 'x', level: 'abc', kind: 'A' }).errors.level)
})
