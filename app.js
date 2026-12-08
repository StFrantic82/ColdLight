/* Cold Light — interface (sur cet écran, solo contre bots). */
(function () {
  const $ = s => document.querySelector(s);
  const COLORS = ['blue', 'green', 'red', 'yellow'], COLOR_NAMES = { blue: 'Bleu', green: 'Vert', red: 'Rouge', yellow: 'Jaune' };
  const SAVE = 'coldlight-save';
  let G = null, botTimer = null;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dot = c => '<span class="dot ' + c + '"></span>';

  // ---------- Accueil ----------
  let seats = [{ name: 'Joueur 1', bot: '' }, { name: 'Bot', bot: 'stratege' }];
  function renderSeats() {
    $('#seats').innerHTML = seats.map((s, i) => '<div class="seat">' + dot(COLORS[i]) +
      '<input type="text" aria-label="Nom du joueur ' + (i + 1) + '" data-i="' + i + '" value="' + esc(s.name) + '"><select aria-label="Type du joueur ' + (i + 1) + '" data-i="' + i + '"><option value="">Humain</option>' +
      Object.entries(CLBots.LEVELS).map(([k, v]) => '<option value="' + k + '"' + (s.bot === k ? ' selected' : '') + '>Bot ' + v + '</option>').join('') + '</select></div>').join('');
    $('#seats').querySelectorAll('input').forEach(el => el.oninput = () => seats[el.dataset.i].name = el.value);
    $('#seats').querySelectorAll('select').forEach(el => el.onchange = () => seats[el.dataset.i].bot = el.value);
  }
  $('#add-seat').onclick = () => { if (seats.length < 4) { seats.push({ name: 'Bot ' + seats.length, bot: 'stratege' }); renderSeats(); } };
  $('#rem-seat').onclick = () => { if (seats.length > 2) { seats.pop(); renderSeats(); } };
  $('#start').onclick = () => {
    const cfg = { seed: Math.floor(Math.random() * 2 ** 31), players: seats.map((s, i) => ({ name: s.name || COLOR_NAMES[COLORS[i]], color: COLORS[i], bot: s.bot || null })) };
    if ($('#fifth').value) cfg.fifthType = $('#fifth').value;
    if ($('#first-game').checked) cfg.firstGame = true;
    startGame(cfg, []);
  };
  $('#resume').onclick = () => { const s = store.get(SAVE); if (s) startGame(s.cfg, s.moves); };
  $('#btn-home').onclick = () => { clearTimeout(botTimer); G = null; showSetup(); };
  $('#btn-log').onclick = () => $('#log-panel').classList.toggle('hidden');
  $('#btn-undo').onclick = () => {
    if (!G) return;
    const m = G.moves.slice(); const pl = G.cfg.players;
    // revenir à la dernière décision d'un humain
    let h = new CL.Game(G.cfg, []);
    let lastHuman = -1;
    for (let i = 0; i < m.length; i++) { if (h.ask && !pl[h.ask.pid].bot) lastHuman = i; h.choose(m[i]); }
    if (lastHuman < 0) return;
    startGame(G.cfg, m.slice(0, lastHuman));
  };
  function showSetup() {
    document.body.classList.add('home'); window.scrollTo(0, 0);
    $('#setup').classList.remove('hidden'); $('#game').classList.add('hidden'); $('#decision').classList.add('hidden'); $('#btn-undo').classList.add('hidden');
    $('#hdr-info').innerHTML = '';
    $('#resume').classList.toggle('hidden', !store.get(SAVE));
    renderSeats();
  }

  // ---------- Partie ----------
  function startGame(cfg, moves) {
    clearTimeout(botTimer);
    try { G = new CL.Game(cfg, moves); } catch (e) { alert('Sauvegarde illisible : ' + e.message); store.del(SAVE); return showSetup(); }
    document.body.classList.remove('home');
    $('#setup').classList.add('hidden'); $('#game').classList.remove('hidden'); $('#decision').classList.remove('hidden'); $('#btn-undo').classList.remove('hidden');
    render();
  }
  function choose(key) {
    G.choose(key);
    store.set(SAVE, { cfg: G.cfg, moves: G.moves });
    render();
  }
  function scheduleBot() {
    clearTimeout(botTimer);
    if (!G || !G.ask) return;
    const p = G.cfg.players[G.ask.pid];
    if (!p.bot) return;
    botTimer = setTimeout(() => { if (G && G.ask && G.cfg.players[G.ask.pid].bot) choose(CLBots.pick(G, p.bot)); }, G.ask.type === 'turn' ? 500 : 250);
  }

  // ---------- Images ----------
  const img = {
    disco: id => 'img/disco/' + id + '.webp', fund: id => 'img/fund/' + id + '.webp', dist: id => 'img/dist/' + id + '.webp', spy: id => 'img/spy/' + id + '.webp',
    univ: id => 'img/univ/' + id + '.webp', start: id => 'img/start/' + id + '.webp', impact: (id, b) => 'img/impact/' + id + (b ? 'b' : '') + '.webp',
    found: id => 'img/found/' + id + '.webp', action: a => 'img/action/' + a + '.webp', fs: t => 'img/fs/' + t + '.webp', train: (t, l1) => 'img/train/' + (l1 ? 'l' : 's') + t + '.webp',
  };
  const I = (src, cls, title) => '<img src="' + src + '" class="' + (cls || '') + '" data-zoom="' + src + '"' + (title ? ' title="' + esc(title) + '"' : '') + ' alt="">';
  document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z && !e.target.closest('#decision')) { $('#zoom').innerHTML = '<img src="' + z.dataset.zoom + '">'; $('#zoom').classList.remove('hidden'); } });
  $('#zoom').onclick = () => $('#zoom').classList.add('hidden');

  // ---------- Rendu ----------
  function render() {
    const S = G.S, ask = G.ask;
    const pc = pid => S.players[pid].color;
    $('#hdr-info').innerHTML = '<span class="pill">Années ' + CL.DECADES[Math.min(S.decade, 2)] + '</span> <span class="pill">Ordre : ' + S.order.map(pid => dot(pc(pid))).join(' ') + '</span>';
    // Rangées
    $('#fund-row').innerHTML = S.fundRow.map((id, i) => '<div class="slot"><span class="cost">' + CL.FUND_ROW_COST[i + 5 - S.fundRow.length] + '</span>' + I(img.fund(id), 'fund', CL.FUND[id].text) + '</div>').join('') + '<div class="muted small">pioche ' + S.fundDeck.length + '</div>';
    $('#disco-row').innerHTML = S.discoRow.map((id, i) => '<div class="slot"><span class="cost">' + CL.DISCO_ROW_COST[i] + '</span>' + I(img.disco(id), 'card', CL.DISCO[id].name + ' — ' + (CL.DISCO[id].effect || '')) + '</div>').join('') + '<div class="muted small">pioche ' + S.discoDeck.length + '</div>';
    $('#dist-row').innerHTML = S.distRow.map(id => '<div class="slot">' + I(img.dist(id), 'dist', CL.DIST[id].text) + '</div>').join('');
    // Carte
    const city = ci => {
      const c = S.cities[ci], C = CL.CITIES[ci], u = S.univ[ci], ud = CL.UNIV[u.id], t = CL.IMPACT[c.impact];
      const own = pid => pid == null ? '<span class="muted">—</span>' : dot(pc(pid));
      const spies = C.spySlots.map(n => { const s = c.spies[n]; return s === 'X' ? '<div class="empty">bloqué</div>' : s == null ? '<div class="empty">' + n + '</div>' : I(img.spy(s), '', 'Espion niveau ' + CL.SPY[s].level); }).join('');
      const stops = S.players.filter(p => p.train.pos >= 0 && CL.TRAIN[p.train.pos] === ci).map(p => dot(p.color)).join('');
      return '<div class="city ' + C.color + '">' +
        '<div class="top">' + I(img.action(c.action), '', CL.ACTION_NAMES[c.action]) + CL.ACTION_NAMES[c.action] + ' <span class="muted">(' + C.name + ')</span></div>' +
        '<div class="small" style="margin-top:4px">Ouvriers (max ' + (S.n + 1) + ') : ' + (c.workers.map(w => dot(pc(w))).join('') || '<span class="muted">aucun</span>') + (stops ? ' · Train : ' + stops : '') + (c.markers.length ? ' · Marqueurs : ' + c.markers.map(m => dot(pc(m))).join('') : '') + '</div>' +
        '<div class="body">' +
        '<div class="box"><div class="label">Espions</div><div class="spies">' + spies + '</div></div>' +
        '<div class="box blds"><span>Intel. Unit</span>' + own(c.build.iu) + '<span>Observatory</span>' + own(c.build.obs) + '<span>Conf. Center</span>' + own(c.build.cc) + '<span>Foundation</span>' + (c.build.found != null ? own(c.build.found) : (c.foundToken ? I(img.found(c.foundToken), '', CL.FOUND[c.foundToken].text).replace('<img', '<img style="width:34px"') : '—')) + '</div>' +
        '<div class="box imp">' + I(img.impact(c.impact, c.impactFlipped), '', t.decade + ' : ' + t.threshold + '+ Impact → Notoriété ×' + t.multiplier + ' ; fin : ' + t.endgame.threshold + '+ → ' + t.endgame.vp + ' PV') + '<div>' + S.players.map(p => dot(p.color) + ' ' + CL.impact(S, p.id, ci)).join('<br>') + '</div></div>' +
        '<div class="box univ"><div><b>' + esc(ud.name) + '</b>' + (S.dean === ci ? ' 🎓 Doyen' : '') + '</div>' +
        '<div class="slots">' + [4, 5, 6].map(s => '<span class="s" title="Emplacement ' + s + ' d\'Impact">' + s + ' ' + (u.slots[s] != null ? dot(pc(u.slots[s])) : '') + '</span>').join('') +
        '<span class="s" title="Professeur ×' + ud.professor.mult + '">P×' + ud.professor.mult + ' ' + (u.prof != null ? dot(pc(u.prof)) : '') + '</span><span class="s" title="Centre de conférence ×' + ud.conference.mult + '">CC×' + ud.conference.mult + ' ' + (u.cc != null ? dot(pc(u.cc)) : '') + '</span></div>' +
        '<div style="display:flex;gap:4px;margin-top:4px">' + I(img.univ(u.id), '', ud.name).replace('<img', '<img style="width:60px;border-radius:4px"') + I(img.dist(u.dist), '', CL.DIST[u.dist].text).replace('<img', '<img style="width:80px;border-radius:4px;align-self:start"') + '</div></div>' +
        '</div></div>';
    };
    const rail = row => {
      const f = S.fs[row];
      return '<div class="fs"><div class="label">Field Station ' + CL.ROWS[row] + '</div>' + I(img.fs(f.tile), '', 'Bonus : ' + f.tile) +
        '<div>O : ' + f.slots.W.map(x => x == null ? '○' : dot(pc(x))).join(' ') + ' · E : ' + f.slots.E.map(x => x == null ? '○' : dot(pc(x))).join(' ') + '</div></div>';
    };
    $('#map').innerHTML = [0, 1, 2].map(row => city(CL.CITIES.findIndex(c => c.row === row && c.col === 0)) + '<div class="rail">' + rail(row) + '</div>' + city(CL.CITIES.findIndex(c => c.row === row && c.col === 1))).join('');
    // Joueurs
    $('#players').innerHTML = S.order.map(pid => playerHtml(S, S.players[pid], ask && ask.pid === pid)).join('') + (S.over ? scoreHtml(S) : '');
    // Journal
    $('#log').innerHTML = S.log.slice(-150).reverse().map(l => '<div>' + (l.pid != null ? dot(pc(l.pid)) + ' ' : '') + esc(l.msg) + '</div>').join('');
    renderDecision();
    scheduleBot();
  }
  function playerHtml(S, p, active) {
    const tile = p.train.tile ? (p.train.level1 ? CL.TRAIN_L1 : CL.TRAIN_START)[p.train.tile] : null;
    const cell = [0, 1, 2].map(i => [0, 1, 2, 3].map(j => { const s = p.cell[i][j], c = CL.CELL[i][j]; return '<div class="c" title="' + c.req + '+' + (c.c ? ' coût ' + Object.entries(c.c).map(([k, v]) => v + ' ' + CL.RES_NAMES[k]).join('') : '') + '">' + (s != null ? I(img.spy(s)) : c.req + '+') + '</div>'; }).join('') + '<div class="vp">' + CL.CELL_ROW_VP[i] + ' PV</div>').join('');
    const discos = p.disco.map((id, i) => id == null ? '<div class="d"><span class="coin k sm">' + CL.DISCO_SLOT_COST[i] + '</span></div>' : I(img.disco(id), (p.used[id] || p.tapped[id]) ? 'used' : '', CL.DISCO[id].name + ' — ' + (CL.DISCO[id].effect || ''))).join('');
    const funds = p.fundings.map(f => '<div class="f">' + I(img.fund(f.id), '', CL.FUND[f.id].text) + (f.v ? '<span class="ok">✓</span>' : '') + '</div>').join('');
    const tok = (cls, n, label, sub) => '<div class="tok" title="' + esc(label) + '"><span class="coin ' + cls + '">' + n + '</span><span class="tl">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>';
    const bl = CL.BUILD_KEYS.map(b => '<span class="bld' + (p.built[b] ? ' on' : '') + '">' + { fs: 'Field', iu: 'Intel', obs: 'Obs', cc: 'Conf', found: 'Found' }[b] + ' ' + p.built[b] + '/' + CL.BUILD[b].levels.length + '</span>').join('');
    const nt = CL.NOT_LEVEL.map((lv, i) => '<span class="nc' + (i <= p.notIdx ? ' on' : '') + (CL.NOT_GATE[i] ? ' gate' : '') + '" title="Niveau ' + lv + (CL.NOT_GATE[i] ? ' (2 savoir pour entrer)' : '') + '">' + lv + '</span>').join('');
    const md = [0, 1, 2, 3, 4, 5].map(i => '<span class="nc' + (i <= p.media ? ' on' : '') + '" title="' + (['Départ', '1', '1950', '1960', '1970', '5'][i]) + '">' + (['S', '1', '50', '60', '70', '5'][i]) + '</span>').join('');
    return '<div class="panel player ' + p.color + (active ? ' active' : '') + '">' +
      '<div class="head"><span class="nm">' + esc(p.name) + (p.bot ? ' <small>bot</small>' : '') + (active ? ' <small class="turn">à jouer</small>' : '') + '</span>' +
      '<span class="vpstar" title="Points de victoire"><svg viewBox="-20 -20 40 40" aria-hidden="true"><polygon points="' + Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 13 : 19, a = i * Math.PI / 8; return (r * Math.sin(a)).toFixed(1) + ',' + (-r * Math.cos(a)).toFixed(1); }).join(' ') + '"/></svg><b>' + p.vp + '</b></span></div>' +
      '<div class="body">' +
      '<div class="toks">' + tok('k', p.k, 'savoir') + tok('b', p.b, 'blueprint') + tok('c', p.c, 'crédit') + tok('i', p.inf, 'Influence', '/6') +
      tok('w', p.workers, 'ouvriers') + tok('s', p.students, 'étudiants') + tok('t', CL.trainImpact(p), 'train', (p.train.pos < 0 ? 'départ' : CL.CITIES[CL.TRAIN[p.train.pos]].name) + (tile && tile.extraMove ? ' · +' + tile.extraMove : '')) + '</div>' +
      '<div class="track"><span class="tn">Notoriété</span>' + nt + '</div>' +
      '<div class="track"><span class="tn">Média +' + p.mediaVal + '</span>' + md + '</div>' +
      '<div class="blds2">' + bl + '</div>' +
      '<div class="sec">Cellule</div><div class="cell">' + cell + '</div>' +
      '<div class="sec">Découvertes</div><div class="discos">' + discos + '</div>' +
      (p.fundings.length ? '<div class="sec">Financements</div><div class="funds">' + funds + '</div>' : '') +
      (p.distinctions.length ? '<div class="sec">Distinctions</div><div class="funds">' + p.distinctions.map(d => I(img.dist(d), '', CL.DIST[d].text).replace('<img', '<img style="width:70px"')).join('') + '</div>' : '') +
      '</div></div>';
  }
  function scoreHtml(S) {
    const rows = ['pendant', 'professeurs', 'distinctions', 'impact', 'ressources', 'financements', 'total'];
    const names = { pendant: 'PV en cours de partie', professeurs: 'Professeurs', distinctions: 'Distinctions', impact: 'Tuiles Impact', ressources: 'Ressources', financements: 'Financements non validés', total: 'Total' };
    return '<div class="panel"><div class="label">Score final</div><table class="score"><tr><th></th>' + S.players.map(p => '<th>' + dot(p.color) + '</th>').join('') + '</tr>' +
      rows.map(r => '<tr><td>' + names[r] + '</td>' + S.scores.map(s => '<td>' + (r === 'total' ? '<b>' + s[r] + '</b>' : s[r]) + '</td>').join('') + '</tr>').join('') +
      '</table><p><b>' + S.winners.map(w => esc(S.players[w].name)).join(' et ') + '</b> gagne' + (S.winners.length > 1 ? 'nt' : '') + ' !</p></div>';
  }
  function optImage(ask, o) {
    const S = G.S;
    switch (ask.type) {
      case 'pickDisco': case 'startDisco': return o.id ? img.disco(o.id) : null;
      case 'pickFunding': return o.id ? img.fund(o.id) : null;
      case 'distinction': return img.dist(o.dist);
      case 'pickSpy': case 'spyK': return o.sp ? img.spy(o.sp.id) : null;
      case 'trainUpgrade': return img.train(o.t, true);
      case 'startFound': return img.found(o.id);
      case 'validate': return o.i != null ? img.fund(S.players[ask.pid].fundings[o.i].id) : null;
      case 'combo': return img.start(S.combos[o.i].start);
    }
    return null;
  }
  // Mini plateau : 6 villes en 2 colonnes × 3 lignes + plateau perso ; actions gratuites en icônes
  const ICON = {
    board: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="9" width="32" height="22" rx="2" fill="#f6eedd" stroke="#0c2428" stroke-width="2.5"/><rect x="8" y="13" width="10" height="7" fill="#e0662a"/><rect x="22" y="13" width="10" height="7" fill="#1f5c63"/><rect x="8" y="23" width="24" height="4" fill="#e2a92b"/></svg>',
    fv: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="5" width="22" height="30" rx="3" fill="#7b5a44" stroke="#0c2428" stroke-width="2.5"/><path d="M14 21l5 5 9-11" fill="none" stroke="#7ee08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fp: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="13" r="6" fill="#0c2428"/><path d="M8 35c0-8 5-13 12-13s12 5 12 13z" fill="#0c2428"/><path d="M8 9l12-5 12 5-12 5z" fill="#e2a92b" stroke="#0c2428" stroke-width="1.5"/></svg>',
    end: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 20h18M22 12l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  function turnPicker(S, ask) {
    const byKey = {}; ask.options.forEach(o => byKey[o.key] = o);
    const cell = ci => {
      const c = S.cities[ci], C = CL.CITIES[ci], o = byKey['w' + ci], full = c.workers.length >= S.n + 1, pay = c.workers.length === S.n;
      return '<button class="act ' + C.color + (o ? ' on' : ' off') + '"' + (o ? ' data-k="' + o.key + '"' : ' disabled') + ' title="' + esc(o ? o.label : 'Indisponible') + '">' +
        '<img src="' + img.action(c.action) + '" alt=""><span class="an">' + CL.ACTION_NAMES[c.action] + '</span>' +
        '<span class="aw">' + c.workers.map(w => dot(S.players[w].color)).join('') + (full ? ' complet' : pay ? ' · 1 crédit' : '') + '</span></button>';
    };
    const grid = [0, 1, 2].map(r => cell(CL.CITIES.findIndex(c => c.row === r && c.col === 0)) + cell(CL.CITIES.findIndex(c => c.row === r && c.col === 1))).join('');
    const wb = byKey.wb;
    const board = '<button class="act board' + (wb ? ' on' : ' off') + '"' + (wb ? ' data-k="wb"' : ' disabled') + ' title="1 crédit + 2 bonus différents">' + ICON.board + '<span class="an">Plateau perso</span><span class="aw">1 crédit + 2 bonus</span></button>';
    const free = ask.options.filter(o => !o.key.startsWith('w') && o.key !== 'end').map(o => {
      const ic = o.key === 'fv' ? ICON.fv : o.key === 'fp' ? ICON.fp : '<img src="' + img.disco(o.id) + '" alt="">';
      return '<button class="free" data-k="' + esc(o.key) + '" title="' + esc(o.label) + '">' + ic + '<span>' + esc(o.label.replace(/^Action gratuite : /, '')) + '</span></button>';
    }).join('');
    const end = byKey.end ? '<button class="free endturn" data-k="end">' + ICON.end + '<span>Fin du tour</span></button>' : '';
    return '<div class="turnpick">' + (wb || ask.options.some(o => /^w\d/.test(o.key)) ? '<div class="minimap">' + grid + '</div><div class="side">' + board + '</div>' : '') +
      (free || end ? '<div class="frees">' + (free ? '<div class="fl">Actions gratuites</div>' : '') + free + end + '</div>' : '') + '</div>';
  }
  function renderDecision() {
    const S = G.S, ask = G.ask, el = $('#decision');
    if (!ask) { el.innerHTML = '<div class="q">Partie terminée.</div><div class="opts"><button class="primary" id="again">Nouvelle partie</button></div>'; $('#again').onclick = () => { store.del(SAVE); showSetup(); }; return; }
    const p = S.players[ask.pid];
    if (p.bot) { el.innerHTML = '<div class="q">' + dot(p.color) + ' ' + esc(p.name) + ' réfléchit…</div><div class="muted" style="color:#c9d4d6">' + esc(ask.text) + '</div>'; return; }
    el.innerHTML = '<div class="q">' + dot(p.color) + ' ' + esc(p.name) + ' — ' + esc(ask.text) + '</div><div class="opts">' +
      (ask.type === 'turn' ? turnPicker(S, ask) : ask.options.map((o, i) => {
        const minor = ['done', 'no', 'end'].includes(o.key);
        if (ask.type === 'combo') {
          const c = S.combos[o.i];
          return '<button data-k="' + esc(o.key) + '" class="combo" aria-label="' + esc(o.label) + '"><img src="' + img.start(c.start) + '" alt=""><img src="' + img.fund(c.fund) + '" alt=""><img class="tile" src="' + img.train(c.train) + '" alt=""></button>';
        }
        const im = optImage(ask, o);
        return '<button data-k="' + esc(o.key) + '" class="' + (minor ? 'minor' : '') + '">' + (im ? '<img src="' + im + '" alt="">' : '') + '<span>' + esc(o.label) + '</span></button>';
      }).join('')) + '</div>';
    el.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
  }

  showSetup();
})();
