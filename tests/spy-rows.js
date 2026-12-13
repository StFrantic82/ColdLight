// Effet des PV de lignes de cellule sur l'espionnage (3 joueurs, bots standard, mêmes graines pour chaque variante).
// Usage : node tests/spy-rows.js <graines> sortie.jsonl "4,6,8" "6,8,10" ...
const { Worker, isMainThread, parentPort } = require('worker_threads');
const LV = 'expert-court';
if (!isMainThread) {
  const CL = require('../engine.js'), B = require('../bots.js');
  parentPort.on('message', j => {
    j.vp.forEach((v, i) => CL.CELL_ROW_VP[i] = v);
    const g = new CL.Game({ seed: j.seed, players: [0, 1, 2].map(i => ({ name: 'B' + i, bot: LV })) });
    while (g.ask) g.choose(B.pick(g, LV));
    const pl = g.S.players.map((p, i) => ({ score: g.S.scores[i].total, win: g.S.winners.includes(i) ? 1 / g.S.winners.length : 0, acts: p.acts, spies: p.spies.length, rows: p.cell.filter(r => r.every(x => x != null)).length }));
    parentPort.postMessage({ seed: j.seed, vp: j.vp.join('/'), pl });
  });
  return;
}
const fs = require('fs'), os = require('os');
const [n, out, ...vars] = process.argv.slice(2);
const jobs = []; for (let k = 0; k < +n; k++) for (const v of vars) jobs.push({ seed: 640000 + k, vp: v.split(',').map(Number) });
let next = 0;
for (let i = 0; i < os.cpus().length; i++) { const w = new Worker(__filename); const feed = () => next < jobs.length ? w.postMessage(jobs[next++]) : w.terminate();
  w.on('message', r => { fs.appendFileSync(out, JSON.stringify(r) + '\n'); feed(); }); feed(); }
