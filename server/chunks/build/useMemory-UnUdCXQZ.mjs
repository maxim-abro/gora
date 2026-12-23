// app/composables/useReaction.ts
var formatTime = (ms) => ms ? `${String(ms).replace(".", ",")} мс` : "—";
// app/composables/useMemory.ts
function memoryTime(ms, precise = true) {
	const minutes = Math.floor(ms / 6e4);
	const seconds = String(Math.floor(ms / 1e3) % 60).padStart(2, "0");
	const fraction = String(ms % 1e3).padStart(3, "0");
	return minutes + ":" + seconds + "," + (precise ? fraction : fraction[0]);
}
function moveUnit(count) {
	if (count % 100 >= 11 && count % 100 <= 14) return "ходов";
	if (count % 10 === 1) return "ход";
	return count % 10 >= 2 && count % 10 <= 4 ? "хода" : "ходов";
}

export { memoryTime as a, formatTime as f, moveUnit as m };
//# sourceMappingURL=useMemory-UnUdCXQZ.mjs.map
