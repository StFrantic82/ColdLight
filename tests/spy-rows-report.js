const fs = require('fs'); const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
const A = ['espionage', 'logistics', 'patent', 'funding', 'build', 'research'];
const by = {}; rows.forEach(r => (by[r.vp] = by[r.vp] || []).push(r));
for (const v in by) {
  const G = by[v], P = G.flatMap(r => r.pl); const m = f => P.reduce((a, p) => a + f(p), 0) / P.length;
  // écart gagnant − perdant (dernier) par action
  const gap = a => G.reduce((s, r) => { const sorted = r.pl.slice().sort((x, y) => y.score - x.score); return s + (sorted[0].acts[a] || 0) - (sorted[2].acts[a] || 0); }, 0) / G.length;
  // corrélation actions d'espionnage / écart au score moyen de la partie
  const xs = [], ys = []; G.forEach(r => { const mu = r.pl.reduce((a, p) => a + p.score, 0) / 3; r.pl.forEach(p => { xs.push(p.acts.espionage || 0); ys.push(p.score - mu); }); });
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  console.log('PV lignes ' + v.padEnd(8), 'parties', G.length, '| score', m(p => p.score).toFixed(1), '| actions Espionnage', m(p => p.acts.espionage || 0).toFixed(2), 'Logistique', m(p => p.acts.logistics || 0).toFixed(2),
    '| espions', m(p => p.spies).toFixed(1), 'lignes pleines', m(p => p.rows).toFixed(2), '| gagnant−dernier : Esp', gap('espionage').toFixed(2), 'Logi', gap('logistics').toFixed(2), '| PV par action Esp', slope.toFixed(1));
}
