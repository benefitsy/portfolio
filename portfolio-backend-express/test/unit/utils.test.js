import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toList, normalizeCsv } from '../../src/utils/csv.js'
import { parsePaging, toPage } from '../../src/utils/pagination.js'
import { parseId } from '../../src/utils/params.js'

test('csv : liste ↔ chaîne', () => {
  assert.deepEqual(toList('a, b,,c'), ['a', 'b', 'c'])
  assert.deepEqual(toList(null), [])
  assert.equal(normalizeCsv(['x', ' y ', '']), 'x,y')
})

test('pagination : bornes et enveloppe', () => {
  assert.deepEqual(parsePaging({ page: '-3', size: '500' }, { maxSize: 50 }), { page: 0, size: 50, offset: 0 })
  assert.deepEqual(parsePaging({ page: '2', size: '5' }), { page: 2, size: 5, offset: 10 })
  const page = toPage([1, 2], 12, { page: 1, size: 5 })
  assert.equal(page.totalPages, 3)
  assert.equal(page.last, false)
  assert.equal(toPage([], 0, { page: 0, size: 5 }).empty, true)
})

test('parseId : refuse les identifiants invalides', () => {
  assert.equal(parseId('12'), 12)
  for (const bad of ['abc', '0', '-1', '1.5', '99999999999']) assert.throws(() => parseId(bad), /invalide/)
})
