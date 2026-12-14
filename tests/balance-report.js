// Analyse des tests appariés de tests/balance.js. Usage : node tests/balance-report.js train|disco fichier.jsonl
const fs = require('fs'), CL = require('../engine.js');
const [phase, file] = process.argv.slice(2);
const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => JSON.parse(l));
const bySeed = {}; rows.forEach(r => (bySeed[r.seed] = bySeed[r.seed] || {})[r.key] = r);
const keys = phase === 'train' ? ['a', 'b', 'c', 'd', 'e'] : phase === 'start' ? Array.from({ length: 13 }, (_, i) => i + 1) : Array.from({ length: 36 }, (_, i) => i + 1);
// Écart de chaque variante à la moyenne de toutes les variantes de la même partie (train) ou à la partie sans cadeau (disco)
const st = {}; keys.forEach(k => st[k] = { d: [], win: 0, n: 0, score: 0 });
let complete = 0;
for (const s in bySeed) {
  const R = bySeed[s];
  if (phase === 'train' || phase === 'start') { if (!keys.every(k => R[k])) continue; complete++; const m = keys.reduce((a, k) => a + R[k].margin, 0) / keys.length; keys.forEach(k => { st[k].d.push(R[k].margin - m); st[k].win += R[k].win; st[k].n++; st[k].score += R[k].score; }); }
  else { if (!R[0]) continue; complete++; keys.forEach(k => { if (R[k]) { st[k].d.push(R[k].margin - R[0].margin); st[k].win += R[k].win - R[0].win; st[k].n++; st[k].score += R[k].score - R[0].score; } }); }
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) / a.length); };
console.log(phase, 'parties appariées complètes :', complete);
const out = keys.map(k => ({ k, n: st[k].n, d: mean(st[k].d), se: se(st[k].d), win: st[k].win / st[k].n, score: st[k].score / st[k].n })).filter(x => x.n > 1).sort((a, b) => b.d - a.d);
for (const x of out) {
  const name = phase === 'start' ? (x.k + ' ' + CL.START[x.k].university + ' ' + JSON.stringify(CL.START[x.k].gain)) : phase === 'train' ? 'Tuile ' + x.k.toUpperCase() + ' ' + JSON.stringify(CL.TRAIN_START[x.k]) : (x.k + ' ' + CL.DISCO[x.k].name + ' (' + CL.DISCO[x.k].type + ')');
  const flag = Math.abs(x.d) > 2 * x.se ? (x.d > 0 ? '  ▲' : '  ▼') : '';
  console.log(name.padEnd(phase === 'disco' ? 50 : 70), 'n=' + String(x.n).padStart(3), 'écart', (x.d >= 0 ? '+' : '') + x.d.toFixed(1).padStart(5), '±' + x.se.toFixed(1), phase !== 'disco' ? ' vict ' + (x.win * 100).toFixed(0) + '%' : ' Δvict ' + (x.win >= 0 ? '+' : '') + (x.win * 100).toFixed(0) + ' pts', flag);
}
