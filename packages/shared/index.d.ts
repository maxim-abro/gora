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

export type Member = Profile & { blocked: boolean; sessions: number; createdAt: string }
export type Members = { items: Member[]; total: number }

export type Suggestion = {
  id: string
  left: string
  right: string
  createdAt: string
  status: 'pending' | 'published' | 'rejected' | 'deleted'
}

export type AdminQuestion = Suggestion & {
  version: number
  author: string | null
  leftVotes: number
  rightVotes: number
}

export type AdminProgressEdit = {
  revision: string
  xp: number
  balance: number
  unlocked: string[]
}

export type AdminProgress = {
  revision: string
  xp: number
  level: number
  balance: number
  achievements: {
    id: string
    title: string
    description: string
    bonus: number
    earned: boolean
    unlocked: boolean
  }[]
}
