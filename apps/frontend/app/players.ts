import type { Progress } from './progress'

export interface PublicPlayer {
  publicId: string
  avatarSeed?: string
  outfit?: import('@gora/shared').Outfit
  nickname: string | null
}

export interface XpBoard {
  players: number
  top: (PublicPlayer & { rank: number; xp: number; level: number; unlocked: number })[]
}

export interface PlayerProfile extends PublicPlayer {
  progress: Progress
  stats: {
    votes: number
    published: number
    starts: number
    bestStart: number | null
    wins: number
    bestMoves: number | null
    bestTime: number | null
    quizzes: number
    tests: number
    duels: number
    largestDuel: number
    portraits: number
    heroes: number
    heroAccuracy: number | null
    colors: number
    colorAccuracy: number | null
  }
}

export const playerPath = (id: string) => '/players/' + id
export const playerName = (p: PublicPlayer) => p.nickname || 'Игрок ' + p.publicId.slice(0, 6).toUpperCase()
