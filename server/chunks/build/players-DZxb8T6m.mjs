// app/players.ts
var playerPath = (id) => "/players/" + id;
var playerName = (p) => p.nickname || "Игрок " + p.publicId.slice(0, 6).toUpperCase();

export { playerPath as a, playerName as p };
//# sourceMappingURL=players-DZxb8T6m.mjs.map
