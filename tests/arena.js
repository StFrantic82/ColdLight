// node tests/arena.js [parties] : Stratège contre Hasard
const CL = require('../engine.js'), B = require('../bots.js');
const N = +process.argv[2] || 10; let w = 0, sS = 0, sH = 0; const t0 = Date.now();
for (let k = 0; k < N; k++) {
  const lv = k % 2 ? ['stratege', 'hasard'] : ['hasard', 'stratege'];
  const g = new CL.Game({ seed: 1000 + k, players: lv.map((l, i) => ({ name: l + i, bot: l })) });
  while (g.ask) g.choose(B.pick(g, g.S.players[g.ask.pid].bot));
  const si = lv.indexOf('stratege'); if (g.S.winners.includes(si)) w++;
  sS += g.S.scores[si].total; sH += g.S.scores[1 - si].total;
}
console.log('Stratège gagne ' + w + '/' + N + ', score moyen ' + (sS / N).toFixed(1) + ' contre ' + (sH / N).toFixed(1) + ' — ' + ((Date.now() - t0) / N / 1000).toFixed(1) + ' s/partie');
