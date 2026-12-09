// Parties Expert vs Expert résumées (format labo) pour analyser les meilleurs scores. Usage : node tests/top-scores.js parties graine [joueurs]
const CL = require('../engine.js'), B = require('../bots.js'), L = require('../lab.js');
const [n, s0, np] = process.argv.slice(2).map(Number);
for (let k = 0; k < (n || 20); k++) {
  const g = new CL.Game({ seed: (s0 || 20000) + k, players: Array.from({ length: np || 2 }, (_, i) => ({ name: 'P' + i, bot: 'expert' })), fifthType: 'income', firstGame: true });
  while (g.ask) g.choose(B.pick(g, 'expert'));
  console.log(JSON.stringify(L.summarize(g.S)));
}
