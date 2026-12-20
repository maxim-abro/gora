import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { mkdtemp, readdir, rm, utimes } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { posterIds } from '../server/duel/catalog.ts'
import { createPosterCache } from '../server/duel/cache.ts'
import { bracket, categories, decode, draw, encode, pools, sizes } from '../app/components/duel/tournament.ts'

test('edition 1 contains 250 unique films in two disjoint pools with local artwork', () => {
  assert.equal(pools.all.length, 250)
  assert.equal(pools.cartoons.length, 15)
  assert.equal(new Set([...pools.movies, ...pools.cartoons].map(item => item.id)).size, 250)
  assert.equal(pools.movies.length, 235)
  for (const film of pools.all) {
    assert.ok(film.year >= 1900 && film.title && film.genre && film.country)
    const asset = readFileSync(new URL('../public/art/duel/' + film.id + '.webp', import.meta.url))
    assert.equal(asset.toString('ascii', 8, 12), 'WEBP')
  }
})

test('every draw eliminates exactly one participant per match until only the champion is left', () => {
  for (const category of categories) {
    for (const size of sizes(category)) {
      for (const seed of [0, 42, 0xffffffff]) {
        const game = { category, size, seed, picks: '' }
        const lineup = draw(game)
        const remaining = new Set(lineup)
        assert.equal(remaining.size, size)
        assert.ok(lineup.every(film => pools[category].includes(film)))
        while (remaining.size > 1) {
          const { pair, round, champion, history } = bracket(lineup, game.picks)
          assert.equal(champion, undefined)
          assert.equal(history.length, game.picks.length)
          assert.equal(pair.length, 2)
          assert.notEqual(pair[0], pair[1])
          assert.ok(pair.every(film => remaining.has(film)))
          assert.equal(round === 'Финал', remaining.size === 2)
          const side = seed === 42 ? remaining.size % 2 : seed % 2
          remaining.delete(pair[1 - side])
          game.picks += side
        }
        assert.equal(game.picks.length, size - 1)
        const stored = decode(encode(game))
        assert.deepEqual(stored, game)
        const result = bracket(draw(stored), stored.picks)
        assert.equal(result.history.length, size - 1)
        assert.equal(result.champion, [...remaining][0])
        assert.equal(result.history.at(-1).winner, result.champion)
        const final = bracket(lineup, game.picks.slice(0, -1))
        assert.ok(final.pair.includes(result.champion))
        assert.equal(final.round, 'Финал')
      }
    }
  }
})

test('identical links preserve the draw, including byes and the final outcome', () => {
  const game = decode('1-cartoons-15-12-01100101110010')
  const a = draw(game)
  assert.deepEqual(draw(decode(encode(game))), a)
  assert.notDeepEqual(draw({ ...game, seed: game.seed + 1 }), a)
  const { history } = bracket(a, game.picks)
  assert.equal(history.filter(match => match.round === '1/8 · Отбор').length, 7)
  assert.equal(history.filter(match => match.round === '1/4 · Четвертьфинал').length, 4)
  assert.equal(history.filter(match => match.round === '1/2 · Полуфинал').length, 2)
})

test('stage labels change at round boundaries, including byes, resume and undo', () => {
  for (const [category, size, matches, labels] of [
    ['all', 250, [122, 64, 32, 16, 8, 4, 2, 1], ['1/128', '1/64', '1/32', '1/16', '1/8', '1/4', '1/2', 'Финал']],
    ['movies', 235, [107, 64, 32, 16, 8, 4, 2, 1], ['1/128', '1/64', '1/32', '1/16', '1/8', '1/4', '1/2', 'Финал']],
    ['cartoons', 15, [7, 4, 2, 1], ['1/8', '1/4', '1/2', 'Финал']],
    ['all', 64, [32, 16, 8, 4, 2, 1], ['1/32', '1/16', '1/8', '1/4', '1/2', 'Финал']],
    ['movies', 4, [2, 1], ['1/2', 'Финал']],
  ]) {
    const game = { category, size, seed: 42, picks: '' }
    const lineup = draw(game)
    const active = picks => {
      const { round, rounds } = bracket(lineup, picks)
      return rounds.find(r => r.name === round)?.label
    }
    assert.deepEqual(bracket(lineup, '').rounds.map(r => r.label), labels)
    for (const [i, count] of matches.entries()) {
      assert.equal(active(game.picks), labels[i])
      game.picks += '0'.repeat(count)
      assert.equal(active(decode(encode(game)).picks), labels[i + 1])
      assert.equal(active(game.picks.slice(0, -1)), labels[i])
    }
  }
})

test('invalid or stale saves cannot create an inconsistent bracket', () => {
  for (const token of [[], null, undefined, '', '2-all-4-a-11', '1-toString-4-2-11', '1-all-3-1-',
    '1-all-4-a-2', '1-all-4-a-1111', '1-cartoons-16-a-1', '1-all-16-zzzzzzz-', '1-all-4-0-' + '0'.repeat(400)]) {
    assert.equal(decode(token), undefined)
  }
})

test('round overview tracks the current match, qualification and byes', () => {
  for (const [category, size, byes] of [['all', 250, 6], ['movies', 235, 21], ['cartoons', 15, 1]]) {
    const lineup = draw({ category, size, seed: 31 })
    const game = bracket(lineup, '01')
    const [first, second] = game.rounds
    assert.equal(first.byes.length, byes)
    assert.equal(first.matches[0].winner, lineup[0])
    assert.equal(first.matches[1].winner, lineup[3])
    assert.deepEqual(first.matches[2].pair, game.pair)
    assert.equal(first.matches[2].winner, undefined)
    assert.ok(second.matches.some(match => match.pair.includes(lineup[0])))
    for (const bye of first.byes) assert.ok(second.matches.some(match => match.pair.includes(bye)))
    assert.equal(game.rounds.flatMap(r => r.matches).length, size - 1)
    assert.equal(game.rounds.at(-1).name, 'Финал')
  }
})

test('every catalog entry has a distinct poster, including the individual Holmes films', () => {
  assert.equal(Object.keys(posterIds).length, pools.all.length)
  assert.equal(new Set(Object.values(posterIds)).size, pools.all.length)
  for (const film of pools.all) assert.match(posterIds[film.id], /^tt\d{7,10}$/)
  assert.equal(posterIds[77263], 'tt9418428')
})

test('posters are downloaded once and persist across server restarts', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'gora-poster-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const expected = readFileSync(new URL('../public/art/duel/326.webp', import.meta.url))
  let calls = 0
  const load = createPosterCache(dir, async imdb => {
    calls++
    assert.equal(imdb, 'tt0111161')
    return expected
  })
  for (const id of ['toString', '../326', '326.jpg', '0']) assert.equal(await load(id), undefined)
  const images = await Promise.all([load('326'), load('326')])
  assert.equal(calls, 1)
  assert.deepEqual(images[0].bytes, expected)
  assert.deepEqual(images[1].bytes, expected)
  const offline = createPosterCache(dir, async () => { throw new Error('offline') })
  assert.deepEqual((await offline('326')).bytes, expected)
  await utimes(join(dir, 'tt0111161'), 0, 0)
  assert.deepEqual((await offline('326')).bytes, expected)
})

test('an upstream error page cannot be saved as a poster', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'gora-poster-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const invalid = createPosterCache(dir, async () => Buffer.from('<html>'.repeat(1000)))
  await assert.rejects(invalid('326'), /Invalid poster/)
  assert.equal(await invalid('326'), undefined)
  assert.deepEqual(await readdir(dir), [])
})
