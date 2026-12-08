// node tests/train.js [minutes] : stratégie évolutionnaire sur les poids du bot (reprend où il s'était arrêté)
const fs = require('fs'), path = require('path'), B = require('../bots.js'), { duel } = require('./duel.js');
const STATE = path.join(__dirname, 'train-state.json'), OUT = path.join(__dirname, '..', 'bots-weights.js');
const st = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { gen: 0, best: Object.assign({}, B.W0), sigma: .3, seed: 10000, accepted: 0, log: [] };
const end = Date.now() + (+process.argv[2] || 8) * 60000, K = 4, G = +process.argv[3] || 8;
const keys = Object.keys(st.best);
function mutate(w, s) { const m = {}; for (const k of keys) { const r = Math.random(); m[k] = r < .35 ? w[k] * Math.exp(s * (Math.random() * 2 - 1)) + (Math.abs(w[k]) < .05 ? (Math.random() - .5) * .2 : 0) : w[k]; } return m; }
while (Date.now() < end) {
  st.gen++; let bestC = null;
  for (let i = 0; i < K && Date.now() < end; i++) {
    const c = mutate(st.best, st.sigma), r = duel(c, st.best, G, st.seed); st.seed += G;
    if (r.win >= .625 && r.diff > 3 && (!bestC || r.diff > bestC.r.diff)) bestC = { c, r };
  }
  if (bestC) {
    // confirmation sur d'autres graines
    const v = duel(bestC.c, st.best, G, st.seed); st.seed += G;
    if (v.win >= .5 && v.diff > 0) { st.best = bestC.c; st.accepted++; st.log.push({ gen: st.gen, r: bestC.r, v }); fs.writeFileSync(OUT, '/* Poids appris par auto-jeu (tests/train.js) */\n(function (root) { const W = ' + JSON.stringify(st.best) + ';\n  if (typeof module !== "undefined") module.exports = W; else root.CL_BOT_WEIGHTS = W; })(typeof self !== "undefined" ? self : this);\n'); }
  }
  st.sigma = Math.max(.12, st.sigma * .97);
  fs.writeFileSync(STATE, JSON.stringify(st));
  console.log('gen', st.gen, 'acceptés', st.accepted, bestC ? JSON.stringify(bestC.r) : '—');
}
