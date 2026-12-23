import type { Progress } from './progress'

export interface PublicPlayer {
  publicId: string
  avatarSeed?: string
  outfit?: import('@gora/shared').Outfit
  nickname: string | null
}

export interface XpBoard {
  players: number
  top: (Omit<PublicPlayer,'publicId'> & {publicId:string|null; rank: number; xp: number; level: number; unlocked: number|null })[]
}

export interface PlayerProfile extends PublicPlayer {
  progress: Progress
  stats: null | {
    interfacePlayed?: number
    interfaceWins?: number
    votes: number
    published: number
    starts: number
    bestStart: number | null
    bestStartAverage?: number | null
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
export const playerName = (p: {nickname:string|null;publicId:string|null}) => p.nickname || (p.publicId?'Игрок ' + p.publicId.slice(0, 6).toUpperCase():'Игрок')
