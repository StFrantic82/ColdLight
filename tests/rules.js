// node tests/rules.js : vérifications ciblées des règles
const CL = require('../engine.js');
let ok = 0, ko = 0;
const t = (name, f) => { try { f(); ok++; console.log('  ✓ ' + name); } catch (e) { ko++; console.log('  ✗ ' + name + ' — ' + e.message); } };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || '') + ' attendu ' + JSON.stringify(b) + ', obtenu ' + JSON.stringify(a)); };
function fresh(n = 2, seed = 1, extra = {}) {
  const g = new CL.Game(Object.assign({ seed, players: Array.from({ length: n }, (_, i) => ({ name: 'J' + i })) }, extra));
  while (g.ask && g.ask.type !== 'turn') g.choose(g.ask.options[0].key); // combinaisons de départ et effets
  return g;
}
const keyOf = (g, pred) => { const o = g.ask.options.find(pred); if (!o) throw new Error('option absente dans ' + g.ask.type + ' : ' + g.ask.options.map(x => x.key).join(',')); return o.key; };
const cityOf = (g, action) => g.S.cities.findIndex(c => c.action === action);

t('Points d\'action : ligne OU colonne, la meilleure, + Centre de conférence', () => {
  const g = fresh(3); const S = g.S, pid = g.ask.pid, p = S.players[pid];
  const ci = cityOf(g, 'build'), row = CL.CITIES[ci].row, col = CL.CITIES[ci].col;
  const other = CL.CITIES.findIndex(c => c.col === col && c.row !== row), third = CL.CITIES.findIndex(c => c.col === col && c.row !== row && CL.CITIES.indexOf(c) !== other);
  S.cities[other].workers.push(pid); S.cities[third].workers.push(pid); // 2 ouvriers dans la colonne
  S.cities[ci].build.cc = 1 - pid; p.inf = 1;
  g.choose('w' + ci);
  while (g.ask.type !== 'spendInf') g.choose(g.ask.options[0].key);
  if (!/a 4 points|as 4 points/.test(g.ask.text)) throw new Error(g.ask.text);
});
t('Financement : bonus de l\'onglet × (1 + validés du même type)', () => {
  const g = fresh(2); const S = g.S, pid = g.ask.pid, p = S.players[pid];
  const red = Object.values(CL.FUND).filter(f => f.type === 'red' && typeof f.id === 'number').map(f => f.id);
  p.fundings.push({ id: red[0], v: true }, { id: red[1], v: true });
  S.fundRow[4] = red[2]; const k0 = p.k;
  const ci = cityOf(g, 'funding'); p.inf = 0;
  g.choose('w' + ci);
  while (g.ask.type !== 'pickFunding') g.choose(g.ask.options[0].key);
  g.choose('f' + red[2]);
  eq(p.k - k0, 3, 'savoir gagné');
});
t('Notoriété : 2 savoir pour franchir un palier', () => {
  const g = fresh(2); const S = g.S, pid = g.ask.pid, p = S.players[pid];
  p.notIdx = 1; p.k = 2; p.c = 1; p.inf = 0;
  g.choose('wb');
  g.choose('not'); // 1er bonus
  eq(g.ask.type, 'notGate'); g.choose('yes');
  eq(p.notIdx, 2); eq(p.k, 0);
});
t('Train : ressources du tronçon et amélioration au 1er tour', () => {
  const g = fresh(2); const S = g.S, pid = g.ask.pid, p = S.players[pid];
  p.train.pos = 10; p.inf = 2; const ci = cityOf(g, 'logistics');
  g.choose('w' + ci);
  while (g.ask.type !== 'spendInf') g.choose(g.ask.options[0].key);
  g.choose('i2'); const k0 = p.k, b0 = p.b;
  eq(g.ask.type, 'train');
  g.choose('s2'); // 10 → 11 (tronçon Sud-Est : 1 savoir + 1 blueprint) → 0 (fin du 1er tour)
  eq(p.k - k0, 1, 'savoir'); eq(p.b - b0, 1, 'blueprint');
  eq(g.ask.type, 'trainUpgrade');
});
t('Espions : Intelligence Unit réduit le niveau, son propriétaire gagne 1 PV', () => {
  const g = fresh(2); const S = g.S, pid = g.ask.pid, p = S.players[pid], q = S.players[1 - pid];
  const ci = cityOf(g, 'espionage'); const n = CL.CITIES[ci].spySlots[0];
  const sp = Object.values(CL.SPY).find(s => s.level === 2 && s.decade === 1950).id;
  S.cities[ci].spies[n] = sp; S.cities[ci].build.iu = q.id; const v0 = q.vp; p.inf = 0;
  g.choose('w' + ci);
  while (g.ask.type !== 'pickSpy') g.choose(g.ask.options[0].key);
  const o = g.ask.options.find(x => x.key === 's' + n);
  eq(o.cost, 1, 'coût réduit');
  g.choose(o.key); while (g.ask.type === 'cell') g.choose(g.ask.options[0].key);
  eq(q.vp - v0, 1, 'PV adverse');
});
t('Fin de partie : ressources (blueprint = 1, crédit = 2 savoir), 1 PV par 4', () => {
  const { play } = require('./sim.js');
  const { g } = play(2, 7);
  const p = g.S.players[0];
  eq(g.S.scores[0].ressources, Math.floor((p.k + p.b + 2 * p.c) / 4));
});
t('Espions en jeu : 7/9/12 par décennie', () => {
  for (const n of [2, 3, 4]) { const g = fresh(n, 3); const c = g.S.cities.reduce((a, c) => a + Object.values(c.spies).filter(x => x != null && x !== 'X').length, 0); eq(c, { 2: 7, 3: 9, 4: 12 }[n], n + ' joueurs'); }
});
t('Financement : pas de 2e carte d\'un type dont une carte n\'est pas validée', () => {
  const g = fresh(2); const S = g.S, pid = g.ask.pid, p = S.players[pid];
  const red = Object.values(CL.FUND).filter(f => f.type === 'red' && typeof f.id === 'number').map(f => f.id);
  p.fundings = [{ id: red[0], v: false }];
  S.fundRow = [red[1], red[2], red[3], red[4], red[5]];
  const ci = cityOf(g, 'funding'); p.inf = 3; S.cities.forEach(c => c.workers = []);
  g.choose('w' + ci);
  while (g.ask.type !== 'pickFunding' && g.ask) g.choose(g.ask.options[g.ask.options.length - 1].key);
  if (g.ask.options.some(o => /^f/.test(o.key))) throw new Error('carte rouge proposée');
  if (g.ask.options.some(o => o.key === 'tred')) throw new Error('recherche rouge proposée');
});
console.log(ok + ' OK, ' + ko + ' échec(s)'); process.exit(ko ? 1 : 0);
