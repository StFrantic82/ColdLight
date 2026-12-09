// Données par joueur pour analyser les déséquilibres (Expert vs Expert). Usage : node tests/elements.js parties graine [joueurs] [fifth] > sortie.jsonl
const CL = require('../engine.js'), B = require('../bots.js');
const [n, s0, np] = process.argv.slice(2, 5).map(Number), fifth = process.argv[5] || 'income', LV = process.env.LEVEL || 'expert';
for (let k = 0; k < (n || 20); k++) {
  const N = np || 2;
  const g = new CL.Game({ seed: (s0 || 9000) + k, players: Array.from({ length: N }, (_, i) => ({ name: 'P' + i, bot: LV })), fifthType: fifth, firstGame: true });
  while (g.ask) g.choose(B.pick(g, LV));
  const S = g.S;
  S.players.forEach(p => console.log(JSON.stringify({ seed: (s0 || 9000) + k, n: N, pid: p.id, seat: S.order.indexOf(p.id), score: S.scores[p.id].total, sc: S.scores[p.id], win: S.winners.includes(p.id) ? 1 / S.winners.length : 0,
    disco: p.disco.filter(x => x != null), fund: p.fundings.map(f => f.id), fv: p.fundings.filter(f => f.v).map(f => f.id), dist: (p.distinctions || []).slice(),
    st: (p.start || {}).start, sf: (p.start || {}).fund, tr: (p.start || {}).train, found: S.cities.map(c => c.build.found === p.id ? c.foundToken : null).filter(x => x != null),
    acts: p.acts })));
}
