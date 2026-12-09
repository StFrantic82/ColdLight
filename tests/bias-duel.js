// Duel : bot standard + poids supplémentaires (JSON) contre bot standard, 2 j., places alternées.
// Usage : node tests/bias-duel.js '{"found":15,"notHigh":4}' parties graine
const CL = require('../engine.js'), B = require('../bots.js');
const extra = JSON.parse(process.argv[2] || '{}'), n = +process.argv[3] || 20, s0 = +process.argv[4] || 900, LV = process.env.LEVEL || 'expert';
const tw = w => Object.assign({}, w, Object.fromEntries(Object.entries(extra).map(([k, v]) => k[0] === '*' ? [k.slice(1), (w[k.slice(1)] || 0) * v] : [k, (w[k] || 0) + v])));
const wA = Object.assign({}, B.W); if (wA.byDecade) wA.byDecade = wA.byDecade.map(tw); else Object.assign(wA, tw(wA));
const acc = { A: [], B: [], winA: 0 };
const st = (g, pid) => { const p = g.S.players[pid]; return { score: g.S.scores[pid].total, found: p.built.found, not: CL.notLevel(p), b: p.built }; };
for (let k = 0; k < n; k++) {
  const a = k % 2, ws = a ? [B.W, wA] : [wA, B.W];
  const g = new CL.Game({ seed: s0 + (k >> 1), players: [0, 1].map(i => ({ name: 'P' + i, bot: LV })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(B.pick(g, LV, ws[g.ask.pid]));
  acc.A.push(st(g, a)); acc.B.push(st(g, 1 - a)); if (g.S.winners.includes(a)) acc.winA += 1 / g.S.winners.length;
}
const avg = (L, f) => +(L.reduce((x, r) => x + f(r), 0) / L.length).toFixed(2);
const sum = L => ({ score: avg(L, r => r.score), foundRate: avg(L, r => r.found > 0 ? 1 : 0), not: avg(L, r => r.not), cc: avg(L, r => r.b.cc), obs: avg(L, r => r.b.obs) });
const all = acc.A.concat(acc.B), fb = all.filter(r => r.found > 0), nf = all.filter(r => !r.found);
console.log(JSON.stringify({ extra, games: n, foundBuilders: fb.length, scoreBuilders: fb.length ? avg(fb, r => r.score) : null, scoreOthers: avg(nf, r => r.score), winA: +(acc.winA / n).toFixed(3), biased: sum(acc.A), standard: sum(acc.B) }));
