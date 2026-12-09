// Vérifie que Game.fork (copie au début du tour) donne exactement la même partie qu'un rejeu complet
const CL = require('../engine.js'), B = require('../bots.js');
const strip = S => JSON.stringify(Object.keys(S).filter(k => k !== 'rnd' && k !== 'cfg' && k !== 'turnMark').sort().map(k => [k, S[k]]));
let ok = 0, ko = 0, tFork = 0, tFull = 0;
for (let s = 1; s <= 4; s++) {
  const g = new CL.Game({ seed: s, players: Array.from({ length: 2 + (s % 3) }, (_, i) => ({ name: 'P' + i, bot: 'moyen' })) });
  let step = 0;
  while (g.ask) {
    if (step++ % 7 === 0) {
      const k = g.ask.options[Math.floor(g.ask.options.length / 2)].key;
      let t = Date.now(); const a = g.fork([k]); tFork += Date.now() - t;
      t = Date.now(); const b = new CL.Game(g.cfg, g.moves.concat([k])); tFull += Date.now() - t;
      if (strip(a.S) === strip(b.S) && JSON.stringify(a.ask) === JSON.stringify(b.ask)) ok++; else { ko++; if (ko < 3) console.log('différence', s, step); }
    }
    g.choose(B.pick(g, 'moyen'));
  }
}
console.log('fork identique :', ok, '· différences :', ko, '· temps fork', tFork, 'ms / rejeu complet', tFull, 'ms');
