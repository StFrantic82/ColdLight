// Avantage selon la place de départ. Usage : node tests/seat.js <graines> <joueurs> <sortie.jsonl> [RULES json]
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const LV = 'expert-court';
if (!isMainThread) {
  const CL = require('../engine.js'), B = require('../bots.js');
  if (workerData) Object.assign(CL.RULES, workerData);
  parentPort.on('message', j => {
    const g = new CL.Game({ seed: j.seed, players: Array.from({ length: j.n }, (_, i) => ({ name: 'B' + i, bot: LV })) });
    const order0 = g.S.order.slice(); let choice = null;
    while (g.ask) g.choose(B.pick(g, LV));
    const s = g.S.scores.map(x => x.total), avg = s.reduce((a, b) => a + b, 0) / s.length;
    parentPort.postMessage({ seed: j.seed, n: j.n, rows: order0.map((pid, seat) => ({ seat, score: s[pid], margin: s[pid] - avg, win: g.S.winners.includes(pid) ? 1 / g.S.winners.length : 0, start: g.S.players[pid].start && g.S.players[pid].start.start })) });
  });
  return;
}
const fs = require('fs'), os = require('os');
const [nS, nP, out, rules] = process.argv.slice(2);
const jobs = Array.from({ length: +nS }, (_, k) => ({ seed: 600000 + k, n: +nP }));
const W = Math.max(1, os.cpus().length); let i = 0, done = 0;
for (let w = 0; w < W; w++) {
  const wk = new Worker(__filename, { workerData: rules ? JSON.parse(rules) : null });
  const next = () => { if (i < jobs.length) wk.postMessage(jobs[i++]); else wk.terminate(); };
  wk.on('message', r => { fs.appendFileSync(out, JSON.stringify(r) + '\n'); done++; next(); });
  next();
}
