export type Perk = 'feather' | 'sword' | 'heart' | 'boots' | 'sun' | 'dash' | 'blood' | 'wings'
export type Rock = {
  id: number
  x: number
  y: number
  w: number
  timer: number
  kind: 'start' | 'camp' | 'rock' | 'ridge' | 'fork' | 'high' | 'low' | 'crack' | 'arena' | 'nook'
}
export type Run = {
  seed: number
  zone: number
  tick: number
  phase: 'play' | 'camp' | 'dead' | 'summit'
  rocks: Rock[]
  camp: Rock
  floor: Rock | null
  safe: Rock
  height: number
  x: number
  y: number
  vx: number
  vy: number
  facing: number
  grace: number
  buffer: number
  jumps: number
  dashes: number
  dash: number
  slash: number
  shield: number
  hurt: number
  hp: number
  maxHp: number
  defeated: number
  chests: number
  flowers: number
  gems: number
  perks: Record<Perk, number>
  offer: Perk[]
  paid: boolean
  mobs: {
    p: Rock
    kind: 'guard' | 'mage' | 'boss'
    x: number
    y: number
    direction: number
    hp: number
    max: number
    stun: number
    cooldown: number
  }[]
  shots: { x: number; y: number; vx: number; vy: number; life: number }[]
  loot: { p: Rock; kind: 'chest' | 'gem' | 'flower'; x: number; y: number; taken: boolean }[]
  event: string
  eventX: number
  eventY: number
}
export const zones: string[]
export const maxTicks: number
export const controls: Record<'left' | 'right' | 'jump' | 'dash' | 'attack' | 'drop', number>
export function expedition(seed: number): Run
export function choose(run: Run, key: Perk | 'meal', extra?: boolean): void
export function advance(run: Run, mask: number): void
export function cleared(seed: number, frames: number[]): boolean
