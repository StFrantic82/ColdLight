// Duel de deux jeux de poids (politique moyen ou expert), 2 joueurs, places alternées, mêmes graines
const CL = require('../engine.js'), B = require('../bots.js');
function duel(wA, wB, games, seed0, level = 'moyen') {
  let win = 0, dA = 0, sA = 0;
  for (let k = 0; k < games; k++) {
    const aSeat = k % 2, ws = aSeat ? [wB, wA] : [wA, wB];
    const g = new CL.Game({ seed: seed0 + (k >> 1), players: [0, 1].map(i => ({ name: 'P' + i, bot: level })) });
    while (g.ask) g.choose(B.pick(g, level, ws[g.ask.pid]));
    const a = g.S.scores[aSeat].total, b = g.S.scores[1 - aSeat].total;
    if (g.S.winners.includes(aSeat)) win += 1 / g.S.winners.length; dA += a - b; sA += a;
  }
  return { win: win / games, diff: dA / games, score: sA / games };
}
module.exports = { duel };
if (require.main === module) {
  const old = Object.assign({}, B.W0, { profPot: 0, distPot: 0, endImp: 0, res4: 0, opp: 0 });
  const t0 = Date.now(); const r = duel(B.W, old, +process.argv[2] || 8, 500);
  console.log('nouveau vs ancien', r, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
