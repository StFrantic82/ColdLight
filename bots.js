/* Cold Light — bots. Un bot choisit une option de la question en cours.
   'hasard' : option au hasard (sans terminer trop tôt). 'stratege' : rejoue chaque option et évalue la position (glouton). */
(function (root) {
  const CL = (typeof require !== 'undefined') ? require('./engine.js') : root.CL;

  // Valeur d'une position pour le joueur pid (PV assurés + potentiel)
  const W = { vp: 1, k: .45, b: .45, c: .8, inf: .5, not: 2.2, media: .6, spy: 1.2, disco: 1.8, fundV: 2.5, fundU: -.6, student: 1.6, prof: 2.5, build: 2.2, worker: 1.5, train: .25, dist: 2.5 };
  function value(S, pid, w = W) {
    const p = S.players[pid];
    if (S.over) return S.scores[pid].total * 10 - Math.max(...S.scores.filter((_, i) => i !== pid).map(s => s.total)) * 3;
    let v = p.vp * w.vp + p.k * w.k + p.b * w.b + p.c * w.c + p.inf * w.inf + CL.notLevel(p) * w.not + p.media * w.media;
    v += p.spies.length * w.spy + p.disco.filter(x => x != null).length * w.disco + p.distinctions.length * w.dist;
    v += p.fundings.filter(x => x.v).length * w.fundV + p.fundings.filter(x => !x.v).length * w.fundU;
    S.univ.forEach(u => { v += [4, 5, 6].filter(s => u.slots[s] === pid).length * w.student + ((u.prof === pid) + (u.cc === pid)) * w.prof; });
    v += Object.values(p.built).reduce((a, b) => a + b, 0) * w.build + p.workers * w.worker + (p.train.pos + 1) * w.train;
    // Impact dans les villes décomptées cette décennie
    S.cities.forEach((c, ci) => {
      const t = CL.IMPACT[c.impact];
      if (t.decade === CL.DECADES[S.decade] && !c.impactFlipped) {
        const im = CL.impact(S, pid, ci);
        v += Math.min(im, t.threshold) / t.threshold * CL.notLevel(p) * t.multiplier * .6;
      }
    });
    return v;
  }

  function pickRandom(g, rnd = Math.random) {
    const os = g.ask.options;
    let o = os[Math.floor(rnd() * os.length)];
    if ((o.key === 'done' || o.key === 'no' || o.key === 'end') && os.length > 1 && rnd() < .7) o = os[Math.floor(rnd() * os.length)];
    return o.key;
  }
  function pickGreedy(g, w) {
    const pid = g.ask.pid, os = g.ask.options;
    if (os.length === 1) return os[0].key;
    let best = null, bv = -Infinity;
    for (const o of os) {
      let v;
      try {
        const h = new CL.Game(g.cfg, g.moves.concat([o.key]));
        // avance les questions qui suivent pour le même joueur avec le hasard léger : on évalue tel quel
        v = value(h.S, pid, w);
      } catch (e) { v = -Infinity; }
      if (o.key === 'end' || o.key === 'done') v += 0.01; // à égalité, ne pas tourner en rond
      if (v > bv) { bv = v; best = o.key; }
    }
    return best;
  }
  function pick(g, level) {
    if (level === 'hasard') return pickRandom(g);
    return pickGreedy(g);
  }
  const LEVELS = { hasard: 'Hasard', stratege: 'Stratège' };
  const B = { pick, value, W, LEVELS };
  if (typeof module !== 'undefined') module.exports = B; else root.CLBots = B;
})(typeof self !== 'undefined' ? self : this);
