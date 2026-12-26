export type Trail = 'lava' | 'hook'
export type Supply = 'feather' | 'spring' | 'dash' | 'frost' | 'phoenix' | 'armor' | 'freeze' | 'boost' | 'guard'
export type Rock = { i: number; x: number; y: number; span: number; kind: 'base' | 'boss' | 'flag' | 'crack' | 'slide' | 'rock'; hp: number; broken: number; chest: boolean }
export type Hold = { x: number; y: number; i: number }
export interface Run {
  mode: Trail; day: number; seed: number; tick: number; x: number; y: number; vx: number; vy: number; facing: number;
  floor: number; high: number; air: number; dash: number; charge: number; buffer: number; grace: number;
  wall: number; invincible: number; anchor: Hold | null; meteor: { x:number; y:number; warning:number } | null; lava: number; dead: boolean;
  perks: Supply[]; offer: Supply[]; draft: number; shields: number; revives: number; ice: number; ledges: Rock[];
  event: string; stash: number; defeated: number
}
export const spacing: number
export const width: number
export const reach: number
export const maxTicks: number
export function expedition(mode: Trail, day: number, seed?: number): Run
export function ledge(s: Run, i: number): Rock
export function center(s: Run, p: Rock): number
export function enemy(s: Run, p: Rock): number
export function intact(s: Run, p: Rock): boolean
export function height(s: Run): number
export function grip(s: Run, x: number, y: number): Hold | null
export function pickInput(dx: number, dy: number): number
export function choose(s: Run, slot: number): void
export function advance(s: Run, input: number): void
export function cleared(mode: Trail, day: number, frames: number[]): boolean
