// Entraînement par générations dans Node (même code que le labo). Usage : node tests/evolve.js [gens] [mode] [pop] [games]
const { Worker, isMainThread, parentPort } = require('worker_threads');
const path = require('path'), os = require('os');
if (!isMainThread) { const T = require('../train.js'); parentPort.on('message', m => parentPort.postMessage({ id: m.id, r: T.playJob(m.job) })); return; }
const T = require('../train.js'), B = require('../bots.js');
const N = Math.max(1, os.cpus().length), pool = Array.from({ length: N }, () => new Worker(__filename));
function exec(jobs) {
  return new Promise(res => { const out = new Array(jobs.length); let next = 0, done = 0;
    const feed = w => { if (next >= jobs.length) return; const id = next++; w.once('message', m => { out[m.id] = m.r; done++; if (done === jobs.length) res(out); else feed(w); }); w.postMessage({ id, job: jobs[id] }); };
    if (!jobs.length) res(out); pool.forEach(feed); });
}
(async () => {
  const [gens = 3, mode = '3', pop = 6, games = 8] = process.argv.slice(2), t0 = Date.now();
  const start = B.BASE;
  const { champ, hist } = await T.evolve({ start, gens: +gens, pop: +pop, games: +games, regames: +(process.env.RG || 80), mode, seed: +(process.env.SEED || 7), exec,
    onGen: h => console.log('gen', h.gen, 'best', h.best, 'check', h.check, '±' + h.se, h.ok ? 'ADOPTÉ' : '', JSON.stringify(h.changes), ((Date.now() - t0) / 1000).toFixed(0) + 's') });
  const v = await T.validate({ cand: champ, ref: start, games: +(process.env.VG || 60), mode, exec });
  console.log('contrôle', JSON.stringify(v), JSON.stringify(T.diff(start, champ)));
  require('fs').writeFileSync('/tmp/evolve-champ.json', JSON.stringify(champ));
  pool.forEach(w => w.terminate());
})();
