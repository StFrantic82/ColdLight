/* Cold Light — entraînement du bot par générations (labo).
   À chaque génération : 2 variantes du champion (quelques poids modifiés au hasard) jouent chacune 40 parties,
   assises à une place contre des copies du champion. La meilleure est rejouée sur 80 nouvelles parties ;
   elle ne devient champion que si elle reste devant d'au moins une erreur-type (le hasard d'une partie pèse ±30 PV d'écart).
   À la fin : contrôle contre le bot de départ.
   Utilisable dans la page (parties réparties sur des Workers), dans un Worker et dans Node. */
(function (root) {
  const isNode = typeof require !== 'undefined' && typeof importScripts === 'undefined';
  const CL = isNode ? require('./engine.js') : root.CL, B = isNode ? require('./bots.js') : root.CLBots;
  const LEVEL = 'expert-court'; // la recherche courte, 2× plus rapide ; les poids trouvés servent aussi à l'Expert
  const FIXED = new Set(['vp']); // échelle de référence : 1 PV acquis
  const clone = o => JSON.parse(JSON.stringify(o));
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());

  // Variante : 3 à 5 poids multipliés par un facteur (≈ ×0,7 à ×1,4), sur les 3 décennies ou une seule
  function mutate(w, seed, sigma = 0.35) {
    const r = rng(seed), c = clone(w), decs = c.byDecade || [c];
    const keys = Object.keys(decs[0]).filter(k => typeof decs[0][k] === 'number' && decs[0][k] !== 0 && !FIXED.has(k));
    const nk = 3 + Math.floor(r() * 3), changes = [];
    for (let i = 0; i < nk && keys.length; i++) {
      const k = keys.splice(Math.floor(r() * keys.length), 1)[0], f = Math.exp(gauss(r) * sigma);
      const d = r() < .5 ? -1 : Math.floor(r() * decs.length);
      (d < 0 ? decs : [decs[d]]).forEach(o => { if (typeof o[k] === 'number') o[k] = +(o[k] * f).toFixed(4); });
      changes.push({ k, f: +f.toFixed(2), d });
    }
    return { w: c, changes };
  }
  // Une partie : weights[pid] pour chaque joueur ; renvoie les scores
  function playJob(job) {
    const g = new CL.Game({ seed: job.seed, players: job.ws.map((_, i) => ({ name: 'B' + i, bot: LEVEL })) });
    let guard = 0;
    while (g.ask && guard++ < 5000) g.choose(B.pick(g, LEVEL, job.ws[g.ask.pid]));
    return { scores: g.S.scores.map(s => s.total), winners: g.S.winners || [] };
  }
  const nFor = (mode, k) => mode === 'mix' ? 2 + (k % 3) : +mode;
  // Parties d'un test : le candidat à une place (tournante), le reste = adversaire de référence ; mêmes parties pour tous les candidats
  function jobs(cand, ref, seeds, mode) {
    return seeds.map((seed, k) => { const n = nFor(mode, k), seat = k % n, ws = Array(n).fill(ref); ws[seat] = cand; return { seed, seat, n, ws }; });
  }
  // Écart moyen (score du candidat − moyenne des autres), victoires et part équitable
  function score(js, rs) {
    let m = 0, m2 = 0, win = 0, fair = 0;
    js.forEach((j, i) => { const s = rs[i].scores, o = s.filter((_, p) => p !== j.seat), d = s[j.seat] - o.reduce((a, b) => a + b, 0) / o.length; m += d; m2 += d * d; if (rs[i].winners.includes(j.seat)) win += 1 / rs[i].winners.length; fair += 1 / j.n; });
    const n = js.length, mean = m / n, sd = Math.sqrt(Math.max(0, m2 / n - mean * mean));
    return { n, margin: mean, se: sd / Math.sqrt(n), win: win / n, fair: fair / n };
  }

  // Entraînement. exec(jobs) → Promise des résultats (même ordre). opts : start, gens, pop, games, regames, mode, seed
  async function evolve(o) {
    let champ = clone(o.start); const hist = [];
    const pop = o.pop || 2, games = o.games || 40, regames = o.regames || 80, mode = o.mode || '3', seed0 = o.seed || 1;
    for (let gen = 0; gen < (o.gens || 10); gen++) {
      if (o.stop && o.stop()) break;
      const base = seed0 + gen * 1000;
      const seeds = Array.from({ length: games }, (_, k) => base + k);
      const cands = Array.from({ length: pop }, (_, i) => mutate(champ, base * 7 + i * 131 + 3, o.sigma));
      const all = []; cands.forEach(c => all.push(...jobs(c.w, champ, seeds, mode)));
      if (o.onPhase) o.onPhase({ gen, phase: 'try', total: all.length });
      const rs = await o.exec(all);
      if (o.stop && o.stop() && rs.length < all.length) break;
      const fits = cands.map((c, i) => score(all.slice(i * games, (i + 1) * games), rs.slice(i * games, (i + 1) * games)));
      const bi = fits.reduce((b, f, i) => f.margin > fits[b].margin ? i : b, 0);
      // Contre-épreuve sur de nouvelles parties, pour écarter une variante simplement chanceuse
      const seeds2 = Array.from({ length: regames }, (_, k) => base + 500 + k), j2 = jobs(cands[bi].w, champ, seeds2, mode);
      if (o.onPhase) o.onPhase({ gen, phase: 'check', total: j2.length });
      const r2 = await o.exec(j2);
      if (o.stop && o.stop() && r2.length < j2.length) break;
      const chk = score(j2, r2), ok = chk.margin > Math.max(1, chk.se); // devant d'au moins une erreur-type
      if (ok) champ = cands[bi].w;
      const h = { gen: gen + 1, best: +fits[bi].margin.toFixed(2), check: +chk.margin.toFixed(2), se: +chk.se.toFixed(2), ok, changes: cands[bi].changes };
      hist.push(h); if (o.onGen) o.onGen(h, champ);
    }
    return { champ, hist };
  }
  // Contrôle final : le champion à une place contre le bot de départ, sur des parties neuves
  async function validate(o) {
    const seeds = Array.from({ length: o.games || 100 }, (_, k) => (o.seed || 99) * 10000 + 900000 + k);
    const js = jobs(o.cand, o.ref, seeds, o.mode || '3');
    if (o.onPhase) o.onPhase({ phase: 'final', total: js.length });
    const rs = await o.exec(js);
    return score(js.slice(0, rs.length), rs);
  }
  // Différences lisibles entre deux jeux de poids
  function diff(a, b) {
    const out = [], A = a.byDecade || [a], Bd = b.byDecade || [b];
    Object.keys(A[0]).forEach(k => { const f = A.map((o, d) => (Bd[d] && o[k]) ? Bd[d][k] / o[k] : 1); if (f.some(x => Math.abs(x - 1) > .02)) out.push({ k, f: f.map(x => +x.toFixed(2)) }); });
    return out.sort((x, y) => Math.max(...y.f.map(v => Math.abs(Math.log(v)))) - Math.max(...x.f.map(v => Math.abs(Math.log(v)))));
  }
  const T = { mutate, playJob, jobs, score, evolve, validate, diff, LEVEL };
  if (isNode) module.exports = T; else root.CLTrain = T;
})(typeof self !== 'undefined' ? self : this);
