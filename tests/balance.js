// Tests d'équilibrage contrôlés (parties appariées). Usage : node tests/balance.js <phase train|disco> <nb graines> <sortie.jsonl> [joueurs]
// train : même partie (même graine) jouée 5 fois, le joueur testé reçoit à chaque fois une autre tuile Train de départ.
// disco : même partie jouée sans cadeau puis 36 fois, le joueur testé reçoit chaque fois un Brevet différent, gratuit, au départ.
const { Worker, isMainThread, parentPort } = require('worker_threads');
const LV = 'expert-court';
if (!isMainThread) {
  const CL = require('../engine.js'), B = require('../bots.js');
  // Variante de tuiles Train de départ (TV=prop : proposition mise de côté le 9 déc.)
  const P1 = { a: { impact: 2, extraMove: 0, immediate: { c: 3 } }, b: { impact: 3, extraMove: 0, immediate: { k: 2 } }, e: { impact: 1, extraMove: 1, immediate: { train: 2 } } };
  const TV = { prop: P1, prop2: Object.assign({}, P1, { e: { impact: 1, extraMove: 1, immediate: { train: 1 } } }) }[process.env.TV];
  if (process.env.RULES) Object.assign(CL.RULES, JSON.parse(process.env.RULES)); // ex. RULES='{"telemetry":1}'
  const L1V = { p1: { c: { immediate: { k: 2 } }, d: { immediate: { c: 1 } } } }[process.env.L1V]; // variantes des tuiles niveau 1
  if (L1V) for (const k in L1V) Object.assign(CL.TRAIN_L1[k], L1V[k]);
  const SVS = { p1: { 7: { extra: 'train:1' }, 4: { gain: { knowledge: 3, credit: 1, influence: 3 } }, 13: { gain: { knowledge: 3, blueprint: 2, credit: 1, influence: 3, vp: -3 } }, 5: { gain: { knowledge: 4, blueprint: 2, credit: 1 } }, 6: { gain: { knowledge: 2, blueprint: 1, credit: 1, influence: 5 } }, 9: { gain: { knowledge: 1, blueprint: 1, credit: 2, influence: 2 } }, 10: { gain: { knowledge: 1, credit: 1, influence: 2 } } } };
  SVS.p2 = Object.assign({}, SVS.p1, { 8: { gain: { knowledge: 1, blueprint: 4, credit: 1, influence: 4 } }, 11: { gain: { knowledge: 2, credit: 1, influence: 2 } }, 10: { gain: { knowledge: 1, influence: 2 } } });
  SVS.p3 = { 2: { gain: { knowledge: 3, blueprint: 1, credit: 1, influence: 2 } }, 7: { gain: { knowledge: 1, blueprint: 1, credit: 1, influence: 3 }, extra: 'train:2' }, 8: { gain: { knowledge: 1, blueprint: 3, credit: 2, influence: 3 } }, 9: { gain: { knowledge: 1, blueprint: 1, credit: 2, influence: 1 } }, 10: { gain: { credit: 1, influence: 3 } }, 11: { gain: { knowledge: 2, credit: 1, influence: 3 } }, 13: { gain: { knowledge: 2, blueprint: 2, credit: 1, influence: 3, vp: -3 } } };
  const SV = SVS[process.env.SV]; // variantes des cartes de départ
  if (SV) for (const k in SV) Object.assign(CL.START[k], SV[k]);
  if (TV) for (const k in TV) Object.assign(CL.TRAIN_START[k], TV[k], { immediate: TV[k].immediate });
  parentPort.on('message', j => {
    const g = new CL.Game({ seed: j.seed, players: Array.from({ length: j.n }, (_, i) => ({ name: 'B' + i, bot: LV })), test: j.test });
    while (g.ask) g.choose(B.pick(g, LV));
    const s = g.S.scores.map(x => x.total), o = s.filter((_, i) => i !== j.pid);
    parentPort.postMessage(Object.assign({}, j, { score: s[j.pid], margin: s[j.pid] - o.reduce((a, b) => a + b, 0) / o.length, win: g.S.winners.includes(j.pid) ? 1 / g.S.winners.length : 0, test: undefined, t: j.test }));
  });
  return;
}
const fs = require('fs'), os = require('os');
const [phase, nSeeds, out, nP = 3] = process.argv.slice(2);
const jobs = [];
for (let k = 0; k < +nSeeds; k++) {
  const seed = (phase === 'train' ? 710000 : 820000) + k, n = +nP, pid = k % n;
  if (phase === 'train') for (const tile of ['a', 'b', 'c', 'd', 'e']) jobs.push({ seed, n, pid, key: tile, test: { train: { pid, tile } } });
  else if (phase === 'start') for (let id = 1; id <= 13; id++) jobs.push({ seed: (+process.env.SEEDBASE || 950000) + k, n, pid, key: id, test: { start: { pid, id } } });
  else if (phase === 'l1') for (const tile of ['a', 'b', 'c', 'd', 'e']) jobs.push({ seed: 930000 + k, n, pid, key: tile, test: { l1: { pid, tile } } });
  else if (phase.startsWith('gift')) { const id = +phase.slice(4); jobs.push({ seed: 820000 + k, n, pid, key: id, test: { gift: { pid, id } } }); }
  else { jobs.push({ seed, n, pid, key: 0, test: null }); for (let id = 1; id <= 36; id++) jobs.push({ seed, n, pid, key: id, test: { gift: Object.assign({ pid, id }, process.env.GIFTAT ? { at: +process.env.GIFTAT } : {}) } }); }
}
const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.seed + ':' + r.key; }) : []);
const todo = jobs.filter(j => !done.has(j.seed + ':' + j.key));
console.log('à faire', todo.length, '/', jobs.length);
let next = 0; const t0 = Date.now();
const N = Math.max(1, os.cpus().length);
for (let i = 0; i < N; i++) { const w = new Worker(__filename); const feed = () => { if (next >= todo.length) return w.terminate(); w.postMessage(todo[next++]); };
  w.on('message', r => { fs.appendFileSync(out, JSON.stringify(r) + '\n'); feed(); }); w.on('error', e => { console.error(e); feed(); }); feed(); }
