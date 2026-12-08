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
    // Revenus à venir : Financements validés (par type) et lignes de cellule, × décennies restantes
    const R = 3 - S.decade, types = new Set(p.fundings.filter(x => x.v).map(x => CL.FUND[x.id].type)).size;
    v += R * [0, 0, 2, 4, 7, 10, 15][types] * .8;
    p.cell.forEach((row, i) => { const f = row.filter(x => x != null).length; v += R * CL.CELL_ROW_VP[i] * (f === 4 ? .9 : f * .12); });
    // Financements validables : presque acquis
    p.fundings.forEach(x => { if (!x.v && CL.fundCondition(S, pid, CL.FUND[x.id])) v += 1.5; });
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
  // Glouton à un coup (sert de politique interne aux simulations)
  function oneStep(h, pid, w) {
    const os = h.ask.options; if (os.length === 1) return os[0].key;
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
  function pickGreedy(g, w, deep) {
    const pid = g.ask.pid, os = g.ask.options;
    if (os.length === 1) return os[0].key;
    let best = null, bv = -Infinity;
    for (const o of os) {
      let v;
      try { v = rollout(g, o.key, pid, w, deep ? 30 : 12, deep); } catch (e) { v = -Infinity; }
      if (o.key === 'end' || o.key === 'done') v += 0.01;
      if (v > bv) { bv = v; best = o.key; }
    }
    return best;
  }
  // Facile : un coup d'avance, et 1 fois sur 4 un choix au hasard
  function pickEasy(g) {
    if (Math.random() < .25) return pickRandom(g);
    return oneStep(g, g.ask.pid, W);
  }
  function pick(g, level) {
    if (level === 'facile' || level === 'hasard') return pickEasy(g);
    if (level === 'expert') return pickGreedy(g, W, true);
    return pickGreedy(g);
  }
  const LEVELS = { facile: 'Facile', moyen: 'Moyen', expert: 'Expert' };
  const B = { pick, value, W, LEVELS };
  if (typeof module !== 'undefined') module.exports = B; else root.CLBots = B;
})(typeof self !== 'undefined' ? self : this);
