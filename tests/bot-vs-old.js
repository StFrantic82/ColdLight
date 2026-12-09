// Nouveau bot (bots.js) contre ancien (chemin en argument), Expert, 2 j., places alternées
const CL = require('../engine.js'), B = require('../bots.js'), O = require(process.argv[2]);
const n = +process.argv[3] || 20, s0 = +process.argv[4] || 900, extra = JSON.parse(process.argv[5] || '{}');
const tw = w => Object.assign({}, w, Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, (w[k] || 0) + v])));
const wN = Object.assign({}, B.W); if (wN.byDecade) wN.byDecade = wN.byDecade.map(tw);
let win = 0; const A = [], Bo = [];
for (let k = 0; k < n; k++) {
  const a = k % 2;
  const g = new CL.Game({ seed: s0 + (k >> 1), players: [0, 1].map(i => ({ name: 'P' + i, bot: 'expert' })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(g.ask.pid === a ? B.pick(g, 'expert', wN) : O.pick(g, 'expert'));
  const pa = g.S.players[a], pb = g.S.players[1 - a];
  A.push({ s: g.S.scores[a].total, f: pa.built.found }); Bo.push({ s: g.S.scores[1 - a].total, f: pb.built.found });
  if (g.S.winners.includes(a)) win += 1 / g.S.winners.length;
}
const av = (L, f) => +(L.reduce((x, r) => x + f(r), 0) / L.length).toFixed(2);
console.log(JSON.stringify({ extra, games: n, winNew: +(win / n).toFixed(3), newBot: { score: av(A, r => r.s), found: av(A, r => r.f ? 1 : 0) }, oldBot: { score: av(Bo, r => r.s), found: av(Bo, r => r.f ? 1 : 0) } }));
