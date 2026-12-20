// app/players.ts
var playerPath = (id) => "/players/" + id;
var playerName = (p) => p.nickname || (p.publicId ? "Игрок " + p.publicId.slice(0, 6).toUpperCase() : "Игрок");

export { playerPath as a, playerName as p };
//# sourceMappingURL=players-CfRbK2_I.mjs.map
