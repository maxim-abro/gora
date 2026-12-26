export type Landing = { x: number; level: number }
export type Ledge = Landing & { width: number; wind: number; camp: boolean }
export type Route = (level: number) => Ledge
export type Flight = { x: number; y: number; vx: number; vy: number; wind: number; duration: number; to: Landing }
export const rise: number
export const start: Landing
export function dayNumber(): number
export function route(day: number): Route
export function jump(ledge: Route, from: Landing, input: number): Flight
export function position(flight: Flight, t: number): { x: number; y: number }
