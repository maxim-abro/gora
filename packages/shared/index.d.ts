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
  freePacks?: number
  balance: number
  earned: number
  xpPerCrystal: number
  avatarPrice: number
  avatarSeed: string
  avatarOptions: string[]
  outfit?: Outfit
  inventoryVersion?: string
  resetVersion?: string
}

export type Member = Profile & { blocked: boolean; sessions: number; createdAt: string }
export type Members = { items: Member[]; total: number }

export type ChoicePair = {
  left: string
  right: string
}

export type ChoiceTopic = { id: string; label: string }
export type GenerateChoice = { topic?: string }

export type GenerationMap = {
  choice: { input: GenerateChoice & { count?: number }; result: ChoicePair }
  interfaceHints: {
    input: { gameId: number } & (
      { roundId: string; revision: number } | { roundId?: never; revision?: never }
    )
    result: { game: GameSuggestion; hints: Partial<InterfaceHints> }
  }
}
export type GenerationKind = keyof GenerationMap
export type GenerationRequest = {
  [K in GenerationKind]: { kind: K; input: GenerationMap[K]['input'] }
}[GenerationKind]
export type GenerationState = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'applied'
export type GenerationRow = {
  id: string
  kind: GenerationKind
  label: string
  status: GenerationState
  errorCode: string | null
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
  entityId: string | null
  unread: boolean
}
export type GenerationDetail = GenerationRow &
  {
    [K in GenerationKind]: {
      kind: K
      input: GenerationMap[K]['input']
      result: GenerationMap[K]['result'] | null
    }
  }[GenerationKind]
export type GenerationList = { items: GenerationRow[]; total: number; limit: number }
export type GenerationEvents = {
  items: Pick<GenerationRow, 'id' | 'status' | 'kind' | 'label'>[]
  unread: number
  active: number
}

export type AdminQuestions = { items: AdminQuestion[]; topics?: ChoiceTopic[] }

export type Suggestion = ChoicePair & {
  id: string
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
    automatic?: boolean
    earned: boolean
    unlocked: boolean
  }[]
}

export type AdminResetPreview = {
  revision: string
  xp: number
  level: number
  balance: number
  achievements: number
  items: number
  designs: number
  legendaryReturns?: number
}
export type AdminResetRequest = { revision: string; confirm: string }
export type UserChangeKind = 'reset' | 'inventory' | 'progress' | 'role' | 'block' | 'unblock' | 'revoke'
export type HistoryAccount = {
  publicId: string | null
  nickname: string | null
  email: string | null
}
export type UserChangeField =
  | {
      field: 'inventory'
      action: 'grant' | 'remove' | 'clear'
      before: number
      after: number
      item?: CosmeticDesign & { serial: number | null }
    }
  | { field: 'xp' | 'level' | 'balance' | 'items' | 'designs' | 'badges'; before: number; after: number }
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

export type PackTheme =
  'frost' | 'neon' | 'sun' | 'forest' | 'racing' | 'newyear' | 'magic' | 'citadel' | 'ruins' | 'vhs'
export type CosmeticSlot = 'frame' | 'background' | 'nickname'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
export type CosmeticStyle = { theme: PackTheme; rarity: Rarity }
export type Outfit = Partial<Record<CosmeticSlot, CosmeticStyle>> & { levelFrame?: number }
export type CosmeticDesign = CosmeticStyle & { slot: CosmeticSlot }
export type AdminEdition = {
  theme: PackTheme
  slot: CosmeticSlot
  copies: Array<
    | { serial: number; state: 'owned'; owner: { publicId: string; nickname: string | null } }
    | { serial: number; state: 'burned' | 'available' | 'returned'; owner: null }
  >
}
export type AdminInventory = { revision: string; items: CosmeticItem[]; legendaryReturns?: number }
export type InventoryRevision = { revision: string }
export type AdminInventoryGrant = InventoryRevision & CosmeticDesign
export type AdminInventoryRemove = InventoryRevision & { id: string }
export type CosmeticItem = CosmeticDesign & {
  id: string
  serial: number | null
  equipped: boolean
  receivedAt: string
}
export type ShopCatalog = {
  pack?: 'mixed'
  bulkSize?: 5
  craft?: { count: number; upgrades: Partial<Record<Rarity, Rarity>> }
  price: number
  chances: Record<Rarity, number>
  editions: { theme: PackTheme; slot: CosmeticSlot; remaining: number; capacity: number; returned?: number }[]
}
export type OpenPack = {
  free?: number
  order: string
  price: number
  opened: number
  count?: 1 | 5
}
export type SellDuplicates = { quote: string; keep: string[] }
export type SellStack = { quote: string; keepId: string }
export type CraftItems = { ingredients: string[]; revision: string }
export type Inventory = {
  freePacks?: number
  levelFrames?: number[]
  equippedLevelFrame?: number
  totalItems?: number
  stackSizes?: Record<string, number>
  items: CosmeticItem[]
  collected?: CosmeticDesign[]
  opened: number
  balance: number
  received?: string[]
  crafted?: string
  craftRevision?: string
  duplicateSale?: { quote: string; count: number }
  sold?: number
}

