export type { PublicPlayer, XpBoard, PlayerProfile } from '@gora/shared'

export const playerPath = (id: string) => '/players/' + id
export const playerName = (p: {nickname:string|null;publicId:string|null}) => p.nickname || (p.publicId?'Игрок ' + p.publicId.slice(0, 6).toUpperCase():'Игрок')
