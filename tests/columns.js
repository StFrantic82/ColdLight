// Vérifie les bonus de colonne de la cellule d'espions sur des parties de bots orientés espion.
const CL = require('../engine.js'), B = require('../bots.js');
const w = Object.assign({}, B.W); w.byDecade = w.byDecade.map(x => Object.assign({}, x, { spy: (x.spy || 0) * 3, cellFull: (x.cellFull || 0) * 3, cellPart: (x.cellPart || 0) * 3, espAct: 4 }));
const seen = { 1: 0, 2: 0, 3: 0, 4: 0 }; let ok = 0, ko = 0;
const fail = m => { ko++; console.log('ÉCHEC', m); };
for (let k = 0; k < +(process.argv[2] || 20) && (Object.values(seen).some(v => v < 2)); k++) {
  const g = new CL.Game({ seed: 4000 + k, players: [0, 1].map(i => ({ name: 'P' + i, bot: 'moyen' })), fifthType: 'income', firstGame: true });
  while (g.ask) {
    const pid = g.ask.pid, before = JSON.parse(JSON.stringify(g.S)), nLog = g.S.log.length;
    g.choose(B.pick(g, 'moyen', w));
    const S = g.S;
    S.log.slice(nLog).forEach(l => {
      const m = l.msg.match(/complète la colonne (\d)/); if (!m) return;
      const j = +m[1], p0 = before.players[l.pid], p1 = S.players[l.pid]; seen[j]++;
      // les effets peuvent attendre un choix : on termine les sous-questions du même joueur
      while (g.ask && g.ask.pid === l.pid && g.ask.type !== 'turn') g.choose(B.pick(g, 'moyen', w));
      const p2 = g.S.players[l.pid], onBoard = st => st.cities.reduce((n, c) => n + c.workers.filter(x => x === l.pid).length, 0);
      if (j === 1) (p2.students === p0.students - 1 || p0.students === 0) ? ok++ : fail('col 1 : pas d\'étudiant posé');
      if (j === 2) (p2.fundings.filter(f => f.v).length > p0.fundings.filter(f => f.v).length || !p0.fundings.some(f => !f.v)) ? ok++ : fail('col 2 : pas de validation');
      if (j === 3) { const d = onBoard(g.S) - onBoard(before); (d <= -1 && p2.workers >= p0.workers) ? ok++ : fail('col 3 : ouvrier non repris (Δville ' + d + ', main ' + p0.workers + '→' + p2.workers + ')'); }
      if (j === 4) p2.mediaVal === 2 ? ok++ : fail('col 4 : marqueur Média pas sur +2');
    });
  }
}
console.log('colonnes complétées :', JSON.stringify(seen), '· vérifications OK :', ok, '· échecs :', ko);