export type TrailCheckpoint = {
  rulesVersion?: number
  revision: string
  state: import('./expedition.mjs').Save
}
export type ExpeditionCompletion = {
  rulesVersion?: number
  action: 'open' | 'start' | 'reset' | 'buy' | 'finish' | 'equip'
  loadout?: import('./expedition.mjs').Technique[]
  revision?: string
  perk?: import('./expedition.mjs').Perk
  frames?: number[]
}
export type AscentCompletion = { day: number; jumps: number[] }
export type AnalyticsProject =
  'ascent' | 'choices' | 'start' | 'interface' | 'memory' | 'hero-rgb' | 'color' | 'duel' | 'cinema' | 'raid'
export type SiteEvent = { browserId: string; launch?: { id: string; project: AnalyticsProject } }
export type DashboardPeriod = 1 | 7 | 30
export interface DashboardDay {
  day: string
  registrations: number
  active: number | null
  guests: number | null
  earned: number | null
  spent: number
  launches: number | null
}
export interface Dashboard {
  days: DashboardPeriod
  asOf: string
  since: string
  online: { users: number; guests: number; expiresIn: number | null }
  active: Record<DashboardPeriod, number>
  daily: DashboardDay[]
  projects: { id: AnalyticsProject; launches: number; players: number }[]
  devices: { key: string; count: number }[]
  countries: { key: string; count: number }[]
  recent: {
    at: string
    nickname: string | null
    publicId: string | null
    action: 'registration' | 'launch' | 'pack' | 'avatar' | 'earned' | 'achievement' | 'suggestion'
    project: AnalyticsProject | null
    gems: number | null
  }[]
}

export type LegalKey = 'terms' | 'privacy' | 'publication' | 'cookies' | 'rights' | 'contacts'
export type Operator = { name: string; address: string; email: string }
export interface LegalDocument {
  key: LegalKey
  title: string
  body: string
  version: number
  required: number
  publishedAt: string
  note: string
}
export type LegalCatalog = { operator: Operator | null; documents: LegalDocument[] }
export type Visibility = { profile: boolean; ranking: boolean; badges: boolean; stats: boolean }
export type LegalState = {
  versions: Record<LegalKey, number>
  analytics: boolean | null
  terms: boolean
  visibility: Visibility
  defaultPublicProfile?: boolean
  visibilityRevision?: string
  pendingVisibility?: Visibility
  expired: LegalKey[]
  configured: boolean
}
export type LegalRecord = {
  id: string
  key: LegalKey | 'consent'
  version: number
  granted: boolean
  at: string
  publicId: string | null
  nickname: string | null
  options: Visibility | null
}
export type LegalTicket = {
  id: string
  topic: 'privacy' | 'rights' | 'support'
  email: string
  message: string
  version: number
  createdAt: string
  closedAt: string | null
}
export type LegalHistory = Omit<LegalDocument, 'key'> & { key: LegalRecord['key']; editor: string | null }
export type LegalOverview = LegalCatalog & {
  drafts: { key: LegalKey; body: string; revision: number; base: number }[]
  history: LegalHistory[]
  reviews: { key: string; at: string; reviewer: string | null }[]
}

export interface GameSuggestion {
  id: number
  title: string
  titleRu: string | null
  year: number | null
}

export interface GameDetails extends Omit<GameSuggestion, 'id'> {
  aliases: string[]
  visible: boolean
  igdbId: number | null
}

export interface CatalogGame extends GameDetails {
  id: number
  wikidataId: string | null
  revision: number
}

export interface GamePage {
  items: CatalogGame[]
  total: number
  limit: number
}

export interface AdminTask {
  id: string
  title: string
  notes: string
  closed: boolean
  revision: number
  createdAt: string
  closedAt: string | null
}

export interface AdminTaskList {
  items: AdminTask[]
  open: number
  closed: number
  limit: number
}

export type InterfaceHints = Record<'easy' | 'medium' | 'hard', string>

export interface InterfaceRound {
  id: string
  game: GameSuggestion
  gameVisible: boolean
  needsScreenshot?: boolean
  hint?: string
  note: string
  published: boolean
  revision: number
  createdAt: string
}

