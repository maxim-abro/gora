import test from 'node:test'
import assert from 'node:assert/strict'
import { ranges, searchEditions } from '../src/editions.ts'

test('edition filters keep gaps, exact numbers and returned copies in the right buckets', () => {
  const data = [{ theme: 'racing', slot: 'frame', copies: [
    { serial: 1, state: 'burned', owner: null },
    { serial: 2, state: 'owned', owner: { nickname: 'Макс', publicId: 'player' } },
    { serial: 3, state: 'returned', owner: null },
    { serial: 4, state: 'available', owner: null },
    { serial: 12, state: 'available', owner: null },
  ] }]
  const view = searchEditions(data, '', 'available')
  assert.deepEqual(view.counts, { all: 5, available: 3, owned: 1, burned: 1 })
  assert.deepEqual(view.results[0].groups.returned, [3])
  assert.deepEqual(view.results[0].groups.available, [4, 12])
  assert.equal(view.results[0].size, 3)
  assert.equal(searchEditions(data, 'МаК', 'all').results[0].groups.owned[0].serial, 2)
  assert.equal(searchEditions(data, '№ 2', 'all').counts.all, 1)
  assert.equal(searchEditions(data, '#02', 'burned').results.length, 0)
  assert.equal(ranges([1, 2, 4, 7, 8, 9]), '№1–2, №4, №7–9')
})
