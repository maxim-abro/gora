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
  outfit?: Outfit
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

export type UserChangeKind = 'progress' | 'role' | 'block' | 'unblock' | 'revoke'
export type HistoryAccount = {
  publicId: string | null
  nickname: string | null
  email: string | null
}
export type UserChangeField =
  | { field: 'xp' | 'level' | 'balance'; before: number; after: number }
  | { field: 'sessions'; before: number | null; after: number }
  | { field: 'role'; before: Role; after: Role }
  | { field: 'blocked'; before: boolean; after: boolean }
  | { field: 'achievement'; id: string; title: string; before: boolean; after: boolean }
export type UserChange = {
  id: string
  kind: UserChangeKind
  createdAt: string
  actor: HistoryAccount
  user: HistoryAccount
  changes: UserChangeField[]
}
export type UserHistory = { items: UserChange[]; total: number; player: HistoryAccount | null }

export type PackTheme = 'frost' | 'neon' | 'sun'
export type CosmeticSlot = 'frame' | 'background' | 'nickname'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type CosmeticStyle = { theme: PackTheme; rarity: Rarity }
export type Outfit = Partial<Record<CosmeticSlot, CosmeticStyle>>
export type CosmeticItem = CosmeticStyle & {
  id: string
  slot: CosmeticSlot
  serial: number | null
  equipped: boolean
  receivedAt: string
}
export type ShopCatalog = {
  price: number
  chances: Record<Rarity, number>
  editions: { theme: PackTheme; slot: CosmeticSlot; remaining: number; capacity: number }[]
}
export type OpenPack = { theme: PackTheme; order: string; price: number; opened: number }
export type Inventory = {
  items: CosmeticItem[]
  opened: number
  balance: number
  received?: string[]
}
