// Tuile Train de départ : score, actions Logistique, tours de voie, victoires (Expert vs Expert, 2 j.)
const CL = require('../engine.js'), B = require('../bots.js');
const [n, s0] = process.argv.slice(2).map(Number), LV = process.env.LEVEL || 'expert';
for (let k = 0; k < (n || 20); k++) {
  const g = new CL.Game({ seed: (s0 || 5000) + k, players: [0, 1].map(i => ({ name: 'P' + i, bot: LV })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(B.pick(g, LV));
  g.S.players.forEach(p => console.log(JSON.stringify({ seed: (s0 || 5000) + k, pid: p.id, tile: (p.start || {}).train, l1: p.train.level1 ? p.train.tile : '', acts: p.acts,
    laps: p.train.laps * 12 + Math.max(0, p.train.pos), score: g.S.scores[p.id].total, win: g.S.winners.includes(p.id), first: g.S.order[0] === p.id })));
}
