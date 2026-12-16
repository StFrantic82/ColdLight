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
  const SPENT = ['k', 'b', 'c', 'inf'];
  const COMPN = { pendant: 'PV en cours de partie', professeurs: 'Professeurs', distinctions: 'Distinctions', impact: 'Tuiles Impact', ressources: 'Ressources', financements: 'Projets gouvernementaux non validés' };
  const META = ['tr', 'st', 'sf', 'l1', 'fu', 'fv', 'dist', 'prof', 'cc', 'stud', 'spies', 'rows', 'bld', 'laps', 'not', 'inf', 'dec', 'bt'];
  let sec = 'ov';
  let tab = 'mine', running = null, results = [], prm = { n: '2', l: 'expert', c: '30' }, view = { n: 'all', l: 'expert', src: 'ia' };
  // Résultats du laboratoire gardés d'une session à l'autre (format compact, 3000 parties max)
  const LABK = 'coldlight-lab', LABMAX = 3000;
  function packOne(r, level) {
    const keys = []; const ki = k => { let i = keys.indexOf(k); if (i < 0) { keys.push(k); i = keys.length - 1; } return i; };
    return { n: r.n, l: level, o: r.seat, q: r.s0 ? 1 : 0, w: r.winners, s: r.scores.map(x => COMP.map(c => x[c]).concat(x.total)), d: r.disco, k: keys, x: r.src.map(o => Object.entries(o).map(([k, v]) => [ki(k), v])), a: r.acts ? r.acts.map(o => ACTS.map(k => o[k] || 0)) : null, p: r.spent ? r.spent.map(o => SPENT.map(k => o[k] || 0)) : null, f: r.first ? r.first.map(l => l.map(k => ACTS.indexOf(k))) : null, m: r.meta ? r.meta.map(o => META.map(k => o[k])) : null, g: r.univ ? [r.fifth === 'income' ? 1 : 0, r.univ] : null, h: r.hb || null };
  }
  function unpack(c) {
    return { n: c.n, level: c.l, seat: c.o, s0: c.q || 0, winners: c.w, scores: c.s.map(a => { const o = { total: a[6] }; COMP.forEach((k, i) => o[k] = a[i]); return o; }), disco: c.d, src: c.x.map(arr => Object.fromEntries(arr.map(([i, v]) => [c.k[i], v]))), acts: c.a ? c.a.map(a => Object.fromEntries(ACTS.map((k, i) => [k, a[i]]))) : null, spent: c.p ? c.p.map(a => Object.fromEntries(SPENT.map((k, i) => [k, a[i]]))) : null, first: c.f ? c.f.map(l => l.map(i => ACTS[i])) : null, meta: c.m ? c.m.map(a => Object.fromEntries(META.map((k, i) => [k, a[i]]))) : null, fifth: c.g ? (c.g[0] ? 'income' : 'instant') : null, univ: c.g ? c.g[1] : null, hb: c.h || null };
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
    try { if (root.CLLab && root.CLLab.summarize) { const r = root.CLLab.summarize(S); r.hb = S.players.map(p => p.bot ? 0 : 1); persist([r], 'human'); } } catch (e) { }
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
      '<span class="lablab">' + esc(t('Parties')) + '</span><div class="seg sm" id="lab-c">' + ['10', '30', '100', '300'].map(v => '<button type="button" data-v="' + v + '" class="' + (prm.c === v ? 'on' : '') + '">' + v + '</button>').join('') + '</div>' +
      '<button class="primary" id="lab-go">' + esc(running ? t('Arrêter') : t('Lancer la simulation')) + '</button><span id="lab-p" class="muted"></span></div>';
    const all = savedAll();
    const filt = '<div class="labf labv"><span class="lablab">' + esc(t('Afficher')) + '</span><div class="seg sm" id="lv-n">' + ['all', '2', '3', '4'].map(v => '<button type="button" data-v="' + v + '" class="' + (view.n === v ? 'on' : '') + '">' + (v === 'all' ? esc(t('Tous')) : v + ' j.') + '</button>').join('') + '</div>' +
      '<div class="seg sm" id="lv-src">' + [['ia', 'Parties IA'], ['human', 'Parties humaines'], ['all', 'Toutes']].map(([v, l]) => '<button type="button" data-v="' + v + '" class="' + (view.src === v ? 'on' : '') + '">' + esc(t(l)) + '</button>').join('') + '</div>' +
      '<span class="muted">' + all.filter(r => r.level === 'expert').length + ' ' + esc(t('IA')) + ' · ' + all.filter(r => r.level === 'human').length + ' ' + esc(t('humaines')) + ' (' + LABMAX + ' max)</span>' + (all.length ? '<button id="lab-clear" class="minor2">' + esc(t('Effacer')) + '</button>' : '') + '</div>';
    return form + filt + '<div id="lab-r">' + labResults() + '</div>';
  }
  function bar(v, max, label, val, color) {
    return '<div class="br"><span class="bl2">' + esc(label) + '</span><span class="bt"><i style="width:' + Math.max(0, v / max * 100).toFixed(1) + '%;' + (color ? 'background:' + color : '') + '"></i></span><b>' + esc(val) + '</b></div>';
  }
  const srcOk = r => view.src === 'all' ? (r.level === 'expert' || r.level === 'human') : view.src === 'human' ? r.level === 'human' : r.level === 'expert';
  function filtered() { return savedAll().concat(running ? results : []).filter(srcOk).filter(r => (view.n === 'all' || r.n === +view.n) && (view.l === 'all' || r.level === view.l || r.level === 'human')); }
  function byCount(list) {
    const rows = [2, 3, 4].map(n => { const L = list.filter(r => r.n === n); if (!L.length) return ''; const A = root.CLLab.aggregate(L);
      return '<tr><td data-sort="' + n + '">' + n + ' ' + esc(t('joueurs')) + '</td><td>' + L.length + '</td><td>' + (A.total / A.players).toFixed(1) + '</td><td>' + A.best + '</td>' + COMP.map(c => '<td>' + ((A.comp[c] || 0) / A.players).toFixed(1) + '</td>').join('') + '</tr>'; }).join('');
    if (!rows) return '';
    return '<h4>' + esc(t('Comparaison par nombre de joueurs')) + '</h4><div class="scroll"><table class="st-t" data-id="count"><thead><tr><th>' + esc(t('Joueurs')) + '</th><th>' + esc(t('Parties')) + '</th><th>' + esc(t('Score moyen')) + '</th><th>' + esc(t('Meilleur score')) + '</th>' + COMP.map(c => '<th>' + esc(t(COMPN[c])) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  const actName = k => k === 'board' ? t('Plateau perso') : root.CL.ACTION_NAMES[k];
  const actIcon = k => '<span class="tip" data-tip="' + esc(actName(k)) + '" tabindex="0" aria-label="' + esc(actName(k)) + '">' + (k === 'board' ? '<span class="aico b">P</span>' : '<img class="aico" src="img/action/' + k + '_sq.webp" alt="">') + '</span>';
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
    // Ressources dépensées (parties enregistrées depuis le 14 déc.)
    const SL = L.filter(r => r.spent), sg = { w: [], m: [], l: [] };
    SL.forEach(r => { const min = Math.min(...r.scores.map(s => s.total));
      r.spent.forEach((a, pid) => { sg.m.push(a); if (r.winners.includes(pid)) sg.w.push(a); else if (r.scores[pid].total === min) sg.l.push(a); }); });
    const SN = { k: ['knowledge', 'Savoir'], b: ['blueprint', 'Blueprints'], c: [null, 'Crédits'], inf: ['influence', 'Influence'] };
    const sIcon = k => SN[k][0] ? '<img class="aico" style="width:22px;height:22px;object-fit:contain;background:none" src="img/ico/' + SN[k][0] + '.webp" alt="">' : '<span class="aico b" style="background:#e3a64a;color:#0c2428;border-radius:50%">¢</span>';
    const spentH = SL.length ? '<h4>' + esc(t('Ressources dépensées par partie (moyenne par joueur)')) + '</h4><div class="scroll"><table class="st-t acts" data-id="spent"><thead><tr><th>' + esc(t('Ressource')) + '</th><th>' + esc(t('Gagnants')) + '</th><th>' + esc(t('Moyenne')) + '</th><th>' + esc(t('Perdants')) + '</th></tr></thead><tbody>' +
      SPENT.map(k => { const w = avg(sg.w, k), m = avg(sg.m, k), l = avg(sg.l, k);
        return '<tr><td><span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap">' + sIcon(k) + esc(t(SN[k][1])) + '</span></td><td class="' + (w > l + .5 ? 'up' : w < l - .5 ? 'down' : '') + '">' + w.toFixed(1) + '</td><td>' + m.toFixed(1) + '</td><td>' + l.toFixed(1) + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="muted small">' + SL.length + ' ' + esc(t('parties (les plus anciennes n\'enregistraient pas les dépenses).')) + '</p>' : '';
    return '<div class="labg"><div>' + actsH + spentH + '</div><div>' + firstH + '</div></div>';
  }
  function labResults() {
    const results = filtered();
    if (!results.length) return '<p class="st-empty">' + esc(t('Lancez une simulation pour voir les résultats : victoires par place, composition des scores, valeur des Brevets.')) + '</p>';
    const A = root.CLLab.aggregate(results), np = A.players;
    const kpi = '<div class="kpis">' + [[A.games, t('Parties')], [(A.total / np).toFixed(1), t('Score moyen')], [A.best, t('Meilleur score')]].map(([v, l]) => '<div class="kpi"><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join('') + '</div>';
    const pos = Object.values(A.byPos).sort((a, b) => a.n - b.n || a.pos - b.pos);
    const posH = '<h4>' + esc(t('Victoires par place')) + '</h4>' + pos.map(p => bar(p.wins / p.games, 1, p.n + ' ' + t('joueurs') + ' · ' + t('place') + ' ' + p.pos, Math.round(p.wins / p.games * 100) + ' % · ' + (p.score / p.games).toFixed(0) + ' ' + t('PV'))).join('') + '<p class="muted small">' + esc(t('Place = ordre du tour au départ de la partie. Seules les parties simulées depuis le 15 déc. comptent (avant, la place était celle de la dernière décennie, fixée par la piste Média).')) + '</p>';
    const compMax = Math.max(...COMP.map(c => Math.abs(A.comp[c] || 0) / np));
    const compH = '<h4>' + esc(t('Composition du score moyen')) + '</h4>' + COMP.map(c => bar(Math.abs((A.comp[c] || 0) / np), compMax, t(COMPN[c]), ((A.comp[c] || 0) / np).toFixed(1), c === 'financements' ? '#d2402a' : '')).join('');
    const srcs = Object.entries(A.src).map(([k, v]) => [k, v / np]).filter(x => Math.abs(x[1]) >= .2).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const sMax = Math.max(...srcs.map(x => Math.abs(x[1])), 1);
    const srcH = '<h4>' + esc(t('PV gagnés en cours de partie (par joueur)')) + '</h4>' + srcs.map(([k, v]) => bar(Math.abs(v), sMax, t(k.replace(/^Impact$/, 'Impact ').trim()) || k, v.toFixed(1), v < 0 ? '#d2402a' : '')).join('');
    const nav = '<div class="labf labv"><div class="seg sm" id="lab-sec">' + [['ov', 'Vue d\'ensemble'], ['start', 'Mise en place'], ['cards', 'Cartes'], ['play', 'Façon de jouer']].map(([v, l]) => '<button type="button" data-v="' + v + '" class="' + (sec === v ? 'on' : '') + '">' + esc(t(l)) + '</button>').join('') + '</div></div>';
    const M = results.filter(r => r.meta), note = M.length < results.length ? '<p class="muted small">' + esc(t('Données détaillées disponibles pour {m} parties sur {n} (les plus anciennes n\'en ont pas).').replace('{m}', M.length).replace('{n}', results.length)) + '</p>' : '';
    let body;
    if (sec === 'start') body = note + startBlock(M);
    else if (sec === 'cards') body = note + cardsBlock(results, M);
    else if (sec === 'play') body = actionsBlock(results) + note + buildBlock(M) + profileBlock(M);
    else body = byCount(results) + distBlock(results) + '<div class="labg"><div>' + posH + compH + '</div><div>' + srcH + '</div></div>';
    return kpi + nav + body;
  }
  // ---------- Outils d'analyse ----------
  const pct = x => Math.round(x * 100) + ' %';
  const winOf = (r, pid) => r.winners.includes(pid) ? 1 / r.winners.length : 0;
  // Tableau générique : taux de victoire des joueurs qui possèdent un élément
  function winTable(id, title, L, keysOf, label, opts) {
    opts = opts || {};
    const acc = {};
    L.forEach(r => r.scores.forEach((s, pid) => { const ks = keysOf(r, pid) || []; new Set(ks).forEach(k => { if (k === '' || k == null) return;
      const a = acc[k] = acc[k] || { k, n: 0, w: 0, exp: 0, score: 0, x: 0 }; a.n++; a.w += winOf(r, pid); a.exp += 1 / r.n; a.score += s.total; if (opts.extra && opts.extra(r, pid, k)) a.x++; }); }));
    const minN = opts.min || 2, rows = Object.values(acc).filter(a => a.n >= minN).sort((a, b) => b.w / b.n - a.w / a.n);
    if (!rows.length) return '<h4>' + esc(title) + '</h4><p class="muted">' + esc(t('Pas encore assez de parties.')) + '</p>';
    return '<h4>' + esc(title) + '</h4><div class="scroll"><table class="st-t wt" data-id="' + id + '"><thead><tr><th>' + esc(opts.col || t('Élément')) + '</th><th>' + esc(t('Joueurs')) + '</th>' + (opts.extra ? '<th>' + esc(opts.extraName) + '</th>' : '') + '<th>' + esc(t('Victoires')) + '</th><th>' + esc(t('Attendu')) + '</th><th>' + esc(t('Écart')) + '</th><th>' + esc(t('Score moyen')) + '</th></tr></thead><tbody>' +
      rows.map(a => { const wr = a.w / a.n, ex = a.exp / a.n, d = wr - ex, lb = label(a.k);
        return '<tr><td data-sort="' + esc(lb.sort || lb.text) + '">' + (lb.img ? '<img src="' + lb.img + '" data-zoom="' + lb.img + '" alt=""> ' : '') + esc(lb.text) + '</td><td>' + a.n + '</td>' + (opts.extra ? '<td data-sort="' + (a.x / a.n) + '">' + pct(a.x / a.n) + '</td>' : '') + '<td data-sort="' + wr + '" class="' + (d > .05 ? 'up' : d < -.05 ? 'down' : '') + '">' + pct(wr) + '</td><td data-sort="' + ex + '">' + pct(ex) + '</td><td data-sort="' + d + '">' + (d >= 0 ? '+' : '') + Math.round(d * 100) + '</td><td>' + (a.score / a.n).toFixed(1) + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
  }
  const trainLabel = (lvl1) => k => { const d = (lvl1 ? root.CL.TRAIN_L1 : root.CL.TRAIN_START)[k]; if (!d) return { text: k };
    const im = d.immediate ? Object.entries(d.immediate).map(([r, v]) => (r === 'train' ? t('train +') + v : '+' + v + ' ' + (r === 'vp' ? t('PV') : (root.CL.RES_NAMES[r] || r)))).join(', ') : '';
    return { text: k.toUpperCase() + ' · ' + t('Impact') + ' ×' + d.impact + (d.extraMove ? ' · +' + d.extraMove + ' ' + t('déplacement') : '') + (im ? ' · ' + im : ''), sort: k, img: 'img/train/' + (lvl1 ? 'l' : 's') + k + '.webp' }; };
  const fundLabel = k => ({ text: (String(k)[0] === 'S' ? k + ' · ' : '#' + k + ' · ') + (root.CL.FUND[k] ? root.CL.FUND[k].name : k), sort: String(k)[0] === 'S' ? 'S' + k : String(k).padStart(3, '0'), img: 'img/fund/' + k + '.webp' });
  const note2 = s => '<p class="muted small">' + esc(t(s)) + '</p>';
  function startBlock(M) {
    if (!M.length) return '<p class="muted">' + esc(t('Pas encore assez de parties.')) + '</p>';
    const lv1 = winTable('l1', t('Tuiles Train niveau 1 (après un tour complet)'), M, (r, pid) => [r.meta[pid].l1 || '—'], k => k === '—' ? { text: t('Pas d\'amélioration'), sort: 'z' } : trainLabel(true)(k), { col: t('Tuile') });
    const fifth = winTable('fifth', t('5ᵉ type de Brevets'), M, r => [r.fifth], k => ({ text: k === 'income' ? t('Revenu') : t('Immédiat') }), { col: t('Type') });
    return '<div class="labg labw"><div>' + winTable('train', t('Tuiles Train de départ'), M, (r, pid) => [r.meta[pid].tr], trainLabel(false), { col: t('Tuile') }) + lv1 + fifth + '</div><div>' +
      winTable('startc', t('Cartes de départ (université)'), M, (r, pid) => [r.meta[pid].st], k => ({ text: root.CL.START[k] ? root.CL.START[k].university : k, img: 'img/start/' + k + '.webp' }), { col: t('Carte') }) +
      winTable('startf', t('Projets gouvernementaux de départ'), M, (r, pid) => [r.meta[pid].sf], fundLabel, { col: t('Projet'), extra: (r, pid, k) => r.meta[pid].fv.includes(k), extraName: t('Validé') }) + '</div></div>' +
      note2('« Victoires » = part des parties gagnées par les joueurs qui ont eu cet élément ; « Attendu » = chance moyenne pour ce nombre de joueurs ; « Écart » en points de pourcentage.');
  }
  function cardsBlock(all, M) {
    const fund = M.length ? winTable('fund', t('Projets gouvernementaux (36 cartes) — pris en cours de partie'), M, (r, pid) => r.meta[pid].fu.filter(k => String(k)[0] !== 'S'), fundLabel, { col: t('Projet'), extra: (r, pid, k) => r.meta[pid].fv.includes(k), extraName: t('Validé') }) +
      winTable('fundv', t('Projets gouvernementaux validés'), M, (r, pid) => r.meta[pid].fv.filter(k => String(k)[0] !== 'S'), fundLabel, { col: t('Projet') }) : '';
    const disco = winTable('disco', t('Brevets'), all, (r, pid) => r.disco[pid], k => ({ text: root.CL.DISCO[k].name, img: 'img/disco/' + k + '.webp' }), { col: t('Brevet') });
    const dist = M.length ? winTable('dist', t('Distinctions'), M, (r, pid) => r.meta[pid].dist, k => ({ text: root.CL.DIST[k] ? root.CL.DIST[k].text : k, img: 'img/dist/' + k + '.webp' }), { col: t('Distinction') }) : '';
    return '<div class="labg labw"><div>' + disco + dist + '</div><div>' + fund + '</div></div>' + note2('« Validé » = part des joueurs qui ont pris la carte et l\'ont validée.');
  }
  // Profil des gagnants : moyennes gagnants / tous / derniers + corrélation avec le score
  // Bâtiments : fréquence de construction et victoires
  const BT = ['fs', 'iu', 'obs', 'cc', 'found'];
  const bName = b => root.CL.BUILD[b] ? root.CL.BUILD[b].name : b, bIco = b => '<img class="bico" src="img/bld/' + b + '_black.webp" alt="">';
  function buildBlock(M) {
    const L = M.filter(r => r.meta.every(m => m && m.bt));
    if (!L.length) return '<h4>' + esc(t('Bâtiments construits')) + '</h4><p class="muted">' + esc(t('Pas encore assez de parties (relance des simulations : les anciennes n\'ont pas ce détail).')) + '</p>';
    const rows = BT.map((b, i) => { let n = 0, has = 0, cnt = 0, w = 0, exp = 0, wn = 0, en = 0, nn = 0, sc = 0;
      L.forEach(r => r.meta.forEach((m, pid) => { n++; const c = m.bt[i]; cnt += c; const win = winOf(r, pid);
        if (c > 0) { has++; w += win; exp += 1 / r.n; sc += r.scores[pid].total; } else { nn++; wn += win; en += 1 / r.n; } }));
      const wr = has ? w / has : 0, ex = has ? exp / has : 0, d = wr - ex, wr0 = nn ? wn / nn : 0;
      return '<tr><td data-sort="' + i + '">' + bIco(b) + ' ' + esc(bName(b)) + '</td><td data-sort="' + has / n + '">' + Math.round(100 * has / n) + ' %</td><td data-sort="' + cnt / n + '">' + (cnt / n).toFixed(2) + '</td><td data-sort="' + (has ? cnt / has : 0) + '">' + (has ? (cnt / has).toFixed(2) : '—') + '</td><td data-sort="' + wr + '">' + (has ? Math.round(100 * wr) + ' %' : '—') + '</td><td data-sort="' + wr0 + '">' + (nn ? Math.round(100 * wr0) + ' %' : '—') + '</td><td data-sort="' + d + '" class="' + (d > .03 ? 'up' : d < -.03 ? 'down' : '') + '">' + (has ? (d >= 0 ? '+' : '') + Math.round(100 * d) : '—') + '</td><td data-sort="' + (has ? sc / has : 0) + '">' + (has ? (sc / has).toFixed(1) : '—') + '</td></tr>'; }).join('');
    const tot = L.reduce((a, r) => a + r.meta.reduce((x, m) => x + m.bt.reduce((y, c) => y + c, 0), 0), 0) / L.reduce((a, r) => a + r.n, 0);
    const head = ['Bâtiment', 'Joueurs qui en construisent', 'Nombre moyen par joueur', 'Nombre moyen (s\'il en construit)', 'Victoires (s\'il en construit)', 'Victoires (sinon)', 'Écart', 'Score moyen'];
    const t1 = '<h4>' + esc(t('Bâtiments construits')) + '</h4><div class="scroll"><table class="st-t wt" data-id="bld"><thead><tr>' + head.map(h => '<th>' + esc(t(h)) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted small">' + esc(t('{n} bâtiments construits en moyenne par joueur et par partie, sur {g} parties.').replace('{n}', tot.toFixed(1)).replace('{g}', L.length)) + ' ' + esc(t('« Écart » = victoires de ceux qui en construisent moins la chance moyenne attendue, en points.')) + '</p>';
    const t2 = winTable('bldn', t('Victoires selon le nombre construit'), L, (r, pid) => BT.map((b, i) => r.meta[pid].bt[i] ? b + ':' + r.meta[pid].bt[i] : null), k => { const [b, c] = k.split(':'); return { text: bName(b) + ' ×' + c, sort: BT.indexOf(b) + c }; }, { col: t('Bâtiment') });
    return t1 + t2;
  }
  function profileBlock(M) {
    if (!M.length) return '';
    const F = [['prof', 'Professeurs'], ['cc', 'Centres de recherche'], ['stud', 'Étudiants sur le plateau'], ['spies', 'Espions capturés'], ['rows', 'Lignes de cellule complètes'], ['bld', 'Bâtiments construits'],
      ['laps', 'Cases parcourues par le train'], ['not', 'Notoriété finale'], ['inf', 'Influence finale'], ['ndist', 'Distinctions'], ['nfu', 'Projets pris'], ['nfv', 'Projets validés'], ['ndisco', 'Brevets'], ['d0', 'PV en cours — années 50'], ['d1', 'PV en cours — années 60'], ['d2', 'PV en cours — années 70']];
    const val = (r, pid, k) => { const m = r.meta[pid]; if (k === 'ndist') return m.dist.length; if (k === 'nfu') return m.fu.length; if (k === 'nfv') return m.fv.length; if (k === 'ndisco') return r.disco[pid].length; if (k[0] === 'd' && k.length === 2) return m.dec[+k[1]]; return m[k] || 0; };
    const P = []; M.forEach(r => { const min = Math.min(...r.scores.map(s => s.total)); r.scores.forEach((s, pid) => P.push({ r, pid, s: s.total, w: r.winners.includes(pid), l: s.total === min && !r.winners.includes(pid) })); });
    const avg = (arr, k) => arr.length ? arr.reduce((a, x) => a + val(x.r, x.pid, k), 0) / arr.length : 0;
    const corr = k => { const xs = P.map(x => val(x.r, x.pid, k)), ys = P.map(x => x.s), n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
      let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; } return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0; };
    const W = P.filter(x => x.w), Lo = P.filter(x => x.l);
    const rows = F.map(([k, l]) => { const w = avg(W, k), m = avg(P, k), lo = avg(Lo, k), c = corr(k);
      return '<tr><td>' + esc(t(l)) + '</td><td class="' + (w > lo * 1.1 + .05 ? 'up' : w < lo * .9 - .05 ? 'down' : '') + '">' + w.toFixed(1) + '</td><td>' + m.toFixed(1) + '</td><td>' + lo.toFixed(1) + '</td><td data-sort="' + c + '"><span class="corr" style="--c:' + Math.abs(c).toFixed(2) + '">' + (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2) + '</span></td></tr>'; }).join('');
    return '<h4>' + esc(t('Profil des gagnants')) + '</h4><div class="scroll"><table class="st-t" data-id="profile"><thead><tr><th>' + esc(t('Indicateur')) + '</th><th>' + esc(t('Gagnants')) + '</th><th>' + esc(t('Moyenne')) + '</th><th>' + esc(t('Perdants')) + '</th><th>' + esc(t('Corrélation avec le score')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      note2('Corrélation de −1 à +1 : plus elle est proche de +1, plus cet indicateur va avec un gros score.');
  }
  // Répartition des scores et écarts en fin de partie
  function distBlock(L) {
    const all = L.flatMap(r => r.scores.map(s => s.total)).sort((a, b) => a - b); if (!all.length) return '';
    const n = all.length, mean = all.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(all.reduce((a, x) => a + (x - mean) ** 2, 0) / n), med = all[Math.floor(n / 2)];
    const margins = L.map(r => { const s = r.scores.map(x => x.total).sort((a, b) => b - a); return s[0] - s[1]; }), mg = margins.reduce((a, b) => a + b, 0) / margins.length;
    const close = margins.filter(m => m <= 5).length / margins.length, ties = L.filter(r => r.winners.length > 1).length / L.length;
    const gameAvg = L.map(r => r.scores.reduce((a, s) => a + s.total, 0) / r.n), gmin = Math.min(...gameAvg), gmax = Math.max(...gameAvg);
    const wsc = L.map(r => Math.max(...r.scores.map(s => s.total))), wavg = wsc.reduce((a, b) => a + b, 0) / wsc.length;
    const lo = Math.floor(all[0] / 10) * 10, bins = []; for (let b = lo; b <= all[n - 1]; b += 10) bins.push({ b, c: 0 }); all.forEach(x => bins[Math.floor((x - lo) / 10)].c++);
    const bmax = Math.max(...bins.map(b => b.c));
    const kp = [[sd.toFixed(1), t('Écart type')], [med, t('Médiane')], [wavg.toFixed(0), t('Score moyen du gagnant')], [mg.toFixed(1), t('Écart moyen 1ᵉʳ – 2ᵉ')], [pct(close), t('Parties serrées (≤ 5 PV)')], [pct(ties), t('Égalités')], [gmin.toFixed(0) + ' – ' + gmax.toFixed(0), t('Score moyen d\'une partie (min – max)')]];
    return '<h4>' + esc(t('Répartition des scores')) + '</h4><div class="labg"><div>' + bins.map(b => bar(b.c, bmax, b.b + '–' + (b.b + 9), b.c)).join('') + '</div><div><div class="kpis sm">' + kp.map(([v, l]) => '<div class="kpi"><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join('') + '</div></div></div>';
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
      w.postMessage({ type: 'init', sheets: root.CL_SHEET_STATUS && root.CL_SHEET_STATUS.ok ? root.CL_SHEET_STATUS.sheets : null, botW: store.get('coldlight-bot-w') ? root.CLBots.W : null });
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
  // ---------- Entraînement du bot (générations) ----------
  const BOTW = 'coldlight-bot-w';
  const FEAT = { vp: 'PV acquis', k: 'Connaissance', b: 'Plans', c: 'Crédits', inf: 'Influence', not: 'Notoriété', media: 'Médias', spy: 'Espions', disco: 'Brevets', dist: 'Distinctions', fundV: 'Projets validés', fundU: 'Projets non validés', student: 'Étudiants', prof: 'Professeurs', build: 'Bâtiments', worker: 'Ouvriers', train: 'Train', fundInc: 'Revenu des projets', cellFull: 'Lignes de cellule complètes', cellPart: 'Cases de cellule', fundReady: 'Projets prêts à valider', impNow: 'Impact en cours', cellConc: 'Cellule concentrée', discoInc: 'Revenu des brevets', fundPot: 'Projets possibles', cellPot: 'Potentiel de cellule', profPot: 'Potentiel professeur', distPot: 'Potentiel distinctions', endImp: 'Impact de fin de partie', res4: 'Réserve de ressources', opp: 'Freiner le meilleur adversaire', foundPlan: 'Préparer la Fondation', found: 'Fondation', impReach: 'Impact atteignable', obsN: 'Observatoires', ccN: 'Centres de conférence' };
  const DEC = ['1950', '1960', '1970'];
  const SPEED = { 2: 3, 3: 4.7, 4: 7.2, mix: 5 }; // secondes par partie (ordre de grandeur)
  const nWorkers = () => Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1));
  const TR = { mode: '3', gens: '10', run: null, hist: [], champ: null, start: null, final: null, phase: '', gen: 0, done: 0, total: 0, t0: 0, jobs: 0, plan: 0 };
  const fmt = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ',');
  const num = v => String(v).replace('.', ',');
  const adoptedInfo = () => store.get(BOTW);
  const trPlan = () => +TR.gens * (2 * 40 + 80) + 150;
  function trEta() {
    if (!TR.run || TR.jobs < 4) return '';
    const left = Math.max(0, TR.plan - TR.jobs) * (Date.now() - TR.t0) / TR.jobs / 60000;
    return ' · ≈ ' + (left < 1 ? '< 1' : Math.round(left)) + ' min';
  }
  const trStatus = () => (TR.phase === 'final' ? t('Contrôle final') : t('Génération') + ' ' + (TR.gen + 1) + '/' + TR.gens + (TR.phase === 'check' ? ' · ' + t('contre-épreuve') : '')) + ' · ' + TR.done + '/' + TR.total + trEta();
  const chg = c => t(FEAT[c.k] || c.k) + ' ×' + num(c.f) + (c.d >= 0 ? ' (' + DEC[c.d] + ')' : '');
  function trChart() {
    const H = TR.hist; if (!H.length) return '';
    const W = 640, Ht = 170, pad = 30, mx = Math.max(8, ...H.map(h => Math.abs(h.check) + h.se)), bw = Math.min(36, (W - pad - 10) / Math.max(H.length, 10) - 4);
    const y = v => Ht / 2 - v / mx * (Ht / 2 - 16);
    const bars = H.map((h, i) => {
      const x = pad + 6 + i * (bw + 4), y0 = y(0), y1 = y(h.check);
      const tip = t('Génération') + ' ' + h.gen + ' · ' + fmt(h.check) + ' PV ±' + num(h.se.toFixed(1)) + ' · ' + (h.ok ? t('adoptée') : t('rejetée')) + ' — ' + h.changes.map(chg).join(', ');
      return '<g class="trbar"><title>' + esc(tip) + '</title><rect x="' + x + '" y="' + Math.min(y0, y1) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y1 - y0)) + '" rx="2" fill="' + (h.ok ? '#2f9a3e' : '#9aa7a9') + '"/>' +
        '<line x1="' + (x + bw / 2) + '" x2="' + (x + bw / 2) + '" y1="' + y(h.check + h.se) + '" y2="' + y(h.check - h.se) + '" stroke="#0c2428" stroke-width="1.2"/>' +
        (h.ok ? '<text x="' + (x + bw / 2) + '" y="' + (Ht - 2) + '" text-anchor="middle" font-size="12" fill="#2f9a3e">✓</text>' : '') + '</g>';
    }).join('');
    const tick = v => '<text x="' + (pad - 4) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="#0c2428aa">' + fmt(v, 0) + '</text>';
    return '<svg class="trc" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="' + esc(t('Écart de chaque génération')) + '"><line x1="' + pad + '" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#0c242866"/>' +
      tick(Math.round(mx * .75)) + tick(0) + tick(-Math.round(mx * .75)) + bars + '</svg>';
  }
  function trChanges(a, b) {
    const d = root.CLTrain.diff(a, b); if (!d.length) return '';
    return '<div class="trch">' + d.slice(0, 16).map(x => {
      const same = x.f.every(v => v === x.f[0]), up = Math.max(...x.f.map(v => Math.log(v))) > -Math.min(...x.f.map(v => Math.log(v)));
      const txt = same ? '×' + num(x.f[0]) : x.f.map((v, i) => v !== 1 ? DEC[i] + ' ×' + num(v) : '').filter(Boolean).join(' · ');
      return '<span class="chip ' + (up ? 'up' : 'dn') + '" title="' + esc(t('Importance donnée par le bot à') + ' « ' + t(FEAT[x.k] || x.k) + ' »') + '">' + (up ? '▲ ' : '▼ ') + esc(t(FEAT[x.k] || x.k)) + ' <b>' + esc(txt) + '</b></span>';
    }).join('') + '</div>';
  }
  function trInner() {
    const ad = adoptedInfo(), run = !!TR.run;
    const cur = '<div class="labf"><span class="lablab">' + esc(t('Bot actuel')) + '</span>' +
      (ad ? '<b class="trok" title="' + esc(t('Ces poids ne valent que dans ce navigateur.')) + '">' + esc(t('Entraîné')) + ' · ' + esc(new Date(ad.date).toLocaleDateString()) + (ad.margin != null ? ' · ' + fmt(ad.margin) + ' PV' : '') + '</b>' : '<b>' + esc(t('Poids d\'origine')) + '</b>') +
      (ad && !run ? '<button id="tr-reset" class="minor2">↺ ' + esc(t('Revenir aux poids d\'origine')) + '</button>' : '') +
      '<button id="tr-copy" class="minor2" title="' + esc(t('Copie les poids du bot actuel : envoie-les à Claude pour les intégrer au jeu pour tout le monde.')) + '">⧉ ' + esc(t('Copier les poids')) + '</button></div>';
    const seg = (id, vals, cur, lab) => '<div class="seg sm" id="' + id + '">' + vals.map(v => '<button type="button" data-v="' + v + '" class="' + (cur === v ? 'on' : '') + '"' + (run ? ' disabled' : '') + '>' + (lab ? lab(v) : v) + '</button>').join('') + '</div>';
    const form = '<div class="labf"><span class="lablab">' + esc(t('Joueurs')) + '</span>' + seg('tr-n', ['2', '3', '4', 'mix'], TR.mode, v => v === 'mix' ? '2-4' : v) +
      '<span class="lablab">' + esc(t('Générations')) + '</span>' + seg('tr-g', ['5', '10', '20', '40'], TR.gens) +
      '<button class="primary" id="tr-go">' + esc(run ? t('Arrêter') : t('Lancer l\'entraînement')) + '</button>' +
      '<span id="tr-p" class="muted">' + (run ? esc(trStatus()) : '≈ ' + Math.round(trPlan() * SPEED[TR.mode] / nWorkers() / 60) + ' min') + '</span></div>' +
      (run || TR.hist.length ? '' : '<p class="muted trhelp">' + esc(t('Le bot crée des variantes de lui-même, les fait jouer contre lui et garde celles qui gagnent plus. Laisse cet onglet ouvert pendant l\'entraînement.')) + '</p>');
    const nOk = TR.hist.filter(h => h.ok).length;
    const hist = TR.hist.length ? '<h4>' + esc(t('Générations')) + ' <span class="muted">· ' + nOk + ' / ' + TR.hist.length + ' ' + esc(t('adoptées')) + '</span></h4>' + trChart() +
      '<p class="muted trhelp">' + esc(t('Barre : écart moyen de la meilleure variante face au champion, sur 80 parties neuves ; trait : marge d\'erreur. Vert : adoptée. Survole une barre pour voir les réglages essayés.')) + '</p>' : '';
    const ch = TR.champ && TR.start ? trChanges(TR.start, TR.champ) : '';
    let fin = '';
    if (TR.final) {
      const f = TR.final, sure = f.margin > 2 * f.se, maybe = f.margin > 0;
      fin = '<div class="trfin ' + (sure ? 'good' : maybe ? 'mid' : 'bad') + '"><h4>' + esc(t('Contrôle final')) + ' <span class="muted">· ' + esc(t('champion contre bot de départ')) + '</span></h4>' +
        '<div class="kpis sm"><div class="kpi"><b>' + fmt(f.margin) + '</b><span>' + esc(t('PV d\'écart moyen')) + ' (±' + num(f.se.toFixed(1)) + ')</span></div><div class="kpi"><b>' + Math.round(f.win * 100) + ' %</b><span>' + esc(t('victoires')) + ' (' + esc(t('part équitable')) + ' ' + Math.round(f.fair * 100) + ' %)</span></div><div class="kpi"><b>' + f.n + '</b><span>' + esc(t('parties')) + '</span></div></div>' +
        '<p>' + esc(sure ? t('Le champion est nettement meilleur que le bot de départ.') : maybe ? t('Le champion est peut-être meilleur, mais l\'écart reste dans la marge du hasard.') : t('Le champion ne fait pas mieux que le bot de départ.')) + '</p>' +
        (maybe ? '<button id="tr-adopt" class="' + (sure ? 'primary' : 'minor2') + '">✓ ' + esc(t('Adopter ce champion')) + '</button>' : '') + '</div>';
    } else if (!run && TR.hist.length && !nOk) fin = '<p class="muted">' + esc(t('Aucune variante n\'a fait mieux : le bot actuel reste inchangé.')) + '</p>';
    return cur + form + hist + (ch ? '<h4>' + esc(t('Ce qui a changé')) + '</h4>' + ch : '') + fin;
  }
  function trainTab() { return '<div id="tr-body">' + trInner() + '</div>'; }
  function trRefresh() { const el = $('#tr-body'); if (!el) return; el.innerHTML = trInner(); trBind(); }
  function trProgress() { const el = $('#tr-p'); if (el && TR.run) el.textContent = trStatus(); }
  function trBind() {
    const go = $('#tr-go'); if (!go) return;
    go.onclick = () => TR.run ? TR.run.stop() : trStart();
    document.querySelectorAll('#tr-n button').forEach(b => b.onclick = () => { TR.mode = b.dataset.v; trRefresh(); });
    document.querySelectorAll('#tr-g button').forEach(b => b.onclick = () => { TR.gens = b.dataset.v; trRefresh(); });
    if ($('#tr-reset')) $('#tr-reset').onclick = () => { try { localStorage.removeItem(BOTW); } catch (e) { } root.CLBots.setWeights(); trRefresh(); };
    if ($('#tr-copy')) $('#tr-copy').onclick = () => {
      const txt = JSON.stringify(root.CLBots.W), b = $('#tr-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = '✓ ' + t('Copié'); }, () => { window.prompt(t('Copier les poids'), txt); });
    };
    if ($('#tr-adopt')) $('#tr-adopt').onclick = () => {
      store.set(BOTW, { w: TR.champ, date: new Date().toISOString(), margin: TR.final.margin, se: TR.final.se, n: TR.final.n, mode: TR.mode });
      root.CLBots.setWeights(TR.champ); TR.final = null; TR.hist = []; TR.champ = null; TR.start = null; trRefresh();
    };
  }
  // Parties réparties sur plusieurs Workers (une partie à la fois par Worker)
  function trPool() {
    const sheets = root.CL_SHEET_STATUS && root.CL_SHEET_STATUS.ok ? root.CL_SHEET_STATUS.sheets : null, botW = adoptedInfo() ? root.CLBots.W : null;
    let ws = []; try { for (let i = 0; i < nWorkers(); i++) { const w = new Worker('lab-worker.js'); w.postMessage({ type: 'init', sheets, botW }); ws.push(w); } } catch (e) { ws.forEach(w => w.terminate()); ws = []; }
    let stopped = false, pending = null;
    const exec = jobs => new Promise(res => {
      const out = new Array(jobs.length); let next = 0, done = 0;
      const end = () => { pending = null; res(stopped ? out.filter(Boolean) : out); };
      pending = end; TR.done = 0; TR.total = jobs.length; trProgress();
      if (!jobs.length) return end();
      const got = (id, r) => { out[id] = r; done++; TR.done = done; TR.jobs++; if (done % 2 === 0 || done === jobs.length) trProgress(); };
      if (ws.length) {
        const feed = w => { if (stopped || next >= jobs.length) return; const id = next++; w.onmessage = e => { if (e.data.type !== 'tres') return; got(e.data.id, e.data.r); if (done === jobs.length) end(); else feed(w); }; w.postMessage({ type: 'tjob', id, job: jobs[id] }); };
        ws.forEach(feed);
      } else {
        const step = () => { if (stopped) return; if (next >= jobs.length) return end(); const id = next++; got(id, root.CLTrain.playJob(jobs[id])); setTimeout(step, 0); };
        setTimeout(step, 0);
      }
    });
    return { exec, stop: () => { if (stopped) return; stopped = true; ws.forEach(w => w.terminate()); if (pending) pending(); }, isStopped: () => stopped };
  }
  async function trStart() {
    const start = JSON.parse(JSON.stringify(root.CLBots.W)), seed = 1 + Math.floor(Math.random() * 1e6);
    let pool = trPool();
    Object.assign(TR, { run: pool, hist: [], final: null, start, champ: start, gen: 0, phase: 'try', t0: Date.now(), jobs: 0, plan: trPlan() });
    trRefresh();
    try {
      const r = await root.CLTrain.evolve({ start, gens: +TR.gens, mode: TR.mode, seed, exec: pool.exec, stop: pool.isStopped,
        onPhase: p => { TR.gen = p.gen; TR.phase = p.phase; trProgress(); },
        onGen: (h, champ) => { TR.hist.push(h); TR.champ = champ; trRefresh(); } });
      TR.champ = r.champ;
      // Contrôle final s'il y a un nouveau champion (même après « Arrêter » ; un second « Arrêter » l'interrompt)
      if (TR.hist.some(h => h.ok)) {
        if (pool.isStopped()) { pool = trPool(); TR.run = pool; }
        TR.phase = 'final'; TR.plan = TR.jobs + 150; trRefresh();
        const f = await root.CLTrain.validate({ cand: TR.champ, ref: start, games: 150, mode: TR.mode, seed, exec: pool.exec });
        if (f.n >= 30) TR.final = f;
      }
    } catch (e) { console.error(e); }
    pool.stop(); TR.run = null; trRefresh();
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
  // ---------- Export PDF (capacité « downloads ») ----------
  let dl = null;
  let dlAsk = null;
  // window.claude n'existe pas toujours au chargement du script : on demande la capacité au moment voulu
  const getDl = () => { if (dl) return Promise.resolve(dl); if (!root.claude || !root.claude.use) return Promise.resolve(null);
    if (!dlAsk) dlAsk = root.claude.use('downloads').then(d => (dl = d)).catch(() => null).finally(() => { if (!dl) dlAsk = null; });
    return dlAsk; };
  const loadJs = src => new Promise((ok, ko) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  async function exportPdf() {
    const btn = $('#st-pdf'); if (!btn || btn.disabled) return;
    if (!dl) { btn.disabled = true; btn.textContent = t('Préparation du PDF…'); await Promise.race([getDl(), new Promise(r => setTimeout(r, 15000))]); btn.disabled = false; btn.textContent = t('Exporter en PDF');
      if (!dl) { btn.textContent = t('Export indisponible ici'); setTimeout(() => { const b = $('#st-pdf'); if (b) b.textContent = t('Exporter en PDF'); }, 4000); return; } }
    const label = btn.textContent, restoreSec = sec; btn.disabled = true; btn.textContent = t('Préparation du PDF…');
    try {
      await loadJs('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = root.jspdf, pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const W = 210, H = 297, M = 10, cw = W - 2 * M; let y = M;
      const tabName = { mine: 'Vos parties', lab: 'Laboratoire', train: 'Entraînement' }[tab];
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(16);
      pdf.text('Cold Light - ' + t('Statistiques') + ' - ' + t(tabName), M, y + 6);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
      pdf.text(new Date().toLocaleString(), W - M, y + 6, { align: 'right' }); y += 12;
      // Ajoute un élément au PDF, découpé en pages si besoin
      const add = async (el, title) => {
        const cv = await root.html2canvas(el, { scale: 1.6, backgroundColor: "#f6eedd", logging: false });
        const mmPerPx = cw / cv.width; let sy = 0;
        if (title) { if (y > H - 40) { pdf.addPage(); y = M; } pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.text(title, M, y + 5); y += 9; }
        while (sy < cv.height - 1) {
          let room = (H - M - y) / mmPerPx; if (room < 40 / mmPerPx) { pdf.addPage(); y = M; room = (H - 2 * M) / mmPerPx; }
          const h = Math.min(room, cv.height - sy), part = document.createElement('canvas');
          part.width = cv.width; part.height = Math.ceil(h);
          part.getContext('2d').drawImage(cv, 0, sy, cv.width, h, 0, 0, cv.width, h);
          pdf.addImage(part.toDataURL('image/jpeg', 0.9), 'JPEG', M, y, cw, h * mmPerPx);
          sy += h; y += h * mmPerPx + 4;
        }
      };
      $('#stats').classList.add('pdf-mode');
      if (tab === 'lab' && $('#lab-r')) {
        const secs = [['ov', 'Vue d\'ensemble'], ['start', 'Mise en place'], ['cards', 'Cartes'], ['play', 'Façon de jouer']];
        for (const [v, l] of secs) { sec = v; $('#lab-r').innerHTML = labResults(); enhanceTables(); await frame(); await add($('#lab-r'), t(l)); }
      } else await add($('#stats .st-body'));
      await dl.save({ filename: 'Cold Light - statistiques - ' + t(tabName) + '.pdf', data: pdf.output('arraybuffer') });
      btn.textContent = t('PDF enregistré');
    } catch (e) {
      btn.textContent = e && e.code === 'declined' ? label : t('Export impossible');
      if (!(e && e.code === 'declined')) console.warn('[Cold Light] export PDF', e);
    } finally {
      $('#stats').classList.remove('pdf-mode');
      if (tab === 'lab' && $('#lab-r')) { sec = restoreSec; $('#lab-r').innerHTML = labResults(); enhanceTables(); }
      setTimeout(() => { const b = $('#st-pdf'); if (b) { b.disabled = false; b.textContent = label; } }, 2500);
    }
  }
  function render() {
    const el = $('#stats');
    el.innerHTML = '<div class="st-head"><h2>' + esc(t('Statistiques')) + '</h2><div class="seg" id="st-tabs"><button data-v="mine" class="' + (tab === 'mine' ? 'on' : '') + '">' + esc(t('Vos parties')) + '</button><button data-v="lab" class="' + (tab === 'lab' ? 'on' : '') + '">' + esc(t('Laboratoire')) + '</button><button data-v="train" class="' + (tab === 'train' ? 'on' : '') + '">' + esc(t('Entraînement')) + '</button></div>' + '<button type="button" id="st-pdf" class="st-pdf">' + esc(t('Exporter en PDF')) + '</button>' + '</div>' +
      '<div class="st-body">' + (tab === 'mine' ? mine() : tab === 'lab' ? lab() : trainTab()) + '</div>';
    el.onclick = e => { const b = e.target.closest('#lab-sec button'); if (b) { sec = b.dataset.v; $('#lab-r').innerHTML = labResults(); enhanceTables(); } };
    el.querySelectorAll('#st-tabs button').forEach(b => b.onclick = () => { tab = b.dataset.v; render(); });
    if ($('#st-pdf')) $('#st-pdf').onclick = exportPdf; getDl();
    enhanceTables();
    if (tab === 'train') trBind();
    if (tab === 'lab') {
      $('#lab-go').onclick = startLab;
      ['n', 'l', 'src'].forEach(k => document.querySelectorAll('#lv-' + k + ' button').forEach(b => b.onclick = () => { view[k] = b.dataset.v; render(); }));
      if ($('#lab-clear')) $('#lab-clear').onclick = () => { try { localStorage.removeItem(LABK); } catch (e) { } saved = []; render(); };
      ['n', 'l', 'c'].forEach(k => document.querySelectorAll('#lab-' + k + ' button').forEach(b => b.onclick = () => { if (running) return; prm[k] = b.dataset.v; render(); }));
      if (running) $('#lab-p').textContent = results.length + ' …';
    }
  }
  root.CLStats = { render, record, importResults: list => persist(list, 'expert') };
})(typeof self !== 'undefined' ? self : this);
