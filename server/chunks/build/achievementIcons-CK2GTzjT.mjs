import { Gamepad2, Sparkles, Layers, Gauge, Zap, FlaskConical, Target, ScanEye, Palette, GraduationCap, Swords, Clapperboard, PenLine, Flag, MessagesSquare, Footprints, Trophy } from '@lucide/vue';

// app/achievementIcons.ts
var icons = {
	first: Footprints,
	choice: MessagesSquare,
	decisive: Flag,
	author: PenLine,
	cinema: Clapperboard,
	raid: Swords,
	tests: GraduationCap,
	heroes: Palette,
	portrait: ScanEye,
	color: Target,
	mix: FlaskConical,
	reaction: Zap,
	racer: Gauge,
	memory: Layers,
	sharp: Sparkles,
	explorer: Gamepad2
};
var achievementIcon = (id) => icons[id] ?? Trophy;

export { achievementIcon as a };
//# sourceMappingURL=achievementIcons-CK2GTzjT.mjs.map
