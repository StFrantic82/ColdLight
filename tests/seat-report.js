const fs = require('fs');
for (const f of process.argv.slice(2)) {
  if (!fs.existsSync(f)) continue;
  const R = fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse); const n = R[0].n; const S = Array.from({ length: n }, () => ({ w: 0, m: 0, m2: 0, c: 0 }));
  R.forEach(r => r.rows.forEach(x => { const s = S[x.seat]; s.w += x.win; s.m += x.margin; s.m2 += x.margin * x.margin; s.c++; }));
  console.log(f, R.length + ' parties');
  S.forEach((s, i) => { const mu = s.m / s.c, sd = Math.sqrt(s.m2 / s.c - mu * mu) / Math.sqrt(s.c); console.log('  place ' + (i + 1) + ' : victoires ' + (100 * s.w / s.c).toFixed(0) + ' %  écart ' + (mu >= 0 ? '+' : '') + mu.toFixed(1) + ' ±' + (2 * sd).toFixed(1)); });
}
