/* Cold Light — bots. Un bot choisit une option de la question en cours.
   'hasard' : option au hasard (sans terminer trop tôt). 'stratege' : rejoue chaque option et évalue la position (glouton). */
(function (root) {
  const CL = (typeof require !== 'undefined') ? require('./engine.js') : root.CL;

  // Valeur d'une position pour le joueur pid (PV assurés + potentiel)
  // Évaluation = somme pondérée de caractéristiques ; poids appris dans bots-weights.js (sinon valeurs par défaut)
  const W0 = { vp: 1, k: .45, b: .45, c: .8, inf: .5, not: 2.2, media: .6, spy: 1.2, disco: 1.8, fundV: 2.5, fundU: -.6, student: 1.6, prof: 2.5, build: 2.2, worker: 1.5, train: .25, dist: 2.5,
    fundInc: .8, cellFull: .9, cellPart: .12, fundReady: 1.5, impNow: .6, cellConc: 0, profPot: .5, distPot: .5, endImp: .5, res4: .5, opp: .15 };
  const LEARNED = (typeof require !== 'undefined') ? (() => { try { return require('./bots-weights.js'); } catch (e) { return null; } })() : root.CL_BOT_WEIGHTS;
  const W = Object.assign({}, W0, LEARNED || {});
  function raw(S, pid, w) {
    const p = S.players[pid];
    let v = p.vp * w.vp + p.k * w.k + p.b * w.b + p.c * w.c + p.inf * w.inf + CL.notLevel(p) * w.not + p.media * w.media;
    v += p.spies.length * w.spy + p.disco.filter(x => x != null).length * w.disco + p.distinctions.length * w.dist;
    v += p.fundings.filter(x => x.v).length * w.fundV + p.fundings.filter(x => !x.v).length * w.fundU;
    S.univ.forEach(u => { v += [4, 5, 6].filter(s => u.slots[s] === pid).length * w.student + ((u.prof === pid) + (u.cc === pid)) * w.prof; });
    v += Object.values(p.built).reduce((a, b) => a + b, 0) * w.build + p.workers * w.worker + (p.train.pos + 1) * w.train;
    const R = 3 - S.decade, types = new Set(p.fundings.filter(x => x.v).map(x => CL.FUND[x.id].type)).size;
    v += R * [0, 0, 2, 4, 7, 10, 15][types] * w.fundInc;
    p.cell.forEach((row, i) => { const f = row.filter(x => x != null).length; v += R * CL.CELL_ROW_VP[i] * (f === 4 ? w.cellFull : f * w.cellPart + (f / 4) * (f / 4) * (w.cellConc || 0)); });
    p.fundings.forEach(x => { if (!x.v && CL.fundCondition(S, pid, CL.FUND[x.id])) v += w.fundReady; });
    S.cities.forEach((c, ci) => {
      const t = CL.IMPACT[c.impact], im = CL.impact(S, pid, ci);
      if (t.decade === CL.DECADES[S.decade] && !c.impactFlipped) v += Math.min(im, t.threshold) / t.threshold * CL.notLevel(p) * t.multiplier * w.impNow;
      if (t.decade !== 1970) v += Math.min(im, t.endgame.threshold) / t.endgame.threshold * t.endgame.vp * w.endImp;
    });
    // Fin de partie : valeur actuelle des professeurs et Distinctions, ressources converties
    S.univ.forEach(u => { const d = CL.UNIV[u.id];
      if (u.prof === pid) v += Math.min(6 * d.professor.mult, CL.distValue(S, pid, u.dist) * d.professor.mult) * w.profPot;
      if (u.cc === pid) v += Math.min(6 * d.conference.mult, CL.distValue(S, pid, u.dist) * d.conference.mult) * w.profPot; });
    p.distinctions.forEach(t => v += Math.min(6, CL.distValue(S, pid, t)) * w.distPot);
    v += (p.k + p.b + 2 * p.c) / 4 * w.res4;
    return v;
  }
  function value(S, pid, w = W) {
    if (S.over) return S.scores[pid].total * 10 - Math.max(...S.scores.filter((_, i) => i !== pid).map(s => s.total)) * 3;
    let v = raw(S, pid, w);
    if (w.opp) { let m = -Infinity; for (const q of S.players) if (q.id !== pid) m = Math.max(m, raw(S, q.id, w)); v -= m * w.opp; }
    return v;
  }

  function pickRandom(g, rnd = Math.random) {
    const os = g.ask.options;
    let o = os[Math.floor(rnd() * os.length)];
    if ((o.key === 'done' || o.key === 'no' || o.key === 'end') && os.length > 1 && rnd() < .7) o = os[Math.floor(rnd() * os.length)];
    return o.key;
  }
  // Glouton à un coup (sert de politique interne aux simulations)
  // Décisions évidentes : pas besoin de simuler chaque option
  function obvious(a) {
    const os = a.options, has = k => os.some(o => o.key === k);
    if (a.type === 'fsActivate' || a.type === 'notGate' || a.type === 'camera' || a.type === 'observatory') return has('yes') ? 'yes' : null;
    if (a.type === 'train') return os[0].key; // le plus loin
    return null;
  }
  function oneStep(h, pid, w) {
    const os = h.ask.options; if (os.length === 1) return os[0].key;
    const ob = obvious(h.ask); if (ob) return ob;
    let best = os[0].key, bv = -Infinity;
    for (const o of os) {
      let v; try { v = value(new CL.Game(h.cfg, h.moves.concat([o.key])).S, pid, w); } catch (e) { v = -Infinity; }
      if (v > bv) { bv = v; best = o.key; }
    }
    return best;
  }
  // Pour chaque option : on joue la suite de ses propres décisions (jusqu'à son prochain tour ou la main adverse), puis on évalue
  function rollout(g, key, pid, w, limit, throughTurn) {
    const h = new CL.Game(g.cfg, g.moves.concat([key]));
    let n = 0;
    while (h.ask && h.ask.pid === pid && (throughTurn || h.ask.type !== 'turn') && n++ < limit) h.choose(oneStep(h, pid, w));
    return value(h.S, pid, w);
  }
  function pickGreedy(g, w, deep, noise) {
    const pid = g.ask.pid, os = g.ask.options;
    if (os.length === 1) return os[0].key;
    const ob = obvious(g.ask); if (ob) return ob;
    let best = null, bv = -Infinity;
    for (const o of os) {
      let v;
      try { v = rollout(g, o.key, pid, w, deep ? 30 : 12, deep); } catch (e) { v = -Infinity; }
      if (o.key === 'end' || o.key === 'done') v += 0.01;
      if (noise) v += (Math.random() * 2 - 1) * noise;
      if (v > bv) { bv = v; best = o.key; }
    }
    return best;
  }
  // Facile : simule son action comme Moyen, mais avec une évaluation bruitée (erreurs de jugement)
  function pickEasy(g) {
    const t = g.ask.type, os = g.ask.options;
    if (t === 'turn') { // le plateau perso reste un choix de secours
      const city = os.filter(o => /^w\d$/.test(o.key));
      if (city.length && Math.random() < .15) return city[Math.floor(Math.random() * city.length)].key;
    }
    return pickGreedy(g, W, false, 6);
  }
  function pick(g, level, w) {
    if (level === 'facile' || level === 'hasard') return pickEasy(g);
    if (level === 'expert') return pickGreedy(g, w || W, true);
    return pickGreedy(g, w || W);
  }
  const LEVELS = { expert: 'Expert' }; // un seul niveau proposé ; facile/moyen restent pour les tests
  const B = { pick, value, W, W0, LEVELS };
  if (typeof module !== 'undefined') module.exports = B; else root.CLBots = B;
})(typeof self !== 'undefined' ? self : this);
