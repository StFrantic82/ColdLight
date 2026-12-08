/* Cold Light — laboratoire : simule des parties de bots et résume les résultats. Utilisable dans un Worker, la page ou Node. */
(function (root) {
  const isNode = typeof require !== 'undefined' && typeof importScripts === 'undefined';
  const CL = isNode ? require('./engine.js') : root.CL, B = isNode ? require('./bots.js') : root.CLBots;
  // Une partie : renvoie un résumé compact
  function playOne(n, level, seed) {
    const g = new CL.Game({ seed, players: Array.from({ length: n }, (_, i) => ({ name: 'B' + i, bot: level })) });
    while (g.ask) g.choose(B.pick(g, level));
    const S = g.S, src = S.players.map(() => ({}));
    S.log.forEach(l => { if (l.pid == null) return; const m = l.msg.match(/^([+-]?\d+) (?:PV|VP|SP) \((.*)\)$/); if (m) { const k = m[2].replace(/ (Nord|Sud|Centre)-(Ouest|Est)$/, ''); src[l.pid][k] = (src[l.pid][k] || 0) + +m[1]; } });
    return { n, seat: S.order.slice(), scores: S.scores, winners: S.winners, src, disco: S.players.map(p => p.disco.filter(x => x != null)), acts: S.players.map(p => Object.assign({}, p.acts)), first: S.players.map(p => p.first.slice()), fifth: S.fifthType };
  }
  // Agrège une liste de résumés
  function aggregate(list) {
    const A = { games: list.length, byPos: {}, comp: {}, src: {}, disco: {}, total: 0, players: 0, best: -Infinity };
    for (const r of list) {
      r.scores.forEach((s, pid) => {
        const pos = r.seat.indexOf(pid) + 1, k = r.n + '-' + pos;
        const b = A.byPos[k] = A.byPos[k] || { n: r.n, pos, games: 0, wins: 0, score: 0 };
        b.games++; b.score += s.total; if (r.winners.includes(pid)) b.wins += 1 / r.winners.length;
        for (const c in s) A.comp[c] = (A.comp[c] || 0) + s[c];
        for (const c in r.src[pid]) A.src[c] = (A.src[c] || 0) + r.src[pid][c];
        r.disco[pid].forEach(id => { const d = A.disco[id] = A.disco[id] || { id, owned: 0, score: 0, wins: 0 }; d.owned++; d.score += s.total; if (r.winners.includes(pid)) d.wins += 1 / r.winners.length; });
        A.total += s.total; A.players++; A.best = Math.max(A.best, s.total);
      });
    }
    return A;
  }
  const LAB = { playOne, aggregate };
  if (isNode) module.exports = LAB; else root.CLLab = LAB;
  // Mode Worker
  if (typeof importScripts !== 'undefined' && typeof document === 'undefined') {
    self.onmessage = e => {
      const { n, level, count, seed } = e.data;
      for (let k = 0; k < count; k++) {
        const nn = n === 'mix' ? 2 + (k % 3) : n;
        self.postMessage({ type: 'game', r: playOne(nn, level, seed + k) });
      }
      self.postMessage({ type: 'done' });
    };
  }
})(typeof self !== 'undefined' ? self : this);
