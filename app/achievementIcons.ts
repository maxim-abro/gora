import {
  Clapperboard, Flag, FlaskConical, Footprints, Gamepad2, Gauge,
  GraduationCap, Layers, MessagesSquare, Palette, PenLine, ScanEye,
  Sparkles, Swords, Target, Trophy, Zap,
} from '@lucide/vue'

const icons: Record<string, typeof Trophy> = {
  first: Footprints, choice: MessagesSquare, decisive: Flag, author: PenLine,
  cinema: Clapperboard, raid: Swords, tests: GraduationCap, heroes: Palette,
  portrait: ScanEye, color: Target, mix: FlaskConical, reaction: Zap, racer: Gauge,
  memory: Layers, sharp: Sparkles, explorer: Gamepad2,
}
export const achievementIcon = (id: string) => icons[id] ?? Trophy
