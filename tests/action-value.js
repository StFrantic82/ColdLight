// Valeur des actions : parties bot standard vs bot standard ; pour chaque joueur, nombre d'actions de chaque type et score final.
// Usage : node tests/action-value.js parties graine > sortie.jsonl
const CL = require('../engine.js'), B = require('../bots.js');
const LV = process.env.LEVEL || 'moyen';
const [n, s0] = process.argv.slice(2, 4).map(Number), variant = process.argv[4] || '';
// Variante « trainc » : les 2 tronçons à crédit ne donnent plus que 1 crédit (pas de savoir)
if (variant.includes('trainc')) CL.CITIES.forEach(c => { if (c.seg.c) c.seg = { c: 1 }; });
for (let k = 0; k < (n || 20); k++) {
  const g = new CL.Game({ seed: (s0 || 3000) + k, players: [0, 1].map(i => ({ name: 'P' + i, bot: LV })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(B.pick(g, LV));
  g.S.players.forEach(p => console.log(JSON.stringify({ variant, seed: (s0 || 3000) + k, pid: p.id, acts: p.acts, score: g.S.scores[p.id].total, win: g.S.winners.includes(p.id), sc: g.S.scores[p.id] })));
}
