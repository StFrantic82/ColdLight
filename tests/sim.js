// node tests/sim.js [parties] : parties aléatoires 2 à 4 joueurs, vérifie l'absence d'erreur et des invariants
const CL = require('../engine.js');
function check(S) {
  for (const p of S.players) {
    for (const r of ['k', 'b', 'c', 'inf', 'workers', 'students']) if (p[r] < 0) throw new Error(p.name + ' ' + r + ' négatif : ' + p[r]);
    if (p.inf > 6) throw new Error('Influence > 6');
    if (p.distinctions.length > 3) throw new Error('> 3 Distinctions');
  }
  S.cities.forEach(c => { if (c.workers.length > S.n + 1) throw new Error('trop d\'ouvriers'); });
}
function play(n, seed, opts = {}) {
  let r = seed * 7919 + 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const g = new CL.Game(Object.assign({ seed, players: Array.from({ length: n }, (_, i) => ({ name: 'J' + i })) }, opts));
  let steps = 0;
  while (g.ask) {
    const os = g.ask.options;
    // biais : éviter de terminer trop vite les boucles d'action
    let o = os[Math.floor(rnd() * os.length)];
    if ((o.key === 'done' || o.key === 'no') && os.length > 1 && rnd() < .7) o = os[Math.floor(rnd() * (os.length - 1))];
    g.choose(o.key); check(g.S);
    if (++steps > 20000) throw new Error('blocage ' + g.ask.type);
  }
  return { g, steps };
}
module.exports = { play };
if (require.main === module) {
  const N = +process.argv[2] || 300; let tot = 0, st = 0; const t0 = Date.now(); const scores = [];
  for (let k = 1; k <= N; k++) {
    const n = 2 + (k % 3);
    try { const { g, steps } = play(n, k, { fifthType: k % 2 ? 'income' : 'instant' }); st += steps; tot++; scores.push(...g.S.scores.map(s => s.total)); }
    catch (e) { console.error('Partie', k, n + 'j :', e.stack.split('\n').slice(0, 4).join('\n')); process.exit(1); }
  }
  scores.sort((a, b) => a - b);
  console.log(tot + ' parties OK, ' + Math.round(st / tot) + ' décisions/partie, ' + ((Date.now() - t0) / tot).toFixed(1) + ' ms/partie, score médian ' + scores[scores.length >> 1] + ' (min ' + scores[0] + ', max ' + scores[scores.length - 1] + ')');
}
