/* Cold Light — laboratoire : simule des parties de bots et résume les résultats. Utilisable dans un Worker, la page ou Node. */
(function (root) {
  const isNode = typeof require !== 'undefined' && typeof importScripts === 'undefined';
  const CL = isNode ? require('./engine.js') : root.CL, B = isNode ? require('./bots.js') : root.CLBots;
  // Une partie : renvoie un résumé compact
  function playOne(n, level, seed) {
    const g = new CL.Game({ seed, players: Array.from({ length: n }, (_, i) => ({ name: 'B' + i, bot: level })) });
    while (g.ask) g.choose(B.pick(g, level));
    return summarize(g.S);
  }
  // Résumé compact d'une partie terminée (simulée ou jouée)
  function summarize(S) {
    const n = S.n, src = S.players.map(() => ({}));
    S.log.forEach(l => { if (l.pid == null) return; const m = l.msg.match(/^([+-]?\d+) (?:PV|VP|SP) \((.*)\)$/); if (m) { const k = m[2].replace(/ (Nord|Sud|Centre)-(Ouest|Est)$/, ''); src[l.pid][k] = (src[l.pid][k] || 0) + +m[1]; } });
    // Profil détaillé de chaque joueur (départ, cartes, jeu)
    const dec = S.players.map(() => [0, 0, 0]);
    S.log.forEach(l => { if (l.pid == null || l.d == null) return; const m = l.msg.match(/^([+-]?\d+) (?:PV|VP|SP) \(/); if (m) dec[l.pid][Math.min(2, l.d)] += +m[1]; });
    const meta = S.players.map((p, pid) => {
      const st = p.start || {};
      const stud = S.univ.reduce((n, u) => n + [4, 5, 6].filter(s => u.slots[s] === pid).length, 0);
      return {
        tr: st.train || '', st: st.start || 0, sf: st.fund || '', l1: p.train.level1 ? p.train.tile : '',
        fu: p.fundings.map(f => f.id), fv: p.fundings.filter(f => f.v).map(f => f.id), dist: (p.distinctions || []).slice(),
        prof: S.univ.filter(u => u.prof === pid).length, cc: S.univ.filter(u => u.cc === pid).length, stud,
        spies: p.spies.length, rows: p.cell.filter(r => r.every(x => x != null)).length,
        bld: Object.values(p.built).reduce((a, b) => a + b, 0), laps: p.train.laps * 12 + Math.max(0, p.train.pos),
        not: p.notIdx, inf: p.inf, dec: dec[pid], bt: ['fs', 'iu', 'obs', 'cc', 'found'].map(b => p.built[b] || 0)
      };
    });
    return { n, s0: S.order0 ? 1 : 0, seat: (S.order0 || S.order).slice(), scores: S.scores, winners: S.winners, src, disco: S.players.map(p => p.disco.filter(x => x != null)), acts: S.players.map(p => Object.assign({}, p.acts)), spent: S.players.map(p => Object.assign({}, p.spent || {})), first: S.players.map(p => p.first.slice()), fifth: S.fifthType, univ: S.univ.map(u => u.id), meta };
  }
  // Agrège une liste de résumés
  function aggregate(list) {
    const A = { games: list.length, byPos: {}, comp: {}, src: {}, disco: {}, total: 0, players: 0, best: -Infinity };
    for (const r of list) {
      r.scores.forEach((s, pid) => {
        const pos = r.seat.indexOf(pid) + 1, k = r.n + '-' + pos;
        if (r.s0) { const b = A.byPos[k] = A.byPos[k] || { n: r.n, pos, games: 0, wins: 0, score: 0 };
        b.games++; b.score += s.total; if (r.winners.includes(pid)) b.wins += 1 / r.winners.length; }
        for (const c in s) A.comp[c] = (A.comp[c] || 0) + s[c];
        for (const c in r.src[pid]) A.src[c] = (A.src[c] || 0) + r.src[pid][c];
        r.disco[pid].forEach(id => { const d = A.disco[id] = A.disco[id] || { id, owned: 0, score: 0, wins: 0 }; d.owned++; d.score += s.total; if (r.winners.includes(pid)) d.wins += 1 / r.winners.length; });
        A.total += s.total; A.players++; A.best = Math.max(A.best, s.total);
      });
    }
    return A;
  }
  const LAB = { playOne, aggregate };
  LAB.summarize = summarize;
  if (isNode) module.exports = LAB; else root.CLLab = LAB;
  // Mode Worker
  if (typeof importScripts !== 'undefined' && typeof document === 'undefined') {
    self.onmessage = e => {
      if (e.data.type === 'tjob') { let r; try { r = root.CLTrain.playJob(e.data.job); } catch (err) { r = { scores: e.data.job.ws.map(() => 0), winners: [], err: String(err) }; } self.postMessage({ type: 'tres', id: e.data.id, r }); return; }
      const { n, level, count, seed } = e.data;
      for (let k = 0; k < count; k++) {
        const nn = n === 'mix' ? 2 + (k % 3) : n;
        self.postMessage({ type: 'game', r: playOne(nn, level, seed + k) });
      }
      self.postMessage({ type: 'done' });
    };
  }
})(typeof self !== 'undefined' ? self : this);
