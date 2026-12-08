// Variantes de règles pour rendre l'espionnage plus rentable, testées avec le bot espion (m=2, e=2) contre le bot standard.
// Usage : node tests/spy-rules.js <variante> [parties] [graine]   variantes : base, rows, spyvp, cheap, rows+spyvp
const CL = require('../engine.js'), { run } = require('./spy-focus.js');
// Bonus des cases : chaque bonus existant +1 (sauf Distinction), case sans bonus → +1 PV
function bonusUp() { CL.CELL.flat().forEach(x => { if (x.g) { for (const k in x.g) if (k !== 'distinction') x.g[k] += 1; } else if (!x.c) x.g = { vp: 1 }; }); }
const V = {
  base: () => {},
  rows: () => { CL.CELL_ROW_VP.splice(0, 3, 6, 8, 10); },
  spyvp: () => { CL.RULES.spyVp = 1; },
  cheap: () => { CL.RULES.spyDiscount = 1; },
  nocost: () => { CL.CELL.flat().forEach(x => { delete x.c; }); },
  bonus: () => bonusUp(),
  'nocost+bonus': () => { CL.CELL.flat().forEach(x => { delete x.c; }); bonusUp(); },
  'cost2gain+bonus': () => { CL.CELL.flat().forEach(x => { if (x.c) { x.g = Object.assign({}, x.g || {}, x.c); delete x.c; } }); bonusUp(); },
  'rows+bonus': () => { CL.CELL_ROW_VP.splice(0, 3, 6, 8, 10); bonusUp(); },
  'rows8+bonus': () => { CL.CELL_ROW_VP.splice(0, 3, 8, 10, 12); bonusUp(); },
  'rows+spyvp': () => { CL.CELL_ROW_VP.splice(0, 3, 6, 8, 10); CL.RULES.spyVp = 1; },
};
const [name, n, s] = process.argv.slice(2);
V[name]();
console.log(JSON.stringify(Object.assign({ variante: name }, run(2, 2, +n || 40, +s || 2000))));
