export type Technique = 'combo' | 'sweep' | 'leech' | 'magnet' | 'gild' | 'bomb' | 'spark' | 'vault' | 'quake'
export function critChance(rank: number): number
export function critDamage(rank: number): number
export type Perk =
  | Technique
  | 'crit'
  | 'precision'
  | 'impact'
  | 'feather'
  | 'sword'
  | 'heart'
  | 'boots'
  | 'sun'
  | 'dash'
  | 'blood'
  | 'reach'
  | 'purse'
export type Enemy = 'guard' | 'mage' | 'boar' | 'slime' | 'turret' | 'bat' | 'boss'
export type Save = {
  seed: number
  resetId?: string
  loadout: Technique[]
  fullBuild: boolean
  perks: Record<Perk, number>
  bank: number
  refund?: number
  deaths: number
  best: number
  wins: number
  phase: 'play' | 'dead' | 'summit'
  zone: number
  hp: number
  gold: number
  defeated: number
  chests: number
  flowers: number
  height: number
  reason: string
}
export type Rock = {
  id: number
  x: number
  y: number
  w: number
  timer: number
  home: number
  mark: number
  room: number
  refuge?: boolean
  jump?: 'climb' | 'span' | 'dash'
  kind:
    | 'start'
    | 'camp'
    | 'rock'
    | 'ridge'
    | 'fork'
    | 'high'
    | 'low'
    | 'crack'
    | 'arena'
    | 'nook'
    | 'ice'
    | 'lift'
}
export type Run = Omit<Save, 'phase'> & {
  phase: Save['phase'] | 'camp'
  tick: number
  active: Partial<Record<Technique, true>>
  hits: number
  critical: { x: number; y: number; tick: number; power: number } | null
  gilded: boolean
  savedByLeech: boolean
  lightning: number
  blast: { x: number; y: number; tick: number; kind: 'bomb' | 'quake' } | null
  rocks: Rock[]
  path: Rock[]
  rooms: string[]
  camp: Rock
  floor: Rock | null
  safe: Rock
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
  maxHp: number
  event: string
  eventX: number
  eventY: number
  mobs: {
    p: Rock
    kind: Enemy
    x: number
    y: number
    direction: number
    hp: number
    max: number
    armoured: boolean
    exposed: number
    stun: number
    cooldown: number
    action: number
    age: number
    aim: number
  }[]
  shots: { x: number; y: number; vx: number; vy: number; life: number; heavy: boolean }[]
  traps: {
    p: Rock
    kind: 'spikes' | 'teeth' | 'vent'
    x: number
    offset: number
    height: number
    warning: boolean
  }[]
  loot: { p: Rock; kind: 'chest' | 'gem' | 'flower'; x: number; y: number; taken: boolean }[]
}
export const exposedTicks: number
export function protectedByArmour(m: Run['mobs'][number]): boolean
export const zones: string[]
export const keepers: string[]
export const maxTicks: number
export const slots: number
export const blastRadius: number
export function isTechnique(key: string): key is Technique
export function restore(save: Save): Save
export function equip(save: Save, loadout: Technique[]): Save | null
export const prices: Record<Perk, number[]>
export const controls: Record<'left' | 'right' | 'jump' | 'dash' | 'attack' | 'drop', number>
export const parents: Readonly<Record<Perk, Perk | null>>
export function prerequisite(save: Save, key: Perk): Perk | null
export function baseCamp(seed: number): Save
export function price(save: Save, key: Perk): number | null
export function upgrade(save: Save, key: Perk): Save | null
export function restart(save: Save, seed: number): Save
export const rulesVersion: number
export function expedition(save: Save, version?: number): Run
export function settle(save: Save, s: Run): Save | null
export function replay(save: Save, frames: number[], version?: number): Save | null
export function advance(run: Run, mask: number): void
