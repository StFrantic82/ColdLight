// Variantes de règles pour rendre l'espionnage plus rentable, testées avec le bot espion (m=2, e=2) contre le bot standard.
// Usage : node tests/spy-rules.js <variante> [parties] [graine]   variantes : base, rows, spyvp, cheap, rows+spyvp
const CL = require('../engine.js'), { run } = require('./spy-focus.js');
const V = {
  base: () => {},
  rows: () => { CL.CELL_ROW_VP.splice(0, 3, 6, 8, 10); },
  spyvp: () => { CL.RULES.spyVp = 1; },
  cheap: () => { CL.RULES.spyDiscount = 1; },
  'rows+spyvp': () => { CL.CELL_ROW_VP.splice(0, 3, 6, 8, 10); CL.RULES.spyVp = 1; },
};
const [name, n, s] = process.argv.slice(2);
V[name]();
console.log(JSON.stringify(Object.assign({ variante: name }, run(2, 2, +n || 40, +s || 2000))));
