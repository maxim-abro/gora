import {
  Mountain, TentTree, Castle, RadioTower, Sunrise, CassetteTape, Tv,
  Archive, Blend, BookCheck, Crown, Gem, Globe, Landmark, Library, SwatchBook,
  Gift, Hammer, Hand, Mail, MoonStar, Snowflake, Sun, Trees, TreePine, WandSparkles,
  ShieldCheck, Backpack, ShoppingBag, Clapperboard, Flag, FlaskConical, Footprints, Gamepad2, Gauge,
  GraduationCap, HandCoins, Layers, Leaf, MessagesSquare, Palette, PenLine, ScanEye,
  Film, ListOrdered, Pickaxe, Popcorn, Rocket, Sparkles, Swords, Target, Tickets, Timer, Trophy, Zap,
} from '@lucide/vue'

const icons: Record<string, typeof Trophy> = {
  eruption: TentTree, 'trail-training': Hammer, 'trail-mastery': Trees, 'trail-build': Layers, 'trail-crit': Target, 'trail-summit': Trophy, 'trail-days': Sunrise, 'ice-pick': Pickaxe, ascent: Mountain, privacy: ShieldCheck, collector: ShoppingBag, stylist: Backpack, first: Footprints, choice: MessagesSquare, decisive: Flag, author: PenLine,
  buyback: HandCoins, craft: Hammer, forest: Leaf, racing: Flag, cinema: Clapperboard, raid: Swords, tests: GraduationCap, heroes: Palette,
  shelf: Library, cabinet: Archive, museum: Landmark, epic: Gem, legendary: Crown,
  worlds: Globe, matching: Blend, spectrum: SwatchBook, series: BookCheck,
  'series-frost': Snowflake, 'series-neon': MoonStar, 'series-sun': Sun, 'series-forest': Trees, 'series-racing': Trophy,
  newyear: Gift, 'series-newyear': TreePine, magic: Mail, 'series-magic': WandSparkles,
  citadel: TentTree, 'series-citadel': Castle, ruins: RadioTower, 'series-ruins': Sunrise,
  vhs: CassetteTape, 'series-vhs': Tv,
  'five-packs': Hand,
  portrait: ScanEye, color: Target, mix: FlaskConical, reaction: Zap, racer: Gauge,
  'start-series': ListOrdered, 'start-avg-300': Timer, 'start-avg-200': Flag, 'start-avg-100': Rocket,
  interface: ScanEye, memory: Layers, sharp: Sparkles, explorer: Gamepad2,
  duel: Popcorn, festival: Tickets, marathon: Film, miner: Pickaxe,
}
export const achievementIcon = (id: string) => icons[id] ?? Trophy
