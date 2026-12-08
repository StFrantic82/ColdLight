// Variante « espion » du bot : poids des features espion/cellule × m, bonus e par action Contre-espionnage.
// Duel contre le bot standard (2 joueurs, places alternées, mêmes graines). Usage : node tests/spy-focus.js m e parties graine
const CL = require('../engine.js'), B = require('../bots.js');
const SPYK = ['spy', 'cellFull', 'cellPart', 'cellConc', 'cellPot'];
function variant(m, e) {
  const tw = w => { const r = Object.assign({}, w); SPYK.forEach(k => { if (r[k]) r[k] *= m; }); r.espAct = e; return r; };
  const w = Object.assign({}, B.W); if (w.byDecade) w.byDecade = w.byDecade.map(tw); else Object.assign(w, tw(w));
  return w;
}
function stats(g, pid) {
  const p = g.S.players[pid];
  const rows = p.cell.map(r => r.filter(x => x != null).length);
  const cellVp = rows.reduce((a, n, i) => a + (n === 4 ? CL.CELL_ROW_VP[i] * 3 : 0), 0);
  return { score: g.S.scores[pid].total, esp: p.acts.espionage || 0, spies: p.spies.length, full: rows.filter(n => n === 4).length, cellVpApprox: cellVp };
}
function run(m, e, games, seed0, level = process.env.LEVEL || 'moyen') {
  const wA = variant(m, e), acc = { A: [], B: [], winA: 0 };
  for (let k = 0; k < games; k++) {
    const aSeat = k % 2, ws = aSeat ? [B.W, wA] : [wA, B.W];
    const g = new CL.Game({ seed: seed0 + (k >> 1), players: [0, 1].map(i => ({ name: 'P' + i, bot: level })), fifthType: 'income', firstGame: true });
    while (g.ask) g.choose(B.pick(g, level, ws[g.ask.pid]));
    acc.A.push(stats(g, aSeat)); acc.B.push(stats(g, 1 - aSeat));
    if (g.S.winners.includes(aSeat)) acc.winA += 1 / g.S.winners.length;
  }
  const avg = (L, k) => +(L.reduce((a, x) => a + x[k], 0) / L.length).toFixed(2);
  const sum = L => Object.fromEntries(['score', 'esp', 'spies', 'full'].map(k => [k, avg(L, k)]));
  return { m, e, games, winA: +(acc.winA / games).toFixed(3), spyBot: sum(acc.A), standard: sum(acc.B) };
}
module.exports = { variant, run };
if (require.main === module) {
  const [m, e, n, s] = process.argv.slice(2).map(Number);
  console.log(JSON.stringify(run(m, e, n || 20, s || 900)));
}
