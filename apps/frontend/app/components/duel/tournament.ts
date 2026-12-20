import type { DuelCompletion } from '@gora/shared'
import { films } from './films.ts'

const animated = (film: Film) => film.genre === 'мультфильм' || film.genre === 'аниме'
export type Film = (typeof films)[number]
export const pools = {
  all: films,
  movies: films.filter(film => !animated(film)),
  cartoons: films.filter(animated),
}
export type Category = keyof typeof pools
export const categories = Object.keys(pools) as Category[]
export const labels = { all: 'Все', movies: 'Фильмы', cartoons: 'Мультфильмы' }
export const sizes = (category: Category) => {
  const max = pools[category].length
  return [...[4, 8, 16, 32, 64, 128].filter(n => n < max), max]
}

// Version both the list order and shuffle so links never silently produce another draw.
const edition = '1'
export type Tournament = DuelCompletion
export function encode(game: Tournament) {
  return [edition, game.category, game.size, game.seed.toString(36), game.picks].join('-')
}

export function decode(token: unknown): Tournament | undefined {
  if (typeof token !== 'string' || token.length > films.length + 32) return
  const match = /^([0-9]+)-([a-z]+)-(\d+)-([a-z0-9]{1,7})-([01]*)$/.exec(token)
  if (!match || match[1] !== edition) return
  const category = categories.find(key => key === match[2])
  const size = Number(match[3])
  const seed = parseInt(match[4], 36)
  const picks = match[5]
  if (!category || !sizes(category).includes(size) || seed > 0xffffffff || picks.length >= size) return
  return { category, size, seed, picks }
}

export function draw({ category, size, seed }: Tournament) {
  const pool = [...pools[category]]
  // Deterministic Fisher-Yates with a 32-bit LCG. Only the seed needs to be shared.
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 0x100000000) * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

function stage(places: number, qualifying: boolean) {
  const label = places === 1 ? 'Финал' : '1/' + places
  if (qualifying) return { label, name: label + ' · Отбор' }
  if (places === 4) return { label, name: '1/4 · Четвертьфинал' }
  if (places === 2) return { label, name: '1/2 · Полуфинал' }
  return { label, name: places === 1 ? label : label + ' финала' }
}

type Slot = Film | undefined
export type Round = {
  name: string
  label: string
  matches: { index: number; pair: Slot[]; winner?: Film }[]
  byes: Film[]
}

export function bracket(draw: Film[], picks: string) {
  const rounds: Round[] = []
  const history: { round: string; winner: Film; loser: Film }[] = []
  let entrants: Slot[] = draw
  let index = 0
  let round = 'Итоги'
  let pair: Film[] = []
  while (entrants.length > 1) {
    // Only the excess over a power of two needs eliminating in qualification.
    const excess = entrants.length - 2 ** Math.floor(Math.log2(entrants.length))
    const count = excess || entrants.length / 2
    const byes = excess ? draw.slice(count * 2) : []
    // The fraction counts places in the next round, including automatic qualifiers.
    const { name, label } = stage(count + byes.length, excess > 0)
    const matches: Round['matches'] = []
    const next: Slot[] = []
    for (let i = 0; i < count; i++, index++) {
      const left = entrants[i * 2]
      const right = entrants[i * 2 + 1]
      let winner: Slot
      if (left && right) {
        if (index === picks.length) {
          round = name
          pair = [left, right]
        } else if (index < picks.length) {
          winner = picks[index] === '0' ? left : right
          history.push({ round: name, winner, loser: winner === left ? right : left })
        }
      }
      matches.push({ index, pair: [left, right], winner })
      next.push(winner)
      if (byes[i]) next.push(byes[i])
    }
    rounds.push({ name, label, matches, byes })
    entrants = next.concat(byes.slice(count))
  }
  return { champion: entrants[0], history, pair, round, rounds }
}
