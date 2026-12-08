// node tests/arena.js A B [parties] : niveau A contre niveau B, 2 joueurs, places alternées
const CL = require('../engine.js'), B = require('../bots.js');
const [A, Bb] = [process.argv[2] || 'moyen', process.argv[3] || 'facile'], N = +process.argv[4] || 6;
let w = 0, sA = 0, sB = 0; const t0 = Date.now();
for (let k = 0; k < N; k++) {
  const lv = k % 2 ? [A, Bb] : [Bb, A];
  const g = new CL.Game({ seed: (+process.argv[5] || 2000) + k, players: lv.map((l, i) => ({ name: l + i, bot: l })) });
  while (g.ask) g.choose(B.pick(g, g.S.players[g.ask.pid].bot));
  const si = k % 2 ? 0 : 1; if (g.S.winners.includes(si)) w += 1 / g.S.winners.length;
  sA += g.S.scores[si].total; sB += g.S.scores[1 - si].total;
}
console.log(A + ' gagne ' + w + '/' + N + ' contre ' + Bb + ', score moyen ' + (sA / N).toFixed(1) + ' contre ' + (sB / N).toFixed(1) + ' — ' + ((Date.now() - t0) / N / 1000).toFixed(1) + ' s/partie');