export interface InterfaceList {
  items: InterfaceRound[]
  total: number
  limit: number
}

export type InterfaceScore = { played: number; correct: number }
export type InterfaceQuestion = InterfaceScore &
  (
    | { state: 'play'; attemptId: string; image: string; replay: boolean; hintUsed?: boolean; hint?: string }
    | { state: 'empty' | 'finished' }
  )
export interface InterfaceCredit {
  source: string
  author: string
  license: string
  licenseUrl: string
}
export type InterfaceResult = InterfaceScore & {
  credit?: InterfaceCredit
  correctAnswer: GameSuggestion
  answerXp?: 0 | 5 | 10
  outcome: 'correct' | 'wrong' | 'skipped'
  note: string
  credited: boolean
}

export type ClientFault = {
  version?: string
  kind: 'vue' | 'runtime' | 'promise'
  area: 'games' | 'inventory' | 'site'
}
export interface ServiceMetrics {
  uptime: number
  cpu: number
  rssMiB: number
  hostMemoryPercent: number
  hostCpu: number
  lagMs: number
  pool: { active: number; limit: number; waiting: number; peakWaiting: number }
  http: TimingSummary
  sql: TimingSummary
  browser: Record<ClientFault['area'], Record<ClientFault['kind'], number>>
}
export interface TimingSummary {
  samples: number
  p95: number
  errors: number
  slow: number
  slowest: { label: string; ms: number } | null
}

export interface Achievement {
  tier?: { series: string; name: string; step: number; steps: number }
  frameLevel?: number
  id: string
  title: string
  description: string
  project: string
  value: number
  target: number
  bonus: number
  unlocked: boolean
}

export interface Progress {
  level: number
  xp: number
  floor: number
  next: number
  bonus: number
  colorLimit: number
  sources: { label: string; count: number; xp: number }[]
  achievements: Achievement[]
}

export interface PublicPlayer {
  publicId: string
  avatarSeed?: string
  outfit?: Outfit
  nickname: string | null
}

export interface XpBoard {
  players: number
  top: (Omit<PublicPlayer, 'publicId'> & {
    publicId: string | null
    rank: number
    xp: number
    level: number
    unlocked: number | null
  })[]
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

export type Feature = AnalyticsProject | 'shop' | 'craft' | 'franchises'
export type FeatureMode = 'everyone' | 'admin' | 'off'
export type Controls = {
  revision: number
  maintenance: boolean
  flags: Partial<Record<Feature, FeatureMode>>
}
export type DatabaseTable = {
  entity: string
  name: string
  purpose: string
  bytes: number
  estimatedRows: number | null
}

export type Operations = {
  samples: {
    time: string
    cpu: number
    ram: number
    http: number | null
    sql: number | null
    errors: number
  }[]
  faults: { component: string; version: string; area: string; kind: string; hits: number; last: string }[]
  releases: { component: string; version: string; sha: string; time: string }[]
  changes: { revision: number; time: string; settings: Controls }[]
}
export type Economy = {
  earned: number
  sold: number
  packs: number
  packSpend: number
  otherSpend: number
  drops: { source: string; rarity: string; amount: number }[]
  retention: { days: number; eligible: number; returned: number }[]
}

export interface HeroResult {
  /** Match percentage for this attempt, independent of any previous best. */
  accuracy: number
  original: string
}

export type ArticleNode = {
  type:
    | 'doc'
    | 'paragraph'
    | 'heading'
    | 'blockquote'
    | 'bulletList'
    | 'orderedList'
    | 'listItem'
    | 'text'
    | 'image'
    | 'hardBreak'
    | 'horizontalRule'
  content?: ArticleNode[]
  text?: string
  attrs?: { src?: string; alt?: string; level?: number; start?: number }
  marks?: { type: 'bold' | 'italic' | 'strike' | 'underline' | 'link'; attrs?: { href: string } }[]
}
export type Franchise = {
  title: string
  slug: string
  category: 'games' | 'films' | 'mixed'
  summary: string
  cover: string
}
export type FranchiseCard = Franchise & {
  total: number
  first: number | null
  last: number | null
  posters: string[]
}
export type Chapter = { title: string; year: number; position: number; summary: string; cover: string }
export type Timeline = Franchise & { items: (Chapter & { id: string })[] }
export type Article = Chapter & { body: ArticleNode }
export type FranchiseEntry = {
  id: string
  parentId: string | null
  revision: number
  visible: boolean
  published: boolean
  changed: boolean
  draft: Franchise | Article
}
export type EditorialAction = 'draft' | 'publish' | 'hide' | 'show' | 'delete'
