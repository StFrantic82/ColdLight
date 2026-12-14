// Poids de la Logistique selon des variantes de règles (3 joueurs, bots standard, mêmes graines). Usage : node tests/logi-rules.js <graines> sortie.jsonl '{"trainCap":4}' ...
const { Worker, isMainThread, parentPort } = require('worker_threads');
const LV = 'expert-court';
if (!isMainThread) {
  const CL = require('../engine.js'), B = require('../bots.js'), R0 = Object.assign({}, CL.RULES);
  parentPort.on('message', j => {
    for (const k in CL.RULES) CL.RULES[k] = R0[k]; Object.assign(CL.RULES, JSON.parse(j.rules));
    const g = new CL.Game({ seed: j.seed, players: [0, 1, 2].map(i => ({ name: 'B' + i, bot: LV })) });
    while (g.ask) g.choose(B.pick(g, LV));
    parentPort.postMessage({ seed: j.seed, vp: j.rules, pl: g.S.players.map((p, i) => ({ score: g.S.scores[i].total, acts: p.acts, spies: p.spies.length, rows: p.cell.filter(r => r.every(x => x != null)).length })) });
  });
  return;
}
const fs = require('fs'), os = require('os');
const [n, out, ...vars] = process.argv.slice(2);
const jobs = []; for (let k = 0; k < +n; k++) for (const v of vars) jobs.push({ seed: 650000 + k, rules: v });
let next = 0;
for (let i = 0; i < os.cpus().length; i++) { const w = new Worker(__filename); const feed = () => next < jobs.length ? w.postMessage(jobs[next++]) : w.terminate();
  w.on('message', r => { fs.appendFileSync(out, JSON.stringify(r) + '\n'); feed(); }); feed(); }
