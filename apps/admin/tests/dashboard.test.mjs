import test from 'node:test'
import assert from 'node:assert/strict'
import { chartScale, count, distribution, ranking, shortDate, total } from '../src/dashboard.ts'

test('Analytics keep missing history separate from zero and use a readable integer scale', () => {
  assert.equal(count(null), '—')
  assert.equal(count(0), '0')
  assert.equal(total([{ earned: null }, { earned: 2 }, { earned: 3 }], 'earned'), 5)
  assert.equal(shortDate('2026-03-01'), '01.03')
  for (const n of [0,1,6,9,10,75,99,5000,35000]) {
    const ticks = chartScale(n)
    assert.ok(ticks.every(Number.isInteger))
    assert.ok(ticks[0] >= n && ticks[0] > 0)
    assert.equal(ticks.at(-1), 0)
  }
})
test('Rank includes unplayed projects and separates games and tests', () => {
  const data = [{id:'cinema', launches:3, players:1}, {id:'start', launches:2, players:2}]
  assert.equal(ranking(data,'all')[0].id, 'cinema')
  assert.equal(ranking(data,'games')[0].id, 'start')
  assert.equal(ranking(data,'games').length, 8)
  assert.ok(ranking(data,'games').some(p => p.id === 'ascent' && p.title === 'Восхождение'))
  assert.equal(ranking(data,'tests').length, 2)
  assert.equal(ranking(data,'tests')[1].launches, 0)
  assert.deepEqual(distribution([],true),[])
  const regions=distribution([{key:'RU',count:3},{key:'ZZ',count:1}],true)
  assert.equal(regions[0].share,75)
  assert.equal(regions[1].label,'Не определена')
})
