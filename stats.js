/* Cold Light — écran Statistiques : vos parties (historique local) et laboratoire (simulations de bots). */
(function (root) {
  const $ = s => document.querySelector(s);
  const t = s => root.CL.t(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const HIST = 'coldlight-history';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const PC = { blue: '#2f6fd6', green: '#2f9a3e', red: '#d23b3b', yellow: '#e0b21c' };
  const COMP = ['pendant', 'professeurs', 'distinctions', 'impact', 'ressources', 'financements'];
  const ACTS = ['logistics', 'patent', 'espionage', 'funding', 'build', 'research', 'board'];
  const COMPN = { pendant: 'PV en cours de partie', professeurs: 'Professeurs', distinctions: 'Distinctions', impact: 'Tuiles Impact', ressources: 'Ressources', financements: 'Financements non validés' };
  let tab = 'mine', running = null, results = [], prm = { n: '2', l: 'moyen', c: '30' }, view = { n: 'all', l: 'all' };
  // Résultats du laboratoire gardés d'une session à l'autre (format compact, 3000 parties max)
  const LABK = 'coldlight-lab', LABMAX = 3000;
  function packOne(r, level) {
    const keys = []; const ki = k => { let i = keys.indexOf(k); if (i < 0) { keys.push(k); i = keys.length - 1; } return i; };
    return { n: r.n, l: level, o: r.seat, w: r.winners, s: r.scores.map(x => COMP.map(c => x[c]).concat(x.total)), d: r.disco, k: keys, x: r.src.map(o => Object.entries(o).map(([k, v]) => [ki(k), v])), a: r.acts ? r.acts.map(o => ACTS.map(k => o[k] || 0)) : null, f: r.first ? r.first.map(l => l.map(k => ACTS.indexOf(k))) : null };
  }
  function unpack(c) {
    return { n: c.n, level: c.l, seat: c.o, winners: c.w, scores: c.s.map(a => { const o = { total: a[6] }; COMP.forEach((k, i) => o[k] = a[i]); return o; }), disco: c.d, src: c.x.map(arr => Object.fromEntries(arr.map(([i, v]) => [c.k[i], v]))), acts: c.a ? c.a.map(a => Object.fromEntries(ACTS.map((k, i) => [k, a[i]]))) : null, first: c.f ? c.f.map(l => l.map(i => ACTS[i])) : null };
  }
  function loadLab() { try { return (JSON.parse(localStorage.getItem(LABK)) || []).map(unpack); } catch (e) { return []; } }
  let saved = null;
  function savedAll() { if (!saved) saved = loadLab(); return saved; }
  function persist(newOnes, level) {
    let packed; try { packed = JSON.parse(localStorage.getItem(LABK)) || []; } catch (e) { packed = []; }
    packed = packed.concat(newOnes.map(r => packOne(r, level))).slice(-LABMAX);
    try { localStorage.setItem(LABK, JSON.stringify(packed)); } catch (e) { packed = packed.slice(-Math.floor(packed.length / 2)); try { localStorage.setItem(LABK, JSON.stringify(packed)); } catch (e2) { } }
    saved = packed.map(unpack);
  }

  // ---------- Historique ----------
  function record(S, cfg) {
    const h = store.get(HIST) || [];
    h.unshift({ at: Date.now(), n: S.n, players: S.players.map((p, i) => ({ name: p.name, color: p.color, bot: p.bot || null, s: S.scores[i] })), winners: S.winners });
    store.set(HIST, h.slice(0, 200));
  }
  function mine() {
    const h = store.get(HIST) || [];
    if (!h.length) return '<p class="st-empty">' + esc(t('Aucune partie terminée sur cet appareil pour l\'instant.')) + '</p>';
    const humans = h.flatMap(g => g.players.filter(p => !p.bot).map(p => ({ g, p, win: g.winners.some(w => g.players[w] === p || g.players[w].name === p.name && !g.players[w].bot) })));
    const best = Math.max(...h.flatMap(g => g.players.filter(p => !p.bot).map(p => p.s.total)), 0);
    const avg = humans.length ? humans.reduce((a, x) => a + x.p.s.total, 0) / humans.length : 0;
    const wins = humans.filter(x => x.win).length;
    const kpi = '<div class="kpis">' + [[h.length, t('Parties')], [humans.length ? Math.round(wins / humans.length * 100) + ' %' : '—', t('Victoires')], [avg ? avg.toFixed(0) : '—', t('Score moyen')], [best || '—', t('Meilleur score')]]
      .map(([v, l]) => '<div class="kpi"><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join('') + '</div>';
    const rows = h.slice(0, 40).map(g => {
      const d = new Date(g.at), ds = d.toLocaleDateString(root.CL_I18N.lang) + ' ' + d.toLocaleTimeString(root.CL_I18N.lang, { hour: '2-digit', minute: '2-digit' });
      const ps = g.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.s.total - a.p.s.total).map(({ p, i }) => '<span class="sp2' + (g.winners.includes(i) ? ' win' : '') + '"><i style="background:' + PC[p.color] + '"></i>' + esc(p.name) + ' <b>' + p.s.total + '</b></span>').join('');
      return '<tr><td data-sort="' + g.at + '">' + esc(ds) + '</td><td>' + g.n + '</td><td>' + ps + '</td></tr>';
    }).join('');
    return kpi + '<div class="scroll"><table class="st-t" data-id="hist"><thead><tr><th>' + esc(t('Date')) + '</th><th>' + esc(t('Joueurs')) + '</th><th>' + esc(t('Résultats')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  // ---------- Laboratoire ----------
  function lab() {
    const lv = root.CLBots.LEVELS;
    const form = '<div class="labf">' +
      '<span class="lablab">' + esc(t('Joueurs')) + '</span><div class="seg sm" id="lab-n">' + ['2', '3', '4', 'mix'].map(v => '<button type="button" data-v="' + v + '" class="' + (prm.n === v ? 'on' : '') + '">' + (v === 'mix' ? '2-4' : v) + '</button>').join('') + '</div>' +
      '<span class="lablab">' + esc(t('Niveau des bots')) + '</span><div class="seg sm" id="lab-l">' + Object.entries(lv).map(([k, v]) => '<button type="button" data-v="' + k + '" class="' + (k === prm.l ? 'on' : '') + '">' + esc(t(v)) + '</button>').join('') + '</div>' +
      '<span class="lablab">' + esc(t('Parties')) + '</span><div class="seg sm" id="lab-c">' + ['10', '30', '100', '300', '1000'].map(v => '<button type="button" data-v="' + v + '" class="' + (prm.c === v ? 'on' : '') + '">' + v + '</button>').join('') + '</div>' +
      '<button class="primary" id="lab-go">' + esc(running ? t('Arrêter') : t('Lancer la simulation')) + '</button><span id="lab-p" class="muted"></span></div>';
    const all = savedAll();
    const filt = '<div class="labf labv"><span class="lablab">' + esc(t('Afficher')) + '</span><div class="seg sm" id="lv-n">' + ['all', '2', '3', '4'].map(v => '<button type="button" data-v="' + v + '" class="' + (view.n === v ? 'on' : '') + '">' + (v === 'all' ? esc(t('Tous')) : v + ' j.') + '</button>').join('') + '</div>' +
      '<div class="seg sm" id="lv-l">' + ['all'].concat(Object.keys(lv)).map(v => '<button type="button" data-v="' + v + '" class="' + (view.l === v ? 'on' : '') + '">' + esc(v === 'all' ? t('Tous') : t(lv[v])) + '</button>').join('') + '</div>' +
      '<span class="muted">' + all.length + ' / ' + LABMAX + ' ' + esc(t('parties enregistrées')) + '</span>' + (all.length ? '<button id="lab-clear" class="minor2">' + esc(t('Effacer')) + '</button>' : '') + '</div>';
    return form + filt + '<div id="lab-r">' + labResults() + '</div>';
  }
  function bar(v, max, label, val, color) {
    return '<div class="br"><span class="bl2">' + esc(label) + '</span><span class="bt"><i style="width:' + Math.max(0, v / max * 100).toFixed(1) + '%;' + (color ? 'background:' + color : '') + '"></i></span><b>' + esc(val) + '</b></div>';
  }
  function filtered() { return savedAll().concat(running ? results : []).filter(r => (view.n === 'all' || r.n === +view.n) && (view.l === 'all' || r.level === view.l)); }
  function byCount(list) {
    const rows = [2, 3, 4].map(n => { const L = list.filter(r => r.n === n); if (!L.length) return ''; const A = root.CLLab.aggregate(L);
      return '<tr><td data-sort="' + n + '">' + n + ' ' + esc(t('joueurs')) + '</td><td>' + L.length + '</td><td>' + (A.total / A.players).toFixed(1) + '</td><td>' + A.best + '</td>' + COMP.map(c => '<td>' + ((A.comp[c] || 0) / A.players).toFixed(1) + '</td>').join('') + '</tr>'; }).join('');
    if (!rows) return '';
    return '<h4>' + esc(t('Comparaison par nombre de joueurs')) + '</h4><div class="scroll"><table class="st-t" data-id="count"><thead><tr><th>' + esc(t('Joueurs')) + '</th><th>' + esc(t('Parties')) + '</th><th>' + esc(t('Score moyen')) + '</th><th>' + esc(t('Meilleur score')) + '</th>' + COMP.map(c => '<th>' + esc(t(COMPN[c])) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  const actName = k => k === 'board' ? t('Plateau perso') : root.CL.ACTION_NAMES[k];
  const actIcon = k => k === 'board' ? '<span class="aico b" title="' + esc(actName(k)) + '">P</span>' : '<img class="aico" src="img/action/' + k + '.webp" title="' + esc(actName(k)) + '" alt="' + esc(actName(k)) + '">';
  function actionsBlock(list) {
    const L = list.filter(r => r.acts);
    if (!L.length) return '';
    const grp = { w: [], m: [], l: [] };
    L.forEach(r => { const min = Math.min(...r.scores.map(s => s.total));
      r.acts.forEach((a, pid) => { grp.m.push(a); if (r.winners.includes(pid)) grp.w.push(a); else if (r.scores[pid].total === min) grp.l.push(a); }); });
    const avg = (arr, k) => arr.length ? arr.reduce((x, a) => x + (a[k] || 0), 0) / arr.length : 0;
    const rows = ACTS.map(k => { const w = avg(grp.w, k), m = avg(grp.m, k), l = avg(grp.l, k);
      return '<tr><td>' + actIcon(k) + ' ' + esc(actName(k)) + '</td><td class="' + (w > l + .3 ? 'up' : w < l - .3 ? 'down' : '') + '">' + w.toFixed(1) + '</td><td>' + m.toFixed(1) + '</td><td>' + l.toFixed(1) + '</td></tr>'; }).join('');
    const tot = g => g.length ? (g.reduce((x, a) => x + ACTS.reduce((y, k) => y + (a[k] || 0), 0), 0) / g.length).toFixed(1) : '—';
    const actsH = '<h4>' + esc(t('Actions effectuées par partie (moyenne par joueur)')) + '</h4><div class="scroll"><table class="st-t acts" data-id="acts"><thead><tr><th>' + esc(t('Action')) + '</th><th>' + esc(t('Gagnants')) + '</th><th>' + esc(t('Moyenne')) + '</th><th>' + esc(t('Perdants')) + '</th></tr></thead><tbody>' + rows +
      '<tr class="tot"><td>' + esc(t('Total')) + '</td><td>' + tot(grp.w) + '</td><td>' + tot(grp.m) + '</td><td>' + tot(grp.l) + '</td></tr></tbody></table></div><p class="muted small">' + esc(t('Perdant = dernier de la partie.')) + '</p>';
    // 3 premières actions (combinaison, ordre ignoré)
    const combos = {};
    L.filter(r => r.first).forEach(r => r.first.forEach((f, pid) => { if (f.length < 3) return; const key = f.slice().sort((a, b) => ACTS.indexOf(a) - ACTS.indexOf(b)).join('|');
      const c = combos[key] = combos[key] || { key, n: 0, w: 0, exp: 0, score: 0 }; c.n++; c.score += r.scores[pid].total; c.exp += 1 / r.n; if (r.winners.includes(pid)) c.w += 1 / r.winners.length; }));
    const minN = Math.max(3, Math.round(L.length / 100));
    const cs = Object.values(combos).filter(c => c.n >= minN).sort((a, b) => b.w / b.n - a.w / a.n);
    const firstH = '<h4>' + esc(t('Victoires selon les 3 premières actions')) + '</h4>' + (cs.length ? '<div class="scroll"><table class="st-t acts" data-id="first3"><thead><tr><th>' + esc(t('3 premières actions')) + '</th><th>' + esc(t('Joueurs')) + '</th><th>' + esc(t('Victoires')) + '</th><th>' + esc(t('Attendu')) + '</th><th>' + esc(t('Score moyen')) + '</th></tr></thead><tbody>' +
      cs.map(c => { const wr = c.w / c.n, ex = c.exp / c.n; return '<tr><td class="combo3" data-sort="' + esc(c.key.split('|').map(actName).join(' + ')) + '">' + c.key.split('|').map(actIcon).join('') + '</td><td>' + c.n + '</td><td data-sort="' + wr + '" class="' + (wr > ex + .05 ? 'up' : wr < ex - .05 ? 'down' : '') + '">' + Math.round(wr * 100) + ' %</td><td>' + Math.round(ex * 100) + ' %</td><td>' + (c.score / c.n).toFixed(1) + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="muted small">' + esc(t('Ordre ignoré. « Attendu » = chance de victoire moyenne pour ce nombre de joueurs. Seules les combinaisons jouées au moins {n} fois sont listées.').replace('{n}', minN)) + '</p>' : '<p class="muted">' + esc(t('Pas encore assez de parties.')) + '</p>');
    return '<div class="labg"><div>' + actsH + '</div><div>' + firstH + '</div></div>';
  }
  function labResults() {
    const results = filtered();
    if (!results.length) return '<p class="st-empty">' + esc(t('Lancez une simulation pour voir les résultats : victoires par place, composition des scores, valeur des Brevets.')) + '</p>';
    const A = root.CLLab.aggregate(results), np = A.players;
    const kpi = '<div class="kpis">' + [[A.games, t('Parties')], [(A.total / np).toFixed(1), t('Score moyen')], [A.best, t('Meilleur score')]].map(([v, l]) => '<div class="kpi"><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join('') + '</div>';
    const pos = Object.values(A.byPos).sort((a, b) => a.n - b.n || a.pos - b.pos);
    const posH = '<h4>' + esc(t('Victoires par place')) + '</h4>' + pos.map(p => bar(p.wins / p.games, 1, p.n + ' ' + t('joueurs') + ' · ' + t('place') + ' ' + p.pos, Math.round(p.wins / p.games * 100) + ' % · ' + (p.score / p.games).toFixed(0) + ' ' + t('PV'))).join('');
    const compMax = Math.max(...COMP.map(c => Math.abs(A.comp[c] || 0) / np));
    const compH = '<h4>' + esc(t('Composition du score moyen')) + '</h4>' + COMP.map(c => bar(Math.abs((A.comp[c] || 0) / np), compMax, t(COMPN[c]), ((A.comp[c] || 0) / np).toFixed(1), c === 'financements' ? '#d2402a' : '')).join('');
    const srcs = Object.entries(A.src).map(([k, v]) => [k, v / np]).filter(x => Math.abs(x[1]) >= .2).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const sMax = Math.max(...srcs.map(x => Math.abs(x[1])), 1);
    const srcH = '<h4>' + esc(t('PV gagnés en cours de partie (par joueur)')) + '</h4>' + srcs.map(([k, v]) => bar(Math.abs(v), sMax, t(k.replace(/^Impact$/, 'Impact ').trim()) || k, v.toFixed(1), v < 0 ? '#d2402a' : '')).join('');
    const ds = Object.values(A.disco).filter(d => d.owned >= 2).map(d => ({ ...d, avg: d.score / d.owned, wr: d.wins / d.owned })).sort((a, b) => b.avg - a.avg);
    const dH = '<h4>' + esc(t('Brevets : score moyen de leurs propriétaires')) + '</h4><div class="scroll"><table class="st-t" data-id="disco"><thead><tr><th>' + esc(t('Brevet')) + '</th><th>' + esc(t('Pris')) + '</th><th>' + esc(t('Score moyen')) + '</th><th>' + esc(t('Victoires')) + '</th></tr></thead><tbody>' +
      ds.map(d => '<tr><td data-sort="' + esc(root.CL.DISCO[d.id].name) + '"><img src="img/disco/' + d.id + '.webp" data-zoom="img/disco/' + d.id + '.webp" alt=""> ' + esc(root.CL.DISCO[d.id].name) + '</td><td>' + d.owned + '</td><td>' + d.avg.toFixed(1) + '</td><td>' + Math.round(d.wr * 100) + ' %</td></tr>').join('') + '</tbody></table></div>';
    return kpi + byCount(results) + actionsBlock(results) + '<div class="labg"><div>' + posH + compH + '</div><div>' + srcH + '</div></div>' + dH;
  }
  function startLab() {
    if (running) { running.stop(); return; }
    const n = prm.n === 'mix' ? 'mix' : +prm.n, level = prm.l, count = +prm.c, seed = Math.floor(Math.random() * 1e9);
    results = []; let done = 0, stopped = false;
    const progress = () => { $('#lab-p').textContent = done + ' / ' + count; $('#lab-r').innerHTML = labResults(); enhanceTables(); };
    const finish = () => { if (results.length) persist(results, level); results = []; running = null; render(); };
    let w = null;
    try { w = new Worker('lab-worker.js'); } catch (e) { w = null; }
    if (w) {
      w.onmessage = e => { if (e.data.type === 'game') { e.data.r.level = level; results.push(e.data.r); done++; if (done % 2 === 0 || done === count) progress(); } else { w.terminate(); finish(); } };
      w.onerror = () => { w.terminate(); w = null; local(); };
      w.postMessage({ n, level, count, seed });
      running = { stop: () => { if (w) w.terminate(); finish(); } };
    } else local();
    function local() {
      running = { stop: () => { stopped = true; finish(); } };
      const step = () => { if (stopped || done >= count) return finish(); const nn = n === 'mix' ? 2 + (done % 3) : n; { const r = root.CLLab.playOne(nn, level, seed + done); r.level = level; results.push(r); } done++; progress(); setTimeout(step, 0); };
      setTimeout(step, 0);
    }
    render();
  }
  // Tri des tableaux : clic sur un en-tête (mémorisé par tableau)
  const sortState = {};
  function cellVal(td) { const d = td.dataset.sort; if (d != null) return isNaN(+d) ? d.toLowerCase() : +d; const tx = td.textContent.trim(); const m = tx.match(/^[-+]?\d+(?:[.,]\d+)?/); return m && tx.length - m[0].length <= 2 ? parseFloat(m[0].replace(',', '.')) : tx.toLowerCase(); }
  function sortTable(tb, col, dir) {
    const body = tb.tBodies[0]; if (!body) return;
    const rows = [...body.rows], fixed = rows.filter(r => r.classList.contains('tot')), rest = rows.filter(r => !r.classList.contains('tot'));
    rest.sort((a, b) => { const x = cellVal(a.cells[col]), y = cellVal(b.cells[col]); const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); return dir * c; });
    rest.concat(fixed).forEach(r => body.appendChild(r));
    [...tb.tHead.rows[0].cells].forEach((th, i) => { th.classList.toggle('asc', i === col && dir > 0); th.classList.toggle('desc', i === col && dir < 0); th.setAttribute('aria-sort', i === col ? (dir > 0 ? 'ascending' : 'descending') : 'none'); });
  }
  function enhanceTables() {
    document.querySelectorAll('#stats table.st-t').forEach((tb, ti) => {
      const id = tb.dataset.id || ('t' + ti); if (!tb.tHead) return;
      [...tb.tHead.rows[0].cells].forEach((th, i) => {
        if (!th.textContent.trim()) return;
        th.classList.add('sortable'); th.tabIndex = 0; th.title = t('Trier');
        const go = () => { const st = sortState[id]; const dir = st && st.col === i ? -st.dir : (i === 0 ? 1 : -1); sortState[id] = { col: i, dir }; sortTable(tb, i, dir); };
        th.onclick = go; th.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      });
      const st = sortState[id]; if (st) sortTable(tb, st.col, st.dir);
    });
  }
  function render() {
    const el = $('#stats');
    el.innerHTML = '<div class="st-head"><h2>' + esc(t('Statistiques')) + '</h2><div class="seg" id="st-tabs"><button data-v="mine" class="' + (tab === 'mine' ? 'on' : '') + '">' + esc(t('Vos parties')) + '</button><button data-v="lab" class="' + (tab === 'lab' ? 'on' : '') + '">' + esc(t('Laboratoire')) + '</button></div></div>' +
      '<div class="st-body">' + (tab === 'mine' ? mine() : lab()) + '</div>';
    el.querySelectorAll('#st-tabs button').forEach(b => b.onclick = () => { tab = b.dataset.v; render(); });
    enhanceTables();
    if (tab === 'lab') {
      $('#lab-go').onclick = startLab;
      ['n', 'l'].forEach(k => document.querySelectorAll('#lv-' + k + ' button').forEach(b => b.onclick = () => { view[k] = b.dataset.v; render(); }));
      if ($('#lab-clear')) $('#lab-clear').onclick = () => { try { localStorage.removeItem(LABK); } catch (e) { } saved = []; render(); };
      ['n', 'l', 'c'].forEach(k => document.querySelectorAll('#lab-' + k + ' button').forEach(b => b.onclick = () => { if (running) return; prm[k] = b.dataset.v; render(); }));
      if (running) $('#lab-p').textContent = results.length + ' …';
    }
  }
  root.CLStats = { render, record };
})(typeof self !== 'undefined' ? self : this);
