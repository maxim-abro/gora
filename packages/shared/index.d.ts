export type Role = 'admin' | 'user'
export type DuelCompletion = {
  category: 'all' | 'movies' | 'cartoons'
  size: number
  seed: number
  picks: string
}

export type Profile = {
  id: string
  publicId: string
  avatarSeed?: string
  email: string
  nickname: string | null
  nicknameChangeAvailableAt: string | null
  role: Role
  emailVerified: boolean
  mustChangePassword: boolean
}

/** Only returned to the account owner. */
export type Wallet = {
  balance: number
  earned: number
  xpPerCrystal: number
  avatarPrice: number
  avatarSeed: string
  avatarOptions: string[]
}
