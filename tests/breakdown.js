// node tests/breakdown.js [parties] : d'où viennent les PV (bots Stratège entre eux)
const CL = require('../engine.js'), B = require('../bots.js');
const N = +process.argv[2] || 4, src = {}, fin = {}; let tot = 0, cnt = 0;
for (let k = 0; k < N; k++) {
  const g = new CL.Game({ seed: 50 + k, players: [0, 1, 2].map(i => ({ name: 'S' + i, bot: 'stratege' })) });
  while (g.ask) g.choose(B.pick(g, 'stratege'));
  g.S.log.forEach(l => { const m = l.msg.match(/^([+-]?\d+) PV \((.*)\)$/); if (m) { const key = m[2].replace(/ (Nord|Sud|Centre)-(Ouest|Est)$/, ''); src[key] = (src[key] || 0) + +m[1]; } });
  g.S.scores.forEach(s => { for (const k in s) fin[k] = (fin[k] || 0) + s[k]; tot += s.total; cnt++; });
  const p = g.S.players[0];
  if (k === 0) console.log('Exemple J0 :', JSON.stringify({ k: p.k, b: p.b, c: p.c, inf: p.inf, not: CL.notLevel(p), spies: p.spies.length, disco: p.disco.filter(x => x).length, fund: p.fundings.length, val: p.fundings.filter(f => f.v).length, built: p.built, students: p.students }));
}
console.log('Score moyen', (tot / cnt).toFixed(1));
console.log('Composition finale (moyenne/joueur) :', Object.fromEntries(Object.entries(fin).map(([k, v]) => [k, +(v / cnt).toFixed(1)])));
console.log('PV en cours de partie (moyenne/joueur) :'); Object.entries(src).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + (v / cnt).toFixed(1).padStart(6) + '  ' + k));
