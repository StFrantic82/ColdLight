/* Cold Light — bots. Un bot choisit une option de la question en cours.
   'hasard' : option au hasard (sans terminer trop tôt). 'stratege' : rejoue chaque option et évalue la position (glouton). */
(function (root) {
  const CL = (typeof require !== 'undefined') ? require('./engine.js') : root.CL;

  // Valeur d'une position pour le joueur pid (PV assurés + potentiel)
  // Évaluation = somme pondérée de caractéristiques ; poids appris dans bots-weights.js (sinon valeurs par défaut)
  const W0 = { vp: 1, k: .45, b: .45, c: .8, inf: .5, not: 2.2, media: .6, spy: 1.2, disco: 1.8, fundV: 2.5, fundU: -.6, student: 1.6, prof: 2.5, build: 2.2, worker: 1.5, train: .25, dist: 2.5,
    fundInc: .8, cellFull: .9, cellPart: .12, fundReady: 1.5, impNow: .6, cellConc: 0, discoInc: .4, fundPot: .3, cellPot: .5, profPot: .5, distPot: .5, endImp: .5, res4: .5, opp: .15 };
  const LEARNED = (typeof require !== 'undefined') ? (() => { try { return require('./bots-weights.js'); } catch (e) { return null; } })() : root.CL_BOT_WEIGHTS;
  const W = Object.assign({}, W0, LEARNED || {});
  const BASE = JSON.parse(JSON.stringify(W)); // poids livrés avec le jeu
  // Remplace les poids du bot (poids entraînés dans le labo) ; sans argument : revient aux poids livrés
  function setWeights(nw) { for (const k in W) delete W[k]; Object.assign(W, JSON.parse(JSON.stringify(nw || BASE))); }
  try { if (typeof localStorage !== 'undefined') { const s = JSON.parse(localStorage.getItem('coldlight-bot-w')); if (s && s.w && s.w.byDecade) setWeights(s.w); } } catch (e) { }
  const FUND_VP = [0, 0, 2, 4, 7, 10, 15], FUND_VP_COMPOSITE = [0, 1, 3, 6, 10, 15, 21];
  // Espions encore à venir (décennies suivantes), par niveau, selon le nombre de joueurs
  const futureCache = {};
  function futureSpies(n, d) {
    const key = n + '-' + d; if (futureCache[key]) return futureCache[key];
    const lv = {}; CL.D.spies.spies.filter(s => s.minPlayers <= n && CL.DECADES.indexOf(s.decade) > d).forEach(s => lv[s.level] = (lv[s.level] || 0) + 1);
    return futureCache[key] = lv;
  }
  // Valeur attendue des lignes de cellule incomplètes : PV × décomptes restants × chance de trouver les espions manquants
  function cellPotential(S, pid) {
    const p = S.players[pid], red = p.disco.includes(1) ? 1 : 0, R = 3 - S.decade;
    const onBoard = {}; S.cities.forEach(c => Object.values(c.spies).forEach(id => { if (id != null && id !== 'X') { const l = CL.SPY[id].level; onBoard[l] = (onBoard[l] || 0) + 1; } }));
    const fut = futureSpies(S.n, S.decade), avail = req => { let a = 0; for (const l in onBoard) if (+l >= req - red) a += onBoard[l]; for (const l in fut) if (+l >= req - red) a += fut[l] * .6; return a; };
    let v = 0;
    p.cell.forEach((row, i) => {
      const miss = row.map((x, j) => x == null ? CL.CELL[i][j].req : null).filter(x => x != null); if (!miss.length) return;
      let pr = 1; miss.forEach(req => pr *= Math.min(1, avail(req) / (S.n + 1)));
      const when = Math.max(0, R - (miss.length > 2 ? 1 : .5));
      v += CL.CELL_ROW_VP[i] * when * pr * (4 - miss.length) / 4;
    });
    return v;
  }
  // Caractéristiques d'une position pour un joueur (même clés que les poids) : la valeur est leur somme pondérée
  function feats(S, pid) {
    const p = S.players[pid], f = {}, add = (k, x) => { f[k] = (f[k] || 0) + x; };
    f.vp = p.vp; f.k = p.k; f.b = p.b; f.c = p.c; f.inf = p.inf; f.not = CL.notLevel(p); f.media = p.media;
    f.spy = p.spies.length; f.disco = p.disco.filter(x => x != null).length; f.dist = p.distinctions.length;
    f.fundV = p.fundings.filter(x => x.v).length; f.fundU = p.fundings.filter(x => !x.v).length;
    S.univ.forEach(u => { add('student', [4, 5, 6].filter(s => u.slots[s] === pid).length); add('prof', (u.prof === pid) + (u.cc === pid)); });
    f.build = Object.values(p.built).reduce((a, b) => a + b, 0); f.worker = p.workers; f.train = p.train.pos + 1;
    const R = 3 - S.decade, vt = new Set(p.fundings.filter(x => x.v).map(x => CL.FUND[x.id].type)), types = vt.size;
    const FT = p.disco.includes(3) ? FUND_VP_COMPOSITE : FUND_VP;
    f.fundInc = R * FT[types];
    // Long terme : projets en main d'un type nouveau (valeur de la diversité à venir)
    const nt = new Set(p.fundings.filter(x => !x.v).map(x => CL.FUND[x.id].type).filter(t => !vt.has(t))).size;
    f.fundPot = R * (FT[Math.min(6, types + nt)] - FT[types]);
    // Long terme : Brevets de revenu, évalués selon l'état actuel (le bot adapte son jeu à ce qu'il possède)
    f.discoInc = 0; for (const id of p.disco) if (id != null && CL.DISCO[id].type === 'income') f.discoInc += R * CL.incomeVp(S, pid, id);
    f.cellFull = 0; f.cellPart = 0; f.cellConc = 0;
    p.cell.forEach((row, i) => { const n = row.filter(x => x != null).length, m = R * CL.CELL_ROW_VP[i]; if (n === 4) f.cellFull += m; else { f.cellPart += m * n; f.cellConc += m * (n / 4) * (n / 4); } });
    f.cellPot = R > 0 ? cellPotential(S, pid) : 0;
    f.fundReady = p.fundings.filter(x => !x.v && CL.fundCondition(S, pid, CL.FUND[x.id])).length;
    f.impNow = 0; f.endImp = 0;
    S.cities.forEach((c, ci) => {
      const t = CL.IMPACT[c.impact], im = CL.impact(S, pid, ci);
      if (t.decade === CL.DECADES[S.decade] && !c.impactFlipped) f.impNow += Math.min(im, t.threshold) / t.threshold * CL.notLevel(p) * t.multiplier;
      if (t.decade !== 1970) f.endImp += Math.min(im, t.endgame.threshold) / t.endgame.threshold * t.endgame.vp;
    });
    // Plan Construction ciblée : se préparer (Notoriété, blueprints, points d'action sur la Construction) pour poser un bâtiment
    // dans une des 2 villes décomptées en fin de décennie, là où +1 d'Impact rapporte le plus
    f.bldPlan = 0;
    if (S.decade < 3) {
      const bi = S.cities.findIndex(c => c.action === 'build'), C0 = CL.CITIES[bi];
      const line = f2 => S.cities.reduce((n, c, i) => n + (f2(CL.CITIES[i]) ? c.workers.filter(w => w === pid).length : 0), 0);
      const ap = 1 + Math.max(line(x => x.row === C0.row), line(x => x.col === C0.col)) + (S.cities[bi].build.cc != null ? 1 : 0) + p.inf;
      const nl = CL.notLevel(p), res = p.b + Math.max(0, p.c);
      let bestCity = 0;
      S.cities.forEach((c, ci) => { const t = CL.IMPACT[c.impact]; if (t.decade !== CL.DECADES[S.decade] || c.impactFlipped) return;
        const gap = t.threshold - CL.impact(S, pid, ci); if (gap <= 0 || gap > p.workers + 1) return;
        bestCity = Math.max(bestCity, nl * t.multiplier / gap); });
      if (bestCity > 0) for (const b of ['obs', 'cc', 'iu']) {
        const i = p.built[b], lv = CL.BUILD[b].levels[i]; if (lv == null) continue;
        const cost = { iu: 2, obs: S.n, cc: 4 }[b];
        const r = (nl >= lv ? 1 : Math.max(0, 1 - (lv - nl) * .5)) * Math.min(1, res / cost) * Math.min(1, ap / lv);
        f.bldPlan = Math.max(f.bldPlan, r * (bestCity + (b === 'obs' ? 2 : 0)));
      }
    }
 // poids 0 par défaut (tests de stratégie)
    // Plan Impact de la décennie : PV attendus des 2 villes décomptées, selon l'écart au seuil et les ouvriers qui restent à poser
    f.impReach = 0;
    { const left = p.workers;
      S.cities.forEach((c, ci) => { const t = CL.IMPACT[c.impact]; if (t.decade !== CL.DECADES[S.decade] || c.impactFlipped) return;
        const gap = t.threshold - CL.impact(S, pid, ci), vp = CL.notLevel(p) * t.multiplier;
        f.impReach += gap <= 0 ? vp : gap > left ? 0 : vp * Math.pow(1 - gap / (left + 1), 1.5); }); }
    // Fin de partie : valeur actuelle des professeurs et Distinctions, ressources converties
    f.profPot = 0; S.univ.forEach(u => { const d = CL.UNIV[u.id];
      if (u.prof === pid) f.profPot += Math.min(6 * d.professor.mult, CL.distValue(S, pid, u.dist) * d.professor.mult);
      if (u.cc === pid) f.profPot += Math.min(6 * d.conference.mult, CL.distValue(S, pid, u.dist) * d.conference.mult); });
    f.distPot = p.distinctions.reduce((a, t) => a + Math.min(6, CL.distValue(S, pid, t)), 0);
    f.res4 = (p.k + p.b + 2 * p.c) / 4;
    f.espAct = (p.acts && p.acts.espionage) || 0; // poids 0 par défaut (variante « espion »)
    f.found = p.built.found || 0; f.notHigh = CL.notLevel(p) >= 4 ? 1 : 0; f.foundRdy = p.built.found ? 0 : Math.min(p.b, 4) / 4 + (p.c >= 1 ? .25 : 0); // poids 0 par défaut (variante « Foundation »)
    // Plan Foundation : 3 conditions (Notoriété 4, 4 blueprints + 1 crédit — les crédits remplacent les blueprints —, 4 points d'action sur la Construction)
    f.foundPlan = 0;
    if (!p.built.found && S.decade < 3) {
      const bi = S.cities.findIndex(c => c.action === 'build'), C0 = CL.CITIES[bi], c0 = S.cities[bi];
      const line = f2 => S.cities.reduce((n, c, i) => n + (f2(CL.CITIES[i]) ? c.workers.filter(w => w === pid).length : 0), 0);
      const ap = 1 + Math.max(line(x => x.row === C0.row), line(x => x.col === C0.col)) + (c0.build.cc != null ? 1 : 0) + p.inf;
      const freeSlot = c0.workers.length < S.n + 1 && S.cities.some(c => c.build.found == null);
      const res = Math.min(1, (Math.min(p.b, 4) + Math.max(0, Math.min(p.c - 1, 4 - Math.min(p.b, 4)))) / 4) * (p.c >= 1 ? 1 : .7);
      f.foundPlan = (Math.min(CL.notLevel(p), 4) / 4) * res * (freeSlot ? Math.min(1, ap / 4) : .5);
    }
    return f;
  }
  function raw(S, pid, w) { if (w.byDecade) w = w.byDecade[Math.min(2, S.decade)]; const f = feats(S, pid); let v = 0; for (const k in f) if (w[k]) v += f[k] * w[k]; return v; }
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
  // Décisions dont l'intérêt n'apparaît qu'à la fin de l'action (dépenser de l'Influence pour atteindre 4 points, choisir le bâtiment) :
  // on joue la suite de l'action avant d'évaluer, sinon le bot ne « voit » jamais la Foundation.
  const LOOK = { spendInf: 1, pickBuild: 1 };
  function oneStep(h, pid, w, depth = 0) {
    const os = h.ask.options; if (os.length === 1) return os[0].key;
    const ob = obvious(h.ask); if (ob) return ob;
    const look = !depth && (LOOK[h.ask.type] || (h.lookTurn && h.ask.type === 'turn'));
    let best = os[0].key, bv = -Infinity;
    for (const o of os) {
      let v; try {
        const hh = h.fork([o.key]);
        if (look) { let n = 0; while (hh.ask && hh.ask.pid === pid && hh.ask.type !== 'turn' && n++ < 15) hh.choose(oneStep(hh, pid, w, 1)); }
        v = value(hh.S, pid, w);
      } catch (e) { v = -Infinity; }
      if (v > bv) { bv = v; best = o.key; }
    }
    return best;
  }
  // Pour chaque option : on joue la suite de ses propres décisions (jusqu'à son prochain tour ou la main adverse), puis on évalue
  function rollout(g, key, pid, w, limit, throughTurn) {
    const h = g.fork([key]);
    let n = 0;
    while (h.ask && h.ask.pid === pid && (throughTurn || h.ask.type !== 'turn') && n++ < limit) h.choose(oneStep(h, pid, w));
    return value(h.S, pid, w);
  }
  // Recherche longue : on joue la fin de son tour, les tours adverses (glouton, poids standard) et son propre tour suivant, puis on évalue
  function rolloutLong(g, key, pid, w, limit) {
    const h = g.fork([key]); h.lookTurn = true;
    let n = 0, phase = 0; // 0 : fin de mon tour · 1 : tours adverses · 2 : mon tour suivant
    while (h.ask && n++ < limit) {
      const a = h.ask, mine = a.pid === pid;
      if (phase === 0 && !mine) phase = 1;
      else if (phase === 1 && mine && a.type === 'turn') phase = 2;
      else if (phase === 2 && !mine) break;
      h.choose(oneStep(h, a.pid, mine ? w : W));
    }
    return value(h.S, pid, w);
  }
  function pickLong(g, w) {
    const pid = g.ask.pid, os = g.ask.options;
    if (os.length === 1) return os[0].key;
    const ob = obvious(g.ask); if (ob) return ob;
    // pré-sélection rapide (recherche courte), puis recherche longue sur les 4 meilleures options
    const sc = os.map(o => { let v; try { v = rollout(g, o.key, pid, w, 30, true); } catch (e) { v = -Infinity; } return { k: o.key, v }; }).sort((a, b) => b.v - a.v);
    let best = sc[0].k, bv = -Infinity;
    for (const { k } of sc.slice(0, 3)) { let v; try { v = rolloutLong(g, k, pid, w, 90); } catch (e) { v = -Infinity; } if (k === 'end' || k === 'done') v += 0.01; if (v > bv) { bv = v; best = k; } }
    return best;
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
    // Expert : recherche longue (fin du tour, tours adverses, tour suivant) pour le choix de l'action ; « expert-court » = ancienne version
    if (level === 'expert' || level === 'maitre') return g.ask.type === 'turn' ? pickLong(g, w || W) : pickGreedy(g, w || W, true);
    if (level === 'expert-court') return pickGreedy(g, w || W, true);
    return pickGreedy(g, w || W);
  }
  const LEVELS = { expert: 'Expert' }; // un seul niveau proposé ; facile/moyen restent pour les tests
  const B = { pick, value, feats, W, W0, LEVELS, BASE, setWeights };
  if (typeof module !== 'undefined') module.exports = B; else root.CLBots = B;
})(typeof self !== 'undefined' ? self : this);
