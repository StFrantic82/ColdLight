// Tuile Train de départ : score, actions Logistique, tours de voie, victoires (Expert vs Expert, 2 j.)
const CL = require('../engine.js'), B = require('../bots.js');
const [n, s0] = process.argv.slice(2).map(Number), LV = process.env.LEVEL || 'expert';
// Jeux de tuiles candidats (TV=nom)
const SETS = {
  v1: { a: { impact: 2, extraMove: 0, immediate: { c: 2, inf: 1 } }, b: { impact: 3, extraMove: 0, immediate: { k: 2 } }, c: { impact: 2, extraMove: 1 },
        d: { impact: 1, extraMove: 1, immediate: { b: 2, c: 1 } }, e: { impact: 1, extraMove: 1, immediate: { train: 2 } } },
  v2: { a: { impact: 2, extraMove: 0, immediate: { c: 2, inf: 1 } }, b: { impact: 3, extraMove: 0, immediate: { k: 2 } }, c: { impact: 2, extraMove: 1 },
        d: { impact: 1, extraMove: 1, immediate: { b: 2 } }, e: { impact: 1, extraMove: 1, immediate: { train: 3 } } },
  v3: { a: { impact: 2, extraMove: 0, immediate: { c: 2, inf: 2 } }, b: { impact: 3, extraMove: 0, immediate: { k: 2 } }, c: { impact: 2, extraMove: 1 },
        d: { impact: 1, extraMove: 1, immediate: { b: 2 } }, e: { impact: 1, extraMove: 1, immediate: { train: 2 } } },
};
const L1SETS = {
  w1: { a: { impact: 3, extraMove: 0, immediate: { vp: 3 } }, b: { impact: 3, extraMove: 0, immediate: { c: 1 } }, c: { impact: 2, extraMove: 3 },
        d: { impact: 2, extraMove: 2, immediate: { inf: 2 } }, e: { impact: 3, extraMove: 1 } },
  w2: { a: { impact: 3, extraMove: 0, immediate: { vp: 3 } }, b: { impact: 3, extraMove: 0, immediate: { c: 1 } }, c: { impact: 2, extraMove: 3, immediate: { k: 2 } },
        d: { impact: 2, extraMove: 2, immediate: { inf: 2 } }, e: { impact: 3, extraMove: 1, immediate: { k: 1 } } },
  w3: { a: { impact: 3, extraMove: 0, immediate: { vp: 3 } }, b: { impact: 3, extraMove: 0, immediate: { c: 1 } }, c: { impact: 2, extraMove: 3, immediate: { k: 2 } },
        d: { impact: 2, extraMove: 2, immediate: { inf: 2 } }, e: { impact: 3, extraMove: 1, immediate: { k: 2, inf: 1 } } },
};
if (process.env.TL) for (const [id, t] of Object.entries(L1SETS[process.env.TL])) { const x = CL.TRAIN_L1[id]; delete x.immediate; Object.assign(x, t); }
if (process.env.TV) for (const [id, t] of Object.entries(SETS[process.env.TV])) { const x = CL.TRAIN_START[id]; delete x.immediate; Object.assign(x, t); }
for (let k = 0; k < (n || 20); k++) {
  const g = new CL.Game({ seed: (s0 || 5000) + k, players: [0, 1].map(i => ({ name: 'P' + i, bot: LV })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(B.pick(g, LV));
  g.S.players.forEach(p => console.log(JSON.stringify({ seed: (s0 || 5000) + k, pid: p.id, tile: (p.start || {}).train, l1: p.train.level1 ? p.train.tile : '', acts: p.acts,
    laps: p.train.laps * 12 + Math.max(0, p.train.pos), score: g.S.scores[p.id].total, win: g.S.winners.includes(p.id), first: g.S.order[0] === p.id })));
}
