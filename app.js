/* Cold Light — interface (sur cet écran, solo contre bots). */
(function () {
  const $ = s => document.querySelector(s);
  const t = s => CL.t(s);
  const decadeLabel = d => CL_I18N.lang === 'fr' ? 'Années ' + d : t('décennie').replace('{d}', d);
  const COLORS = ['blue', 'green', 'red', 'yellow'], COLOR_NAMES = { blue: 'Bleu', green: 'Vert', red: 'Rouge', yellow: 'Jaune' };
  const SAVE = 'coldlight-save';
  let G = null, botTimer = null; window.CL_DEBUG = () => G;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dot = c => '<span class="dot ' + c + '"></span>';

  // ---------- Accueil ----------
  const LANG = 'coldlight-lang';
  function applyLang(l) {
    CL.setLang(l); store.set(LANG, l); document.documentElement.lang = l; document.querySelectorAll('.flag').forEach(b => { b.classList.toggle('on', b.dataset.lang === l); b.setAttribute('aria-pressed', b.dataset.lang === l); });
    document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
    seats.forEach((s, i) => { if (/^(Joueur|Player|Spieler) \d$/.test(s.name)) s.name = t('Joueur') + ' ' + (i + 1); });
    renderSeats();
  }
  const BOT_NAMES = ['Camarade Calculette', 'Agent Double-Clic', 'Professeur Atomix', 'Spoutnik Junior', 'Docteur Microfilm', 'Babouchka Binaire', 'Capitaine Rideau-de-Fer', 'Lady Transistor', 'Igor Algorithme', 'Mister Bunker', 'Madame Fission', 'Baron von Brevet', 'Sergent Sputnik', 'Comtesse Cryptée', 'Oncle Uranium', 'Mademoiselle Morse', 'Général Gamma', 'Herr Doktor Bip-Bip'];
  const botName = () => { const free = BOT_NAMES.filter(n => !seats.some(s => s.name === n)); return free[Math.floor(Math.random() * free.length)] || 'Bot'; };
  let seats = [{ name: 'Joueur 1', bot: '', color: 'blue' }]; seats.push({ name: botName(), bot: 'expert', color: 'green' });
  let pickColor = -1;
  const PAWNC = { blue: '#2f6fd6', green: '#2f9a3e', red: '#d23b3b', yellow: '#e0b21c' };
  function renderSeats() {
    $('#seats').innerHTML = seats.map((s, i) => '<div class="seat" style="--sc:' + PAWNC[s.color] + '"><button type="button" class="band" data-i="' + i + '" title="' + esc(t('Changer de couleur')) + '" aria-label="' + esc(t('Changer de couleur')) + '"><svg viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="6" r="4.5" fill="#fff" stroke="#0c2428" stroke-width="1.5"/><path d="M2 23l2-9c1-3 3-4 6-4s5 1 6 4l2 9z" fill="#fff" stroke="#0c2428" stroke-width="1.5"/></svg></button>' +
      '<div class="fields"><input type="text" aria-label="' + esc(t('Joueur') + ' ' + (i + 1)) + '" data-i="' + i + '" value="' + esc(s.name) + '">' +
      (pickColor === i ? '<div class="palette">' + COLORS.map(c => { const taken = seats.some((o, j) => j !== i && o.color === c); return '<button type="button" data-i="' + i + '" data-c="' + c + '" class="' + (taken ? 'taken' : '') + (s.color === c ? ' cur' : '') + '" style="background:' + PAWNC[c] + '" aria-label="' + c + '"' + (taken ? ' disabled' : '') + '></button>'; }).join('') + '</div>' : '') + '<div class="who" role="group"><button type="button" data-i="' + i + '" data-v="" class="' + (!s.bot ? 'on' : '') + '">' + esc(t('Humain')) + '</button><button type="button" data-i="' + i + '" data-v="expert" class="' + (s.bot ? 'on' : '') + '">' + esc(t('Bot')) + '</button>' +
      '</div></div></div>').join('');
    $('#seats').querySelectorAll('input').forEach(el => el.oninput = () => seats[el.dataset.i].name = el.value);
    $('#seats').querySelectorAll('.band').forEach(el => el.onclick = () => { pickColor = pickColor === +el.dataset.i ? -1 : +el.dataset.i; renderSeats(); });
    $('#seats').querySelectorAll('.palette button').forEach(el => el.onclick = () => { seats[el.dataset.i].color = el.dataset.c; pickColor = -1; renderSeats(); });
    $('#seats').querySelectorAll('.who button').forEach(el => el.onclick = () => { const s = seats[el.dataset.i]; s.bot = el.dataset.v; if (s.bot && /^(Joueur|Player|Spieler) \d$/.test(s.name)) s.name = botName(); renderSeats(); });
    $('#seat-count').textContent = seats.length + ' / 4';
    $('#add-seat').disabled = seats.length >= 4; $('#rem-seat').disabled = seats.length <= 2;
    $('#add-seat').title = t('+ Ajouter un joueur'); $('#rem-seat').title = t('− Retirer');
    document.querySelectorAll('#fifth-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === $('#fifth').value));
    document.querySelectorAll('#univ-seg button').forEach(b => b.classList.toggle('on', !!b.dataset.v === $('#first-game').checked));
  }
  document.querySelectorAll('#fifth-seg button').forEach(b => b.onclick = () => { $('#fifth').value = b.dataset.v; renderSeats(); });
  document.querySelectorAll('#univ-seg button').forEach(b => b.onclick = () => { $('#first-game').checked = !!b.dataset.v; renderSeats(); });
  $('#add-seat').onclick = () => { if (seats.length < 4) { seats.push({ name: botName(), bot: 'expert', color: COLORS.find(c => !seats.some(s => s.color === c)) }); renderSeats(); } };
  $('#rem-seat').onclick = () => { if (seats.length > 2) { seats.pop(); renderSeats(); } };
  $('#start').onclick = () => {
    // Nom des bots retiré au sort à chaque lancement (sauf nom personnalisé)
    seats.filter(x => x.bot && (BOT_NAMES.includes(x.name) || /^Bot( \d)?$/.test(x.name))).forEach(x => { const old = x.name; x.name = ''; const free = BOT_NAMES.filter(n => n !== old && !seats.some(o => o.name === n)); x.name = free[Math.floor(Math.random() * free.length)] || old; });
    const cfg = { seed: Math.floor(Math.random() * 2 ** 31), players: seats.map((s, i) => ({ name: s.name || COLOR_NAMES[s.color], color: s.color, bot: s.bot || null })) };
    if ($('#fifth').value) cfg.fifthType = $('#fifth').value;
    if ($('#first-game').checked) cfg.firstGame = true;
    startGame(cfg, []);
  };
  $('#resume').onclick = () => { const s = store.get(SAVE); if (s) startGame(s.cfg, s.moves); };
  $('#btn-home').onclick = () => { clearTimeout(botTimer); if (G && G.online) CLOnline.leave(); G = null; showSetup(); };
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
    document.body.classList.add('home'); document.body.classList.remove('sub'); window.scrollTo(0, 0); $('#stats').classList.add('hidden'); $('#online').classList.add('hidden');
    $('#setup').classList.remove('hidden'); $('#game').classList.add('hidden'); $('#decision').classList.add('hidden'); $('#btn-undo').classList.add('hidden'); $('#hrecap').innerHTML = ''; oppView = null; $('#oppmodal').classList.add('hidden');
    $('#hdr-info').innerHTML = '';
    $('#resume').classList.toggle('hidden', !store.get(SAVE));
    renderSeats();
  }

  // ---------- Partie ----------
  function startGame(cfg, moves, online) {
    clearTimeout(botTimer);
    try { G = new CL.Game(cfg, moves); G.online = online || null; } catch (e) { alert(t('Sauvegarde illisible : ') + e.message); store.del(SAVE); return showSetup(); }
    document.body.classList.remove('home'); document.body.classList.remove('sub'); $('#stats').classList.add('hidden'); $('#online').classList.add('hidden');
    $('#setup').classList.add('hidden'); $('#game').classList.remove('hidden'); $('#decision').classList.remove('hidden'); 
    undoTrack();
    G.finalShown = !!G.S.over; G.decShown = G.S.log.filter(l => l.endDecade != null).length; G.seenPlace = G.S.lastPlace ? G.S.lastPlace.n : 0;
    render();
  }
  // Annuler : possible tant que le joueur humain n'a pas cliqué « Fin du tour »
  function undoTrack() {
    G.lastHuman = -1; G.lock = 0;
    const h = new CL.Game(G.cfg, []);
    G.moves.forEach((m, i) => { const a = h.ask; if (a && !G.cfg.players[a.pid].bot) { if (a.type === 'turn' && m === 'end') G.lock = i + 1; else G.lastHuman = i; } h.choose(m); });
  }
  function choose(key) {
    const a = G.ask, human = a && !G.cfg.players[a.pid].bot;
    G.choose(key);
    if (human) { if (a.type === 'turn' && key === 'end') G.lock = G.moves.length; else G.lastHuman = G.moves.length - 1; }
    if (G.online) { CLOnline.push(G.moves); return render(); }
    store.set(SAVE, { cfg: G.cfg, moves: G.moves });
    if (!G.ask && !G.online) { CLStats.record(G.S, G.cfg); store.del(SAVE); }
    render();
  }
  function scheduleBot() {
    clearTimeout(botTimer);
    if (!G || !G.ask || !$('#decmodal').classList.contains('hidden')) return;
    const p = G.cfg.players[G.ask.pid];
    if (!p.bot) return;
    if (G.online && !G.online.host) return;
    botTimer = setTimeout(() => { if (G && G.ask && G.cfg.players[G.ask.pid].bot) choose(CLBots.pick(G, p.bot)); }, G.ask.type === 'turn' ? 900 : 300);
  }

  // ---------- Images ----------
  const img = {
    disco: id => 'img/disco/' + id + '.webp', fund: id => 'img/fund/' + id + '.webp', dist: id => 'img/dist/' + id + '.webp', spy: id => 'img/spy/' + id + '.webp',
    univ: id => 'img/univ/' + id + '.webp', start: id => 'img/start/' + id + '.webp', impact: (id, b) => 'img/impact/' + id + (b ? 'b' : '') + '.webp',
    found: id => 'img/found/' + id + '.webp', action: a => 'img/action/' + a + '.webp', fs: t => 'img/fs/' + t + '.webp', train: (t, l1) => 'img/train/' + (l1 ? 'l' : 's') + t + '.webp',
  };
  const I = (src, cls, title) => '<img src="' + src + '" class="' + (cls || '') + '" data-zoom="' + src + '"' + (title ? ' data-cap="' + esc(title) + '" aria-label="' + esc(title) + '"' : '') + ' alt="">';
  document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z && z.isConnected && !z.closest('#decision')) { $('#zoom').innerHTML = '<img src="' + z.dataset.zoom + '">'; $('#zoom').classList.remove('hidden'); } });
  $('#zoom').onclick = () => $('#zoom').classList.add('hidden');
  document.addEventListener('click', e => { const b = e.target.closest('#players [data-k]'); if (b && G && G.ask) { e.stopPropagation(); hov.classList.add('hidden'); choose(b.dataset.k); } }, true);
  document.addEventListener('click', e => { const b = e.target.closest('#fund-row .pick[data-k], #disco-row .pick[data-k], #dist-row .pick[data-k]'); if (b && G && G.ask) { e.stopPropagation(); e.preventDefault(); hov.classList.add('hidden'); choose(b.dataset.k); } }, true);
  document.addEventListener('click', e => { const b = e.target.closest('#map .pick[data-k]'); if (b && G && G.ask) { e.stopPropagation(); e.preventDefault(); hov.classList.add('hidden'); choose(b.dataset.k); } }, true);
  const hov = document.createElement('div'); hov.id = 'hover'; hov.className = 'hidden'; document.body.appendChild(hov);
  document.addEventListener('mouseover', e => { if (matchMedia('(hover: none)').matches) return; const z = e.target.closest('[data-zoom],[data-tip]'); if (!z) return; if (!z.dataset.zoom) { hov.classList.remove('half'); hov.innerHTML = '<div class="cap sm">' + esc(z.dataset.tip) + '</div><div class="zclone ' + esc(z.dataset.tipc || '') + '">' + z.outerHTML + '</div>'; hov.classList.remove('hidden'); return; } hov.innerHTML = (z.dataset.cap ? '<div class="cap">' + esc(z.dataset.cap) + '</div>' : '') + '<img src="' + z.dataset.zoom + '" alt="">'; hov.classList.toggle('half', /img\/(fund|disco)\//.test(z.dataset.zoom)); hov.classList.remove('hidden'); });
  document.addEventListener('mouseout', e => { if (e.target.closest('[data-zoom],[data-tip]')) hov.classList.add('hidden'); });
  document.addEventListener('mousemove', e => { if (hov.classList.contains('hidden')) return; const w = hov.offsetWidth, h = hov.offsetHeight; let x = e.clientX + 18, y = e.clientY + 18; if (x + w > innerWidth - 8) x = e.clientX - w - 18; if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8); hov.style.left = x + 'px'; hov.style.top = y + 'px'; });

  // ---------- Rendu ----------
  function render() {
    if (typeof hov !== 'undefined') hov.classList.add('hidden'); // l'élément survolé peut disparaître sans mouseout
    const S = G.S, ask = G.ask;
    $('#btn-undo').classList.toggle('hidden', !!G.online || !(G.lastHuman >= G.lock));
    const pc = pid => S.players[pid].color;
    $('#hdr-info').innerHTML = '<span class="pill">' + decadeLabel(CL.DECADES[Math.min(S.decade, 2)]) + '</span> ' + (S.round ? '<span class="pill" title="' + esc(t('Tour de la décennie')) + '">' + t('Tour') + ' ' + S.round + '/6</span> ' : '') + '<span class="pill">' + t('Ordre :') + ' ' + S.order.map(pid => dot(pc(pid))).join(' ') + '</span>';
    // Rangées
    const RP = picks(), rp = (kind, id) => G.ask && G.ask.type === kind && RP['card' + id] ? ' pick" data-k="' + RP['card' + id].key : '';
    // Case vidée pendant le tour : elle garde sa place (les coûts ne bougent pas) jusqu'à la fin du tour
    const emptySlot = (src, cls, cost) => '<div class="slot empty" title="' + esc(t('Remplie à la fin du tour')) + '"><span class="cost">' + ICN.ap(cost) + '</span>' + I(src, cls, '') + '</div>';
    $('#fund-row').innerHTML = S.fundRow.map((id, i) => id == null ? emptySlot(img.fund(S.fundRow.find(x => x != null) || 1), 'fund', CL.FUND_ROW_COST[i + 5 - S.fundRow.length]) : '<div class="slot' + rp('pickFunding', id) + '"><span class="cost">' + ICN.ap(CL.FUND_ROW_COST[i + 5 - S.fundRow.length]) + '</span>' + I(img.fund(id), 'fund', CL.FUND[id].text) + '</div>').join('') + '<div class="muted small">' + t('pioche') + ' ' + S.fundDeck.length + '</div>';
    $('#disco-row').innerHTML = S.discoRow.map((id, i) => id == null ? emptySlot(img.disco(S.discoRow.find(x => x != null) || 1), 'card', CL.DISCO_ROW_COST[i]) : '<div class="slot' + rp('pickDisco', id) + '"><span class="cost">' + ICN.ap(CL.DISCO_ROW_COST[i]) + '</span>' + I(img.disco(id), 'card', DCAP(id)) + '</div>').join('') + '<div class="muted small">' + t('pioche') + ' ' + S.discoDeck.length + '</div>';
    $('#dist-row').innerHTML = S.distRow.map(id => '<div class="slot' + rp('distinction', 'D' + id) + '">' + I(img.dist(id), 'dist', CL.DIST[id].text) + '</div>').join('');
    // Plateau redessiné
    $('#map').innerHTML = mapHtml(S);
    fitMap(S);
    $('#tracks').innerHTML = tracksHtml(S);
    // Joueurs
    $('#hrecap').innerHTML = S.players.map((p, pid) => { return '<span class="hr' + (ask && ask.pid === pid ? ' on' : '') + '" style="--pc:' + PC[p.color] + '"><b>' + (S.over && S.winners.includes(pid) ? '🏆 ' : '') + esc(p.name) + '</b>' + ICN.vp(S.over ? S.scores[pid].total : p.vp) + ICN.k(p.k) + ICN.b(p.b) + ICN.c(p.c) + ICN.inf(p.inf) + ICN.w(p.workers) + ICN.s(p.students) + ICN.media(p.media) + '</span>'; }).join('');
    { const me = viewerPid(S), act = pid => ask && ask.pid === pid;
      $('#players').innerHTML = (S.over ? scoreHtml(S) : '') + '<div class="pmine">' + playerHtml(S, S.players[me], act(me)) + '</div><div class="popps"><div class="zl2">' + t('Adversaires') + '</div>' +
        S.order.filter(pid => pid !== me).map(pid => { const p = S.players[pid]; return '<button class="oppc' + (act(pid) ? ' on' : '') + '" data-opp="' + pid + '" style="--pc:' + PC[p.color] + '"><span class="on2">' + esc(p.name) + (p.bot ? ' <small>' + t('bot') + '</small>' : '') + (act(pid) ? ' <small class="turn">' + t('à jouer') + '</small>' : '') + '</span><span class="ov2">' + t('Voir le plateau') + ' ›</span></button>'; }).join('') + '</div>';
      if (oppView != null && oppView !== me) { $('#oppbody').innerHTML = playerHtml(S, S.players[oppView], act(oppView)); $('#oppmodal').classList.remove('hidden'); } else { oppView = null; $('#oppmodal').classList.add('hidden'); } }
    { const c = $('#players .pb .cpick') || $('#players .dpick'); if (c) { const r = c.getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight - 160) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    // Journal
    $('#log').innerHTML = S.log.slice(-150).reverse().map(l => '<div>' + (l.pid != null ? dot(pc(l.pid)) + ' ' : '') + esc(l.msg) + '</div>').join('');
    renderDecision();
    decadeSummary(S); lastMoveFx(S); finalModal(S);
    scheduleBot();
  }
  // Résumé du décompte de fin de décennie (on clique pour continuer)
  function decadeSummary(S) {
    const ends = S.log.map((l, i) => l.endDecade != null ? i : -1).filter(i => i >= 0);
    if (G.online || ends.length <= (G.decShown || 0)) return;
    const i0 = ends[ends.length - 1], d = S.log[i0].endDecade;
    let i1 = S.log.findIndex((l, i) => i > i0 && l.pid == null);
    if (i1 < 0) { if (!S.over) return; i1 = S.log.length; } // décompte pas encore terminé (choix de bonus en cours)
    const L = S.log.slice(i0 + 1, i1);
    const col = pid => { const p = S.players[pid], rows = L.filter(l => l.pid === pid); let tot = 0;
      const li = rows.map(l => { const m = l.msg.match(/^([+-]?\d+) (?:PV|VP|SP) \((.*)\)$/); if (m) { tot += +m[1]; return '<li><b class="' + (+m[1] < 0 ? 'neg' : '') + '">' + (+m[1] > 0 ? '+' + (+m[1]) : m[1]) + '</b> ' + esc(m[2]) + '</li>'; } return '<li class="muted">' + esc(l.msg) + '</li>'; }).join('');
      return '<div class="dcol" style="--pc:' + PC[p.color] + '"><h4>' + esc(p.name) + ' <span>' + (tot >= 0 ? '+' : '') + tot + ' ' + t('PV') + '</span></h4><ul>' + (li || '<li class="muted">—</li>') + '</ul><div class="dtot">' + t('Total') + ' : ' + S.players[pid].vp + ' ' + t('PV') + '</div></div>'; };
    $('#decbody').innerHTML = '<h3>' + esc(t('Décompte des années ') + CL.DECADES[d]) + '</h3><div class="dcols">' + S.order.map(col).join('') + '</div>';
    $('#decnext').textContent = S.over ? t('Voir le score final') : t('Passer aux années ') + CL.DECADES[d + 1];
    $('#decmodal').classList.remove('hidden');
  }
  $('#decnext').onclick = () => { $('#decmodal').classList.add('hidden'); if (G) { G.decShown = G.S.log.filter(l => l.endDecade != null).length; finalModal(G.S); scheduleBot(); } };
  // Action adverse : la ville jouée clignote aux couleurs du joueur + bandeau discret dans le récap
  function lastMoveFx(S) {
    const lp = S.lastPlace; if (!lp || lp.n === G.seenPlace) return;
    G.seenPlace = lp.n;
    if (lp.pid === viewerPid(S)) return;
    const city = $('#map .city[data-ci="' + lp.ci + '"]'); if (city) { city.style.setProperty('--lc', PC[S.players[lp.pid].color]); city.classList.add('lastplay'); }
    const lines = []; for (let i = S.log.length - 1; i >= 0 && lines.length < 7; i--) { const l = S.log[i]; if (l.pid !== lp.pid) break; lines.unshift(l.msg); }
    const tst = $('#toast'); tst.innerHTML = '<b style="color:' + PC[S.players[lp.pid].color] + '">' + esc(S.players[lp.pid].name) + '</b> ' + lines.map(esc).join(' · ');
    tst.classList.remove('hidden'); clearTimeout(tst._t); tst._t = setTimeout(() => tst.classList.add('hidden'), 8000);
  }
  // Icônes du jeu (SVG) avec nombre
  const MEEPLE = 'M2.6 24.9 L2.6 25.5 L2.3 25.8 L2.3 26.5 L2.0 26.6 L2.0 28.9 L2.3 29.1 L2.3 29.8 L2.6 29.9 L2.6 30.3 L2.9 30.6 L2.9 31.0 L4.2 32.2 L4.5 32.2 L4.8 32.6 L5.5 32.6 L5.7 32.8 L6.3 32.8 L6.6 33.1 L11.2 33.1 L11.4 33.4 L13.8 33.4 L14.1 33.7 L14.5 33.7 L15.2 34.4 L15.2 36.0 L14.9 36.3 L14.9 37.0 L14.6 37.2 L14.6 37.5 L14.3 37.8 L14.3 38.2 L14.0 38.4 L14.0 38.8 L13.7 38.9 L13.7 39.3 L13.4 39.6 L13.4 40.0 L13.1 40.2 L13.1 40.5 L12.8 40.8 L12.8 41.2 L12.2 41.7 L12.2 42.0 L11.9 42.3 L11.9 42.7 L11.6 42.9 L11.6 43.2 L11.0 43.8 L11.0 44.2 L10.7 44.4 L10.7 44.8 L10.4 44.9 L10.4 45.3 L10.1 45.6 L10.1 46.0 L9.5 46.4 L9.5 46.8 L9.2 47.1 L9.2 47.5 L8.9 47.7 L8.9 48.0 L8.6 48.3 L8.6 48.7 L8.3 48.9 L8.3 49.2 L8.0 49.4 L8.0 49.8 L7.7 50.1 L7.7 50.5 L7.4 50.7 L7.4 51.0 L7.1 51.3 L7.1 51.7 L6.8 51.9 L6.8 52.2 L6.5 52.4 L6.5 52.8 L6.2 53.1 L6.2 53.8 L5.9 53.9 L5.9 54.3 L5.6 54.6 L5.6 55.2 L5.3 55.4 L5.3 56.2 L5.0 56.4 L5.0 57.3 L4.7 57.6 L4.7 61.0 L5.4 61.6 L5.8 61.6 L5.9 61.9 L22.9 61.9 L23.1 61.6 L23.5 61.6 L25.1 60.0 L25.1 59.7 L25.6 59.2 L25.6 58.8 L26.2 58.2 L26.2 57.9 L26.6 57.7 L26.6 57.3 L27.1 56.8 L27.1 56.4 L27.4 56.2 L27.4 55.8 L28.1 55.2 L28.1 54.9 L28.3 54.7 L28.3 54.3 L28.9 53.8 L28.9 53.4 L29.6 52.8 L29.6 52.4 L30.1 52.0 L30.1 51.6 L31.4 50.2 L32.5 50.2 L33.8 51.6 L33.8 52.0 L34.4 52.4 L34.4 52.8 L35.0 53.4 L35.0 53.8 L35.6 54.3 L35.6 54.7 L35.9 54.9 L35.9 55.2 L36.5 55.8 L36.5 56.2 L36.8 56.4 L36.8 56.8 L37.1 56.9 L37.1 57.3 L37.7 57.9 L37.7 58.2 L38.3 58.8 L38.3 59.2 L38.6 59.4 L38.6 59.8 L40.4 61.6 L40.8 61.6 L41.0 61.9 L58.1 61.9 L58.2 61.6 L58.5 61.6 L59.2 61.0 L59.2 57.9 L58.9 57.7 L58.9 56.7 L58.6 56.5 L58.6 55.4 L58.3 55.2 L58.3 54.9 L58.1 54.7 L58.1 53.9 L57.7 53.8 L57.7 53.1 L57.4 52.8 L57.4 52.4 L57.1 52.2 L57.1 51.9 L56.8 51.7 L56.8 51.3 L56.6 51.0 L56.6 50.7 L56.2 50.5 L56.2 50.1 L55.9 49.8 L55.9 49.4 L55.6 49.2 L55.6 48.9 L55.3 48.7 L55.3 48.3 L55.1 48.0 L55.1 47.7 L54.7 47.5 L54.7 47.1 L54.4 46.8 L54.4 46.4 L53.8 46.0 L53.8 45.6 L53.6 45.3 L53.6 44.9 L53.2 44.8 L53.2 44.4 L52.6 43.8 L52.6 43.4 L52.3 43.2 L52.3 42.9 L52.1 42.7 L52.1 42.3 L51.7 42.0 L51.7 41.7 L51.1 41.2 L51.1 40.8 L50.8 40.5 L50.8 40.2 L50.6 40.0 L50.6 39.6 L50.2 39.3 L50.2 38.9 L49.9 38.8 L49.9 38.4 L49.6 38.2 L49.6 37.8 L49.3 37.5 L49.3 37.2 L49.1 37.0 L49.1 36.3 L48.7 36.0 L48.7 34.4 L49.4 33.7 L49.8 33.7 L50.1 33.4 L52.5 33.4 L52.8 33.1 L57.3 33.1 L57.6 32.8 L58.2 32.8 L58.4 32.6 L59.2 32.6 L59.4 32.2 L59.8 32.2 L61.1 31.0 L61.1 30.6 L61.3 30.3 L61.3 29.9 L61.6 29.8 L61.6 29.1 L61.9 28.9 L61.9 26.3 L61.6 26.2 L61.6 25.4 L61.3 25.2 L61.3 24.9 L60.7 24.3 L60.7 23.9 L58.8 22.1 L58.4 22.1 L57.7 21.2 L57.3 21.2 L56.8 20.6 L56.4 20.6 L56.2 20.3 L55.8 20.3 L55.5 20.0 L55.2 20.0 L55.0 19.7 L54.6 19.7 L54.3 19.4 L53.9 19.4 L53.8 19.1 L53.4 19.1 L53.2 18.8 L52.8 18.8 L52.5 18.5 L52.2 18.5 L52.0 18.2 L51.3 18.2 L51.0 17.9 L50.7 17.9 L50.5 17.6 L49.8 17.6 L49.5 17.3 L49.2 17.3 L49.0 17.0 L48.3 17.0 L48.0 16.7 L47.4 16.7 L47.2 16.4 L46.4 16.4 L46.2 16.1 L45.6 16.1 L45.3 15.8 L44.7 15.8 L44.5 15.5 L43.8 15.5 L43.5 15.2 L42.9 15.2 L42.7 14.9 L41.9 14.9 L41.6 14.5 L41.6 11.7 L41.2 11.5 L41.2 9.9 L40.9 9.7 L40.9 8.7 L40.6 8.5 L40.6 7.8 L40.3 7.5 L40.3 6.9 L39.7 6.3 L39.7 5.9 L39.4 5.8 L39.4 5.4 L37.5 3.5 L37.2 3.5 L36.7 2.9 L35.9 2.9 L35.8 2.6 L35.4 2.6 L35.2 2.3 L33.9 2.3 L33.7 2.0 L30.2 2.0 L30.0 2.3 L28.8 2.3 L28.5 2.6 L28.2 2.6 L28.0 2.9 L27.3 2.9 L26.8 3.5 L26.4 3.5 L24.5 5.4 L24.5 5.8 L24.2 5.9 L24.2 6.3 L23.6 6.9 L23.6 7.5 L23.3 7.8 L23.3 8.5 L23.0 8.7 L23.0 9.7 L22.7 9.9 L22.7 11.5 L22.4 11.7 L22.4 14.5 L22.0 14.9 L21.3 14.9 L21.0 15.2 L20.4 15.2 L20.2 15.5 L19.4 15.5 L19.2 15.8 L18.6 15.8 L18.3 16.1 L17.7 16.1 L17.5 16.4 L16.8 16.4 L16.5 16.7 L15.9 16.7 L15.7 17.0 L14.9 17.0 L14.8 17.3 L14.4 17.3 L14.2 17.6 L13.4 17.6 L13.2 17.9 L12.9 17.9 L12.7 18.2 L11.9 18.2 L11.8 18.5 L11.4 18.5 L11.2 18.8 L10.8 18.8 L10.5 19.1 L10.2 19.1 L10.0 19.4 L9.6 19.4 L9.3 19.7 L8.9 19.7 L8.8 20.0 L8.4 20.0 L8.2 20.3 L7.8 20.3 L7.5 20.6 L7.2 20.6 L6.7 21.2 L6.3 21.2 L5.5 22.1 L5.1 22.1 L3.5 23.7 L3.5 24.0Z';
  const ICN = {
    ap: n => '<svg class="ic ap" viewBox="0 0 30 40" aria-label="' + n + ' point' + (n > 1 ? 's' : '') + ' d\'action"><path d="M4 8v24c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5V8" fill="#1d2422" stroke="#f6eedd" stroke-width="1.5"/><ellipse cx="15" cy="8" rx="11" ry="4.5" fill="#3a4441" stroke="#f6eedd" stroke-width="1.5"/><text x="15" y="29" text-anchor="middle" class="r">' + n + '</text></svg>',
    k: (n, cost) => '<svg class="ic" viewBox="0 0 40 40"><image href="img/ico/knowledge.webp" x="1" y="0" width="38" height="40" preserveAspectRatio="xMidYMid meet"/><text x="20" y="27" text-anchor="middle" ' + (cost ? ' class="r"' : '') + '>' + n + '</text></svg>',
    b: n => '<svg class="ic" viewBox="0 0 40 40"><image href="img/ico/blueprint.webp" x="3" y="2" width="34" height="34" preserveAspectRatio="xMidYMid meet"/><text x="20" y="27" text-anchor="middle">' + n + '</text></svg>',
    c: n => '<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#e0a04a" stroke="#0c2428" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="none" stroke="#f6d39b" stroke-width="2"/><text x="20" y="26" text-anchor="middle">' + n + '</text></svg>',
    inf: n => '<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f6eedd" stroke="#0c2428" stroke-width="1.5"/><image href="img/ico/influence.webp" x="8" y="6" width="24" height="28" preserveAspectRatio="xMidYMid meet"/><text x="20" y="27" text-anchor="middle">' + n + '</text></svg>',
    vp: n => '<svg class="ic star" viewBox="-20 -20 40 40"><polygon points="' + Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 13 : 19, a = i * Math.PI / 8; return (r * Math.sin(a)).toFixed(1) + ',' + (-r * Math.cos(a)).toFixed(1); }).join(' ') + '" fill="#e2a92b" stroke="#0c2428" stroke-width="1.6"/><text x="0" y="6" text-anchor="middle">' + n + '</text></svg>',
    w: n => '<svg class="ic" viewBox="0 0 40 40"><rect x="11" y="6" width="18" height="28" rx="9" ry="4" fill="#1d2422" stroke="#f6eedd" stroke-width="1.5"/><text x="20" y="25" text-anchor="middle" class="w">' + n + '</text></svg>',
    s: n => '<svg class="ic" viewBox="0 0 40 40"><path transform="translate(3 3) scale(.53)" d="' + MEEPLE + '" fill="#1d2422" stroke="#f6eedd" stroke-width="2.5"/><text x="20" y="29" text-anchor="middle" class="w">' + n + '</text></svg>',
    not: n => '<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f6eedd" stroke="#0c2428" stroke-width="1.5"/><image href="img/ico/notoriety.webp" x="8" y="6" width="24" height="28" preserveAspectRatio="xMidYMid meet"/><text x="20" y="27" text-anchor="middle">' + n + '</text></svg>',
    media: n => '<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f6eedd" stroke="#0c2428" stroke-width="1.5"/><image href="img/ico/media.webp" x="8" y="6" width="24" height="28" preserveAspectRatio="xMidYMid meet"/><text x="20" y="27" text-anchor="middle">' + n + '</text></svg>',
  };
  // Coûts : valeur négative → nombre positif écrit en rouge dans l'icône de la ressource
  for (const key of Object.keys(ICN)) { const f = ICN[key]; ICN[key] = (n, ...r) => {
    const neg = (typeof n === 'number' && n < 0) || (typeof n === 'string' && /^[-−]\d/.test(n));
    if (!neg) return f(n, ...r);
    const out = f(String(n).replace(/^[-−]/, ''), ...r), i = out.lastIndexOf('<text ');
    return out.slice(0, i) + out.slice(i).replace(/ class="[^"]*"/, '').replace('<text ', '<text class="r" ');
  }; }
  // Positions sur le plateau perso (repère 1600 × 898)
  const PB = { W: 1600, H: 848,
    not: [[873, 766], [930, 766], [1035, 766], [1091, 766], [1196, 766], [1246, 766], [1347, 766], [1438, 766], [1530, 766]],
    inf: { x: 1482, y: [630, 577, 512, 450, 385, 325, 262] },
    cellX: [85, 217, 347, 478], cellY: [260, 407, 555], cellS: 116,
    build: { fs: [[820, 645], [938, 645], [1068, 645]], iu: [[938, 545], [1068, 545]], obs: [[1068, 450], [1215, 450]], cc: [[1215, 345], [1348, 345]], found: [[1348, 250]] },
    students: [[62, 790], [168, 790], [272, 790], [376, 790], [482, 790], [588, 790]],
    train: [553, 122], dist: [830, 320], fundMarker: [1203, 125], patentMarker: [1360, 592],
    tabs: [130, 395, 668, 935, 1200, 1466], disco: [135, 410, 665, 935, 1200, 1460] };
  const at = (x, y, w, h) => 'left:' + (x / PB.W * 100).toFixed(2) + '%;top:' + (y / PB.H * 100).toFixed(2) + '%;' + (w ? 'width:' + (w / PB.W * 100).toFixed(2) + '%;' : '') + (h ? 'height:' + (h / PB.H * 100).toFixed(2) + '%;' : '');

  // ---------- Pions (SVG) ----------
  const PC = { blue: '#2f6fd6', green: '#2f9a3e', red: '#d23b3b', yellow: '#e0b21c' };
  const pawn = {
    worker: c => '<svg class="pw" viewBox="0 0 20 24" aria-hidden="true"><ellipse cx="10" cy="19" rx="8" ry="4" fill="#0006"/><path d="M2 6v12c0 2.2 3.6 4 8 4s8-1.8 8-4V6" fill="' + PC[c] + '" stroke="#0c2428" stroke-width="1.5"/><ellipse cx="10" cy="6" rx="8" ry="4" fill="' + PC[c] + '" stroke="#0c2428" stroke-width="1.5"/><ellipse cx="9" cy="5" rx="4" ry="1.6" fill="#fff6"/></svg>',
    student: c => '<svg class="pw st" viewBox="0 0 64 64" aria-hidden="true"><path d="' + MEEPLE + '" fill="' + PC[c] + '" stroke="#0c2428" stroke-width="3.5"/></svg>',
    disc: c => '<svg class="pw dc" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11" r="8" fill="#0006"/><circle cx="10" cy="9" r="8" fill="' + PC[c] + '" stroke="#0c2428" stroke-width="1.5"/><circle cx="8" cy="7" r="3" fill="#fff5"/></svg>',
    // Pions bâtiment : silhouettes du jeu teintées à la couleur du joueur (img/bld)
    build: (c, b) => '<img class="pw bd ' + b + '" src="img/bld/' + b + '_' + c + '.webp" alt="">',
    train: c => '<svg class="pw tr" viewBox="0 0 34 22" aria-hidden="true"><path d="M3 15V7h4V3h6v4h9l6 4v4z" fill="' + PC[c] + '" stroke="#0c2428" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="17" r="3.2" fill="#0c2428"/><circle cx="18" cy="17" r="3.2" fill="#0c2428"/><circle cx="26" cy="17" r="2.6" fill="#0c2428"/></svg>',
  };
  const resIcon = (k, n) => ICN[k] ? ICN[k](n) : '';
  const BLD_SHORT = { get iu() { return CL.BUILD.iu.name; }, get obs() { return CL.BUILD.obs.name; }, get cc() { return CL.BUILD.cc.name; }, get found() { return CL.BUILD.found.name; } };


  // ---------- Effets des universités (icône + texte au survol) ----------
  const DEAN = (cls) => '<svg class="deanm' + (cls ? ' ' + cls : '') + '" viewBox="0 0 64 64" role="img" aria-label="' + t('Doyen') + '"><path d="' + MEEPLE + '" fill="#0c2428" stroke="#e2a92b" stroke-width="2"/><text x="32" y="36" text-anchor="middle">' + t('Doyen') + '</text></svg>';
  const GLYPH = (txt, cls) => '<span class="ug' + (cls ? ' ' + cls : '') + '">' + txt + '</span>';
  function effIcon(e, u) {
    if (e == null) return '';
    if (typeof e === 'object') return Object.entries(e).map(([k, n]) => k === 'train' ? '<span class="ug tr">' + pawn.train('yellow') + '<i>' + n + '</i></span>' : resIcon(k, n) || GLYPH(n + ' ' + k)).join('');
    if (e === 'anyBonus') return GLYPH('?', 'q');
    if (e === 'twoDifferentBonuses') return GLYPH('?≠?', 'q');
    if (e === 'deanUniversityBonus') return DEAN('sm');
    if (e === 'sameBonusTwiceOpponentsOnce') return GLYPH('?×2', 'q');
    if (/^anyAction/.test(e)) return ICN.ap(1);
    if (e === 'foundationTokenAtSetup') return u && u.token ? '<img class="ugi" src="' + img.found(u.token) + '" alt="">' : GLYPH('Fnd');
    if (e === 'captureSpyWithKnowledge') return '<span class="ug sp">' + ICN.k('X') + ICN.s('') + '</span>';
    if (e === 'cairoToken') return '<img class="ugi" src="img/cairo/1.webp" alt="">';
    if (e === 'loseVp2OrPayCredit1') return '<span class="ug sp">' + ICN.vp(-2) + '/' + ICN.c(-1) + '</span>';
    if (e === 'takeBackWorker') return ICN.w('↺');
    return GLYPH('★');
  }
  function effText(e, u) {
    if (e == null) return t('aucun bonus');
    if (typeof e === 'object') return Object.entries(e).map(([k, n]) => (n > 0 ? '+' : '') + n + ' ' + (k === 'train' ? t('déplacement du train') : k === 'vp' ? t('PV') : (CL.RES_NAMES[k] || k))).join(', ');
    return ({ anyBonus: t('1 bonus au choix parmi les 6'), twoDifferentBonuses: t('2 bonus différents au choix'), deanUniversityBonus: t('le bonus d\'activation de l\'université du Doyen'),
      sameBonusTwiceOpponentsOnce: t('choisir 1 bonus : tu le gagnes 2 fois, les adversaires 1 fois'), 'anyAction:1': t('une action au choix avec 1 point d\'action'),
      foundationTokenAtSetup: (u && u.token && CL.FOUND[u.token] ? t('jeton Foundation') + ' : ' + CL.FOUND[u.token].text : t('jeton Foundation')), captureSpyWithKnowledge: t('dépenser X savoir pour capturer un espion de niveau X'),
      cairoToken: t('révéler le 1er jeton du Caire et gagner son bonus'), loseVp2OrPayCredit1: t('perdre 2 PV ou payer 1 crédit'), takeBackWorker: t('reprendre un ouvrier') })[e] || String(e);
  }
  const PROF_IC = '<svg class="profic" viewBox="0 0 64 64" aria-hidden="true"><path transform="translate(8 14) scale(.75)" d="' + MEEPLE + '" fill="#0c2428"/><path d="M14 9 32 1l18 8-18 8z" fill="#0c2428" stroke="#f3d79b" stroke-width="2"/><path d="M47 10v9" stroke="#0c2428" stroke-width="3"/></svg>';
  const CC_IC = '<img class="ccic" src="img/bld/cc_black.webp" alt="">';
  function univTip(u, ud) {
    const cost = c => c ? ' (' + t('coût') + ' ' + effText(c).replace(/\+/g, '') + ')' : '';
    return [ud.name,
      t('Activation') + ' : ' + effText(ud.activation, u),
      ...(ud.slots[4] ? [t('Emplacement') + ' 4 : ' + effText(ud.slots[4], u)] : []),
      t('Emplacement') + ' 5 : ' + effText(ud.slots[5], u),
      t('Emplacement') + ' 6 : ' + effText(ud.slots[6], u),
      t('Professeur') + ' ×' + ud.professor.mult + cost(ud.professor.cost) + (ud.professor.bonus ? ' : ' + effText(ud.professor.bonus, u) : ''),
      t('Centre de conférence') + ' ×' + ud.conference.mult + cost(ud.conference.cost) + (ud.conference.bonus ? ' : ' + effText(ud.conference.bonus, u) : '')].join('\n');
  }
  // Choix cliquables sur le plateau (emplacements de construction)
  let oppView = null, lastHuman = null;
  function viewerPid(S) {
    const a = G && G.ask;
    if (G.online) return a && G.online.mine.includes(a.pid) ? a.pid : G.online.mine[0];
    if (a && !G.cfg.players[a.pid].bot) lastHuman = a.pid;
    if (lastHuman != null && S.players[lastHuman]) return lastHuman;
    const h = S.order.find(pid => !G.cfg.players[pid].bot); return h != null ? h : S.order[0];
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('#players [data-opp]'); if (o) { oppView = +o.dataset.opp; if (G && G.S) render(); return; }
    if (e.target.closest('#oppclose') || e.target.id === 'oppmodal') { oppView = null; $('#oppmodal').classList.add('hidden'); }
  });
  document.addEventListener('click', e => {
    const n = e.target.closest('#map .un[data-univ]');
    if (n && G && G.S) { const ci = +n.dataset.univ, u = G.S.univ[ci], ud = CL.UNIV[u.id], L = univTip(u, ud).split('\n');
      $('#univbody').innerHTML = '<h3>' + esc(L[0]) + '</h3><div class="uprow"><img src="' + img.univ(u.id) + '" alt=""><ul>' + L.slice(1).map(l => { const i = l.indexOf(' : '); return '<li>' + (i > 0 ? '<b>' + esc(l.slice(0, i)) + '</b> ' + esc(l.slice(i + 3)) : esc(l)) + '</li>'; }).join('') + '</ul></div>';
      $('#univpop').classList.remove('hidden'); return; }
    if (e.target.closest('#univclose') || e.target.id === 'univpop') $('#univpop').classList.add('hidden');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#univpop').classList.add('hidden'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && oppView != null) { oppView = null; $('#oppmodal').classList.add('hidden'); } });
  function picks() {
    const a = G && G.ask, P = {};
    if (!a || !['buildSpot', 'turn', 'cell', 'pickSpy', 'spyK', 'discoSlot', 'pickDisco', 'pickFunding', 'student', 'takeBack', 'train', 'validate', 'promote', 'distinction', 'marker', 'pickBuild', 'penicillin', 'anyAction', 'spaceSuit'].includes(a.type)) return P;
    const p = G.cfg.players[a.pid]; if (p.bot || (G.online && !G.online.mine.includes(a.pid))) return P;
    if (a.type === 'train') { const pos = G.S.players[a.pid].train.pos; a.options.forEach(o => { const n = +o.key.slice(1); if (n > 0) P['t' + (((pos + n) % 12) + 12) % 12] = o; }); return P; }
    if (a.type === 'takeBack') { a.options.forEach(o => { P['tb' + o.ci] = o; }); return P; }
    if (a.type === 'validate') { a.options.forEach(o => { if (o.i != null) P['v' + o.i] = o; }); return P; }
    if (a.type === 'promote') { a.options.forEach(o => { if (o.ci != null) P['pr' + o.ci] = o; }); return P; }
    if (a.type === 'distinction') { a.options.forEach(o => { P['card' + 'D' + o.dist] = o; }); return P; }
    if (a.type === 'marker') { a.options.forEach(o => { P['m' + o.ci] = o; }); return P; }
    if (a.type === 'pickBuild' || a.type === 'penicillin') { a.options.forEach(o => { if (o.key !== 'done') P['b_' + o.key] = o; }); return P; }
    if (a.type === 'anyAction') { a.options.forEach(o => { P['act_' + o.key] = o; }); return P; }
    if (a.type === 'spaceSuit') { a.options.forEach(o => { P['su' + o.ci] = o; }); return P; }
    if (a.type === 'pickDisco' || a.type === 'pickFunding') { a.options.forEach(o => { if (o.id != null && /^[df]/.test(o.key)) P['card' + o.id] = o; }); return P; }
    if (a.type === 'student') { a.options.forEach(o => { if (o.ci != null) P['u' + o.ci + '_' + o.s] = o; }); return P; }
    if (a.type === 'discoSlot') { a.options.forEach(o => { P['d' + o.i] = o; }); return P; }
    if (a.type === 'cell') { a.options.forEach(o => { P['cell' + o.i + o.j] = o; }); return P; }
    if (a.type === 'pickSpy' || a.type === 'spyK') { a.options.forEach(o => { if (o.sp) P['s' + o.sp.n] = o; }); return P; }
    if (a.type === 'turn') { a.options.forEach(o => { const m = /^w(\d)$/.exec(o.key); if (m) P['w' + m[1]] = o; if (o.key === 'wb') P.board = o; }); return P; }
    a.options.forEach(o => { if (o.b === 'fs') P['f' + o.row + o.side] = o.key; else P['c' + o.ci + '_' + o.b] = o.key; });
    return P;
  }
  function cityHtml(S, ci) {
    const PK = picks();
    const c = S.cities[ci], C = CL.CITIES[ci], u = S.univ[ci], ud = CL.UNIV[u.id], tile = CL.IMPACT[c.impact], pc = pid => S.players[pid].color;
    const cap = S.n + 1;
    const pw = PK['w' + ci], me = pw && G.ask.pid, C0 = CL.CITIES[ci];
    const power = pw ? Math.max(...[x => x.row === C0.row, x => x.col === C0.col].map(f => S.cities.reduce((n, cc, i) => n + (f(CL.CITIES[i]) ? cc.workers.filter(w => w === me).length : 0), 1))) + (c.build.cc != null ? 1 : 0) : 0;
    const workers = Array.from({ length: cap }, (_, i) => { if (c.workers[i] != null) { const tb = PK['tb' + ci]; return tb && G.ask && c.workers[i] === G.ask.pid && i === c.workers.lastIndexOf(G.ask.pid) ? '<span class="wpick pick" data-k="' + tb.key + '" title="' + esc(tb.label) + '">' + pawn.worker(pc(c.workers[i])) + '</span>' : pawn.worker(pc(c.workers[i])); } const pay = i === cap - 1, nxt = pw && i === c.workers.length;
      return '<span class="ws' + (pay ? ' pay' : '') + (nxt ? ' pick" data-k="' + pw.key : '') + '" data-tip="' + esc(nxt ? pw.label + ' · ' + t('Puissance') + ' ' + power + (c.build.cc != null ? ' (' + t('dont +1 Centre de conférence') + ')' : '') + ' ' + t('avant Influence') : pay ? '1 ' + t('crédit') : t('Emplacement d\'ouvrier')) + '">' + (nxt ? '<b>' + power + '</b>' : '') + (pay ? '<i class="wcost">' + ICN.c(-1) + '</i>' : '') + '</span>'; }).join('');
    const spies = C.spySlots.map(n => { const s = c.spies[n], k = PK['s' + n]; return s === 'X' ? '<span class="spy x" title="' + t('Emplacement bloqué') + '">✕</span>' : s == null ? '<span class="spy e">' + n + '</span>' : k ? '<span class="spyw pick" data-k="' + k.key + '" title="' + esc(k.label) + '"><img class="spy" src="' + img.spy(s) + '" alt=""><small class="paytag">' + k.cost + '</small></span>' : '<img class="spy" src="' + img.spy(s) + '" data-zoom="' + img.spy(s) + '" title="' + t('Espion niveau ') + CL.SPY[s].level + '" alt="">'; }).join('');
    const blds = ['iu', 'obs', 'cc', 'found'].map(b => '<span class="bs' + (PK['c' + ci + '_' + b] ? ' pick" data-k="' + PK['c' + ci + '_' + b] : '') + '" data-tip="' + esc(BLD_SHORT[b] + ' — ' + (c.build[b] != null ? t('construit par') + ' ' + S.players[c.build[b]].name : b === 'found' && c.foundToken ? CL.FOUND[c.foundToken].text : t('libre'))) + '">' + (c.build[b] != null ? pawn.build(pc(c.build[b]), b) : (b === 'found' && c.foundToken ? '<img src="' + img.found(c.foundToken) + '" data-zoom="' + img.found(c.foundToken) + '" title="' + esc(CL.FOUND[c.foundToken].text) + '" alt="">' : '<img class="bghost" src="img/bld/' + b + '_black.webp" alt="">')) + '</span>').join('');
    const markers = Array.from({ length: S.n === 2 ? 1 : 2 }, (_, i) => c.markers[i] != null ? pawn.disc(pc(c.markers[i])) : i === c.markers.length && PK['m' + ci] ? '<span class="hole r pick" data-k="' + PK['m' + ci].key + '" title="' + esc(t('Placer ton marqueur ici (+1 Impact)')) + '"></span>' : '<span class="hole r"></span>').join('');
    const slot = (who, lab, cls, eff, tip) => { const k = PK['u' + ci + '_' + lab] || (who != null && G.ask && who === G.ask.pid && /^\d$/.test(lab) && PK['pr' + ci]) || null; return '<span class="us ' + (cls || '') + (eff ? ' fx' : '') + (k ? ' pick' : '') + '"' + (k ? ' data-k="' + k.key + '"' : '') + ' data-tip="' + esc((k ? (k.key[0] === 'p' ? t('Promouvoir en professeur') : t('Placer un étudiant ici')) + ' · ' : '') + (tip || lab)) + '" data-tipc="city ' + C.color + '">' + (who != null ? pawn.student(pc(who)) + (/^\d$/.test(lab) ? pbadge(+lab) : '') : '<b>' + lab + '</b>' + (eff ? '<span class="ue">' + eff + '</span>' : '')) + '</span>'; };
    const pslot = (who, mult, icon, eff, tip) => '<span class="usw"><small class="mlt">×' + mult + '</small><span class="us pr' + (eff ? ' fx' : '') + '" data-tip="' + esc(tip) + '" data-tipc="city ' + C.color + '">' + (who != null ? pawn.student(pc(who)) : '<span class="pic">' + icon + '</span>' + (eff ? '<span class="ue">' + eff + '</span>' : '')) + '</span></span>';
    const sTip = n => { const who = u.slots[n];
      let tx = t('Emplacement Impact') + ' ' + n + ' — ' + t('pose de l\'étudiant') + ' : ' + (ud.slots[n] ? effText(ud.slots[n], u) : t('aucun bonus')) + '. ' + t('Promotion : l\'étudiant devient professeur (action gratuite) dès que son joueur a au moins {n} d\'Impact dans cette ville.').replace('{n}', n);
      if (who != null) { const im = CL.impact(S, who, ci); tx += ' ' + S.players[who].name + ' : ' + im + '/' + n + (im >= n ? ' — ' + t('promotion possible') : ''); }
      return tx; };
    const pbadge = n => { const who = u.slots[n]; if (who == null) return ''; const im = CL.impact(S, who, ci); return '<i class="pbad' + (im >= n ? ' ok' : '') + '">' + (im >= n ? '↑' : im + '/' + n) + '</i>'; };
    const pTip = (lab, o) => lab + ' ×' + o.mult + (o.cost ? ' (' + t('coût') + ' ' + effText(o.cost).replace(/\+/g, '') + ')' : '') + (o.bonus ? ' : ' + effText(o.bonus, u) : '');
    const imp = S.players.map(p => '<span class="iv" style="--pc:' + PC[p.color] + '">' + CL.impact(S, p.id, ci) + '</span>').join('');
    return '<div class="city ' + C.color + '" data-ci="' + ci + '">' +
      '<div class="ch' + (pw ? ' can' : '') + (PK['act_' + c.action] ? ' pick" data-k="' + PK['act_' + c.action].key : '') + '"><img src="' + img.action(c.action) + '" alt=""><span class="cn">' + CL.ACTION_NAMES[c.action] + '</span><span class="wk" title="' + t('Ouvriers') + '">' + workers + '</span><span class="mk2">' + markers + '</span></div>' +
      '<div class="cgrid">' +
        '<div class="zone sz"><div class="zl">' + t('Espions') + '</div><div class="sp">' + spies + '</div></div>' +
        '<div class="zone iz" title="' + esc(tile.decade + ' : ' + CL.t('Impact ') + tile.threshold + '+ → ' + CL.t('Notoriété') + ' ×' + tile.multiplier + ' · ' + tile.endgame.threshold + '+ → ' + tile.endgame.vp + ' ' + CL.t('PV')) + '"><img src="' + img.impact(c.impact, c.impactFlipped) + '" data-zoom="' + img.impact(c.impact, c.impactFlipped) + '" alt=""><div class="ivs">' + imp + '</div></div>' +
        '<div class="zone bz"><div class="zl">' + t('Bâtiments') + '</div><div class="bl">' + blds + '</div></div>' +
        '<div class="zone uz' + (PK['su' + ci] ? ' pick" data-k="' + PK['su' + ci].key + '" title="' + esc(t('Gagner le bonus de cette université')) : '') + '"><div class="uh"><span class="un" data-univ="' + ci + '" title="' + esc(t('Voir le récapitulatif')) + '">' + esc(ud.name) + '</span>' + 
          '</div>' +
          '<div class="ur">' + '<span class="slab" data-tip="' + esc(t('Les cases 4, 5 et 6 indiquent l\'Impact dont tu as besoin dans cette ville pour promouvoir ton étudiant en professeur.')) + '">' + t('Impact') + '<br>' + t('→ prof') + '</span>' + slot(u.slots[4], '4', '', ud.slots[4] ? effIcon(ud.slots[4], u) : '', sTip(4)) + slot(u.slots[5], '5', '', effIcon(ud.slots[5], u), sTip(5)) + slot(u.slots[6], '6', '', effIcon(ud.slots[6], u), sTip(6)) +
          '<span class="sep"></span>' +
          pslot(u.prof, ud.professor.mult, PROF_IC, effIcon(ud.professor.cost ? Object.fromEntries(Object.entries(ud.professor.cost).map(([k, n]) => [k, -n])) : ud.professor.bonus, u), pTip(t('Professeur'), ud.professor)) +
          pslot(u.cc, ud.conference.mult, CC_IC, effIcon(ud.conference.cost ? Object.fromEntries(Object.entries(ud.conference.cost).map(([k, n]) => [k, -n])) : ud.conference.bonus, u), pTip(t('Centre de conférence'), ud.conference)) +
          '<img class="dt" src="' + img.dist(u.dist) + '" data-zoom="' + img.dist(u.dist) + '" data-cap="' + esc(CL.DIST[u.dist].text) + '" alt="">' +
          (S.dean === ci ? '<span class="deanw">' + DEAN() + '</span>' : '') + '<span class="uicon-w" data-tip="' + esc(t('Activation') + ' : ' + effText(ud.activation, u)) + '"><img class="uicon" src="img/uact/' + u.id + '.webp" alt=""></span>' +
          '</div></div>' +
      '</div></div>';
  }
  // Voie ferrée : SVG 240 × 960 ; Ouest x=48, Est x=192 ; arrêts haut/bas de chaque ville
  let RH = 260, TOT = 3 * RH; const RX = [48, 192], ROWY = r => RH * r;
  function stopXY(i) { const ci = CL.TRAIN[i], C = CL.CITIES[ci]; const high = (C.col === 0) ? i % 2 === 1 : i % 2 === 0; return [RX[C.col], ROWY(C.row) + Math.round(high ? RH * .19 : RH * .81)]; }
  function railHtml(S) {
    const pts = Array.from({ length: 12 }, (_, i) => stopXY(i));
    let d = 'M' + pts[0].join(' ');
    for (let i = 1; i < 12; i++) d += ' L' + pts[i].join(' ');
    d += ' L' + pts[0].join(' ');
    let g = '<path d="' + d + '" fill="none" stroke="#0c2428" stroke-width="9" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#b9a67f" stroke-width="5" stroke-dasharray="2 7" stroke-linejoin="round"/>';
    // flèches de sens
    for (let i = 0; i < 12; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % 12]; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      if (CL.TRAIN[i] !== CL.TRAIN[(i + 1) % 12]) g += '<path d="M-6 -6L4 0L-6 6" transform="translate(' + mx + ' ' + my + ') rotate(' + a + ')" fill="none" stroke="#e0662a" stroke-width="3"/>'; }
    // Field Stations et ressources au milieu de chaque tronçon de ville
    for (let r = 0; r < 3; r++) {
      const f = S.fs[r], tile = CL.D.fieldstations.tiles.find(t => t.id === f.tile), y = ROWY(r) + RH / 2;
      g += '<rect x="78" y="' + (y - 34) + '" width="84" height="68" rx="6" fill="#dfe7e3" stroke="#0c2428" stroke-width="2"/>';
      g += '<text x="120" y="' + (y - 18) + '" text-anchor="middle" class="fst">Field Station</text>';
      g += '<foreignObject x="102" y="' + (y - 14) + '" width="36" height="36"><div xmlns="http://www.w3.org/1999/xhtml" class="fo">' + resIcon(Object.keys(tile.bonus)[0], 1) + '</div></foreignObject>';
      const PK = picks();
      ['W', 'E'].forEach((side, k) => { let first = true; f.slots[side].forEach((o, j, arr) => {
        const yy = y - 2 + j * 22 - (arr.length - 1) * 11;
        g += '<foreignObject x="' + (k ? 140 : 80) + '" y="' + (yy - 9) + '" width="20" height="22"><div xmlns="http://www.w3.org/1999/xhtml" class="fo">' + (o != null ? pawn.build(S.players[o].color, 'fs') : (PK['f' + r + side] && first ? (first = false, '<span class="hole sq pick" data-k="' + PK['f' + r + side] + '"></span>') : '<span class="hole sq"></span>')) + '</div></foreignObject>';
      }); });
      [0, 1].forEach(col => { const ci = CL.CITIES.findIndex(c => c.row === r && c.col === col), seg = CL.CITIES[ci].seg; const x = col ? 212.5 : 2.5;
        g += '<foreignObject x="' + x + '" y="' + (y - 36) + '" width="27" height="72"><div xmlns="http://www.w3.org/1999/xhtml" class="fo col">' + Object.entries(seg).map(([k, n]) => resIcon(k, n)).join('') + '</div></foreignObject>'; });
    }
    // arrêts
    const TP = picks();
    pts.forEach(([x, y], i) => { const tk = TP['t' + i]; g += '<circle cx="' + x + '" cy="' + y + '" r="14" fill="#f6eedd" stroke="#0c2428" stroke-width="2.5"' + (tk ? ' class="pick tstop" data-k="' + tk.key + '"><title>' + esc(tk.label) + '</title></circle>' : '/>') + '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" class="stn">' + (i + 1) + '</text>'; });
    // départ
    g += '<path d="M92 ' + (TOT - 17) + ' L' + pts[0][0] + ' ' + (pts[0][1] + 14) + '" stroke="#0c2428" stroke-width="3" stroke-dasharray="5 5" fill="none"/><rect x="92" y="' + (TOT - 28) + '" width="56" height="23" rx="4" fill="#0c2428"/><text x="120" y="' + (TOT - 11) + '" text-anchor="middle" class="stw">' + t('Départ') + '</text>';
    // trains
    const at = {}; S.players.forEach(p => { const k = p.train.pos; (at[k] = at[k] || []).push(p); });
    for (const k in at) at[k].forEach((p, j) => {
      const n = at[k].length; let x, y;
      if (+k < 0) { x = 120 + (j - (n - 1) / 2) * 30; y = TOT - 66; }
      else { const [sx, sy] = stopXY(+k), west = CL.CITIES[CL.TRAIN[+k]].col === 0; x = sx + (west ? 34 : -34); y = sy + (j - (n - 1) / 2) * 22; }
      g += '<foreignObject x="' + (x - 17) + '" y="' + (y - 11) + '" width="34" height="22"><div xmlns="http://www.w3.org/1999/xhtml" class="fo" title="' + t('Train de ') + esc(p.name) + ' (Impact ' + CL.trainImpact(p) + ')">' + pawn.train(p.color) + '</div></foreignObject>'; });
    return '<svg class="railsvg" viewBox="0 0 240 ' + TOT + '" style="height:' + TOT + 'px" aria-label="Voie ferrée">' + g + '</svg>';
  }
  // Hauteur des rangées de villes = contenu le plus haut (recalculée à chaque rendu et au redimensionnement)
  function fitMap(S) {
    const grid = document.querySelector('#map .mapgrid'); if (!grid || grid.offsetParent === null) return;
    if (matchMedia('(max-width: 900px)').matches) return;
    const rail = grid.querySelector('.rail2'); if (rail) rail.style.display = 'none';
    grid.style.gridTemplateRows = 'repeat(3, auto)';
    document.querySelectorAll('#map .city').forEach(c => c.style.height = 'auto');
    const need = Math.ceil(Math.max(...[...document.querySelectorAll('#map .cw, #map .ce')].map(e => e.offsetHeight)));
    document.querySelectorAll('#map .city').forEach(c => c.style.height = ''); if (rail) rail.style.display = '';
    if (Math.abs(need - RH) > 1) { RH = need; TOT = 3 * RH; $('#map').innerHTML = mapHtml(S); }
    else grid.style.gridTemplateRows = 'repeat(3,' + RH + 'px)';
  }
  window.addEventListener('resize', () => { clearTimeout(fitMap.t); fitMap.t = setTimeout(() => { if (G && G.S) fitMap(G.S); }, 150); });
  function mapHtml(S) {
    const at = (r, c) => cityHtml(S, CL.CITIES.findIndex(x => x.row === r && x.col === c));
    return '<div class="mapgrid" style="grid-template-rows:repeat(3,' + RH + 'px)">' + [0, 1, 2].map(r => '<div class="cw">' + at(r, 0) + '</div>' + (r === 0 ? '<div class="rail2">' + railHtml(S) + '</div>' : '') + '<div class="ce">' + at(r, 1) + '</div>').join('') + '</div>';
  }
  function tracksHtml(S) {
    const pc = pid => S.players[pid].color;
    const media = [0, 1, 2, 3, 4, 5].map(i => '<div class="ms' + ([2, 3, 4].includes(i) ? ' dec' : '') + (i - 2 === S.decade ? ' now' : '') + '"><span>' + [t('Départ'), '1', '1950', '1960', '1970', '5'][i] + '</span><div>' + S.players.filter(p => p.media === i).sort((a, b) => a.mediaStamp - b.mediaStamp).map(p => pawn.disc(p.color)).join('') + '</div></div>').join('');
    const order = S.order.map((pid, i) => '<span class="ord">' + (i + 1) + ' ' + pawn.disc(pc(pid)) + '</span>').join('');
    return '<div class="trk"><div class="tl2">' + t('Ordre du tour') + '</div><div class="ords">' + order + '</div></div>' +
      '<div class="trk"><div class="tl2">' + ICN.media('') + ' ' + t('Piste Média') + '</div><div class="media"><div class="ms mo" data-tip="' + esc(t('Reculer sous la case Départ : −2 PV')) + '"><span>◀</span><div>' + ICN.vp(-2) + '</div></div>' + media + '<div class="ms mo" data-tip="' + esc(t('Avancer au-delà de la dernière case : +2 PV')) + '"><span>▶</span><div>' + ICN.vp(2) + '</div></div></div></div>';
  }

  // Brevets qui remplacent une zone du plateau perso : on recouvre la zone imprimée par la nouvelle (coordonnées du plateau 1600×848)
  function boardMods(p) {
    const has = id => p.disco.includes(id); if (!has(2) && !has(3) && !has(6)) return '';
    const BG = '#f2f2f2', F = 'font-family="Arial Black,Arial,sans-serif" font-weight="900"';
    const star = (cx, cy, r, n, fs) => '<polygon points="' + Array.from({ length: 16 }, (_, i) => { const rr = i % 2 ? r * .7 : r, a = i * Math.PI / 8; return (cx + rr * Math.sin(a)).toFixed(1) + ',' + (cy - rr * Math.cos(a)).toFixed(1); }).join(' ') + '" fill="#e2a92b" stroke="#0c2428" stroke-width="2"/><text x="' + cx + '" y="' + (cy + fs * .36) + '" text-anchor="middle" font-size="' + fs + '" ' + F + ' fill="#0c2428">' + n + '</text>';
    const patch = (x, y, w, h, name) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + BG + '"><title>' + esc(name) + '</title></rect>';
    const mark = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="none" stroke="#e07a2e" stroke-width="3" stroke-dasharray="7 5"/>';
    let g = '';
    if (has(3)) { // Composite Materials : barème des Projets gouvernementaux différents
      g += patch(1282, 66, 214, 80, 'Composite Materials') + star(1377, 106, 36, '', 1) +
        '<text x="1389" y="119" text-anchor="middle" font-size="31" ' + F + ' fill="#0c2428" textLength="200" lengthAdjust="spacingAndGlyphs">1-3-6-10-15-21</text>' + mark(1280, 64, 218, 84);
    }
    if (has(2)) { // Laser : piste d'Influence
      g += patch(1494, 190, 76, 70, 'Laser') + '<text x="1503" y="226" font-size="30" ' + F + ' fill="#0c2428">+</text>' + star(1544, 217, 21, '2', 22);
      g += patch(1505, 230, 72, 66, 'Laser') + star(1541, 263, 30, '4', 34);
      g += patch(1528, 613, 60, 36, 'Laser') + '<text x="1522" y="645" font-size="24" ' + F + ' fill="#0c2428">+1</text><circle cx="1570" cy="636" r="15" fill="#f6eedd" stroke="#0c2428" stroke-width="1.5"/><image href="img/ico/influence.webp" x="1560" y="624" width="20" height="24" preserveAspectRatio="xMidYMid meet"/>';
      g += mark(1497, 186, 92, 470);
    }
    if (has(6)) { // Color Television : piste de Notoriété (plus de coût en savoir) et +2 PV au-delà
      [[963, 1004], [1123, 1163], [1277, 1318], [1375, 1412], [1463, 1505]].forEach(([a, b]) => g += patch(a, 742, b - a, 54, 'Color Television'));
      g += patch(1526, 698, 64, 41, 'Color Television') + '<text x="1527" y="733" font-size="30" ' + F + ' fill="#0c2428">+</text>' + star(1567, 722, 20, '2', 22);
      g += mark(845, 696, 750, 108);
    }
    return '<svg class="pbmods" viewBox="0 0 1600 848" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
  }

  function playerHtml(S, p, active) {
    const tile = p.train.tile ? (p.train.level1 ? CL.TRAIN_L1 : CL.TRAIN_START)[p.train.tile] : null;
    let ov = boardMods(p);
    ov += '<span class="mk ' + p.color + '" style="' + at(...PB.not[p.notIdx]) + '" title="' + t('Notoriété') + ' ' + CL.notLevel(p) + '"></span>';
    ov += '<span class="mk ' + p.color + '" style="' + at(PB.inf.x, PB.inf.y[p.inf]) + '" title="' + t('Influence') + ' ' + p.inf + '"></span>';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (p.cell[i][j] != null) ov += '<img class="ov spy" src="' + img.spy(p.cell[i][j]) + '" data-zoom="' + img.spy(p.cell[i][j]) + '" style="' + at(PB.cellX[j], PB.cellY[i], PB.cellS, PB.cellS) + '" alt="">';
    { const PKc = picks(); if (G.ask && G.ask.type === 'cell' && G.ask.pid === p.id) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const o = PKc['cell' + i + j]; if (o) ov += '<span class="cpick" data-k="' + o.key + '" title="' + esc(o.label) + '" style="' + at(PB.cellX[j], PB.cellY[i], PB.cellS, PB.cellS) + '"></span>'; } }
    { const BP = G.ask && (G.ask.type === 'pickBuild' || G.ask.type === 'penicillin') && G.ask.pid === p.id ? picks() : {}; for (const b of CL.BUILD_KEYS) { const o = BP['b_' + b], xy = PB.build[b][p.built[b]]; if (o && xy) ov += '<span class="cpick bpk" data-k="' + o.key + '" title="' + esc(o.label) + '" style="' + at(xy[0], xy[1], 96, 96) + '"></span>'; } }
    for (const b of CL.BUILD_KEYS) PB.build[b].forEach((xy, i) => { if (i >= p.built[b]) ov += '<img class="bpiece" src="img/bld/' + b + '_' + p.color + '.webp" style="' + at(xy[0], xy[1], 78, 78) + '" title="' + CL.BUILD[b].name + ' (' + t('pas encore construit') + ')" alt="">'; });
    PB.students.forEach((xy, i) => { if (i < 6 - p.students) ov += '<span class="gone" style="' + at(xy[0], xy[1], 96, 110) + '"></span>'; });
    if (tile) ov += '<img class="ov" src="' + img.train(p.train.tile, p.train.level1) + '" data-zoom="' + img.train(p.train.tile, p.train.level1) + '" style="' + at(PB.train[0], PB.train[1], 175, 125) + '" alt="">';
    p.distinctions.forEach((d, i) => ov += '<img class="ov" src="' + img.dist(d) + '" data-zoom="' + img.dist(d) + '" data-cap="' + esc(CL.DIST[d].text) + '" style="' + at(PB.dist[0] + i * 26, PB.dist[1] + i * 22, 200, 104) + '" alt="">');
    if (!p.fundMarker) ov += '<span class="mk big ' + p.color + '" style="' + at(...PB.fundMarker) + '" title="' + t('Marqueur Projet gouvernemental') + '"></span>';
    if (!p.patentMarker) ov += '<span class="mk big ' + p.color + '" style="' + at(...PB.patentMarker) + '" title="' + t('Marqueur Brevet') + '"></span>';
    const VP = G.ask && G.ask.type === 'validate' && G.ask.pid === p.id ? picks() : {};
    const byType = {}; p.fundings.forEach(f => (byType[CL.FUND[f.id].type] = byType[CL.FUND[f.id].type] || []).push(f));
    const tabs = CL.FUND_TYPES.map(t => '<div class="tabcol">' + (byType[t] || []).map(f => { const vk = G.ask && G.ask.pid === p.id && VP['v' + p.fundings.indexOf(f)]; return '<div class="fc' + (vk ? ' vpick" data-k="' + vk.key : '') + '">' + I(img.fund(f.id), '', CL.FUND[f.id].text) + (f.v ? '<span class="ok">✓</span>' : '') + '</div>'; }).join('') + '</div>').join('');
    const LINK = [null, ICN.inf(1), '<svg class="ic lk tr2" viewBox="0 0 52 24" aria-label="' + t('Avancer le train de 1') + '"><path d="M2 17V9h5V4h7v5h10l7 5v3z" fill="' + PC[p.color] + '" stroke="#0c2428" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="19" r="3.2" fill="#0c2428"/><circle cx="19" cy="19" r="3.2" fill="#0c2428"/><circle cx="27" cy="19" r="2.6" fill="#0c2428"/><path d="M34 5l7 7-7 7M42 5l7 7-7 7" fill="none" stroke="#2fb04a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', ICN.media(''), ICN.vp(3)];
    const act = {}; if (G.ask && G.ask.type === 'turn' && G.ask.pid === p.id && !p.bot) G.ask.options.forEach(o => { if (/^f[do]\d/.test(o.key)) act[o.id] = o.key; });
    const DP = G.ask && G.ask.type === 'discoSlot' && G.ask.pid === p.id ? picks() : {};
    const discos = p.disco.map((id, i) => '<div class="ds">' + (id != null && act[id] ? '<button class="cardbtn" data-k="' + act[id] + '" title="' + esc(t('Activer « ') + CL.DISCO[id].name + (CL_I18N.lang === 'fr' ? ' »' : CL_I18N.lang === 'de' ? '“' : '”')) + '"><img src="' + img.disco(id) + '" data-zoom="' + img.disco(id) + '" data-cap="' + esc(DCAP(id)) + '" alt=""><span class="go">' + ICON.tap + '</span></button>' : id == null ? (DP['d' + i] ? '<button class="dpick" data-k="' + DP['d' + i].key + '" title="' + esc(DP['d' + i].label) + '">' + ICN.k(CL.DISCO_SLOT_COST[i], true) + '<span>' + t('Poser ici') + '</span></button>' : '<span class="dcost" title="' + t('Coût : ') + CL.DISCO_SLOT_COST[i] + ' ' + t('savoir') + '">' + ICN.k(CL.DISCO_SLOT_COST[i], true) + '</span>') : I(img.disco(id), (p.used[id] || p.tapped[id]) ? 'used' : '', DCAP(id))) +
      (i < 5 && LINK[i] ? '<span class="link' + (i === 2 ? ' wide' : '') + '" title="' + esc(t('Bonus de connexion') + ' ' + (i + 1) + '–' + (i + 2) + ' : ' + [t('aucun'), '+1 Influence', t('avancer le train de 1'), t('Média +1'), '+3 ' + t('PV')][i]) + '">' + LINK[i] + '</span>' : '') + '</div>').join('');
    return '<div class="pb ' + p.color + (active ? ' active' : '') + '">' +
      '<div class="pbhead"><span class="nm">' + esc(p.name) + (p.bot ? ' <small>' + t('bot') + '</small>' : '') + (active ? ' <small class="turn">' + t('à jouer') + '</small>' : '') + '</span>' +
      (() => { const same = Math.max(0, ...Object.values(p.fundings.filter(x => x.v).reduce((m, x) => (m[CL.FUND[x.id].type] = (m[CL.FUND[x.id].type] || 0) + 1, m), {}))), nd = p.disco.filter(x => x != null).length;
        const chip = (done, n, max, lab, tip) => '<span class="mchip' + (done ? ' done' : '') + '" data-tip="' + esc(tip) + '" style="--pc:' + PC[p.color] + '"><i></i>' + lab + ' ' + (done ? '✓' : Math.min(n, max) + '/' + max) + '</span>';
        return '<span class="mchips">' + chip(p.fundMarker, same, 3, t('Marqueur Projet'), t('Marqueur Projet gouvernemental : quand tu as validé 3 Projets gouvernementaux du même type (même couleur), tu le places dans une ville : +1 d\'Impact dans cette ville jusqu\'à la fin de la partie.')) +
          chip(p.patentMarker, nd, 4, t('Marqueur Brevet'), t('Marqueur Brevet : quand tu as 4 Brevets, tu le places dans une ville : +1 d\'Impact dans cette ville jusqu\'à la fin de la partie. Il partage les emplacements avec le marqueur Projet gouvernemental.')) + '</span>'; })() +
      '</div>' +
      '<div class="tabs">' + tabs + '</div>' +
      (() => { const PB2 = picks().board, mine = PB2 && G.ask.pid === p.id; return '<div class="board' + (mine ? ' pick" data-k="wb" title="' + esc(t('1 crédit + 2 bonus')) : '') + '"><img src="img/pboard_' + p.color + '.webp" alt="' + t('Plateau de ') + esc(p.name) + '">' + ov + (mine ? '<span class="picklab">' + t('Poser un ouvrier ici') + ' · ' + t('1 crédit + 2 bonus') + '</span>' : '') + '</div>'; })() +
      '<div class="dslots">' + discos + '</div></div>';
  }
  function scoreHtml(S) {
    const rows = ['pendant', 'professeurs', 'distinctions', 'impact', 'ressources', 'financements', 'total'];
    const names = { pendant: t('PV en cours de partie'), professeurs: t('Professeurs'), distinctions: t('Distinctions'), impact: t('Tuiles Impact'), ressources: t('Ressources'), financements: t('Projets gouvernementaux non validés'), total: t('Total') };
    return '<div class="panel"><div class="label">' + t('Score final') + '</div><table class="score"><tr><th></th>' + S.players.map(p => '<th>' + dot(p.color) + '</th>').join('') + '</tr>' +
      rows.map(r => '<tr><td>' + names[r] + '</td>' + S.scores.map(s => '<td>' + (r === 'total' ? '<b>' + s[r] + '</b>' : s[r]) + '</td>').join('') + '</tr>').join('') +
      '</table><p><b>' + S.winners.map(w => esc(S.players[w].name)).join(t(' et ')) + '</b> ' + (S.winners.length > 1 ? t('gagnent !') : t('gagne !')) + '</p></div>';
  }
  // Score final : grande fenêtre avec les icônes du jeu
  function finalModal(S) {
    if (!S.over || G.finalShown || !$('#decmodal').classList.contains('hidden')) return;
    G.finalShown = true;
    const imgI = src => '<img class="fsi" src="' + src + '" alt="">';
    const R = [
      ['pendant', ICN.vp(''), t('PV en cours de partie')],
      ['professeurs', '<span class="fsi">' + PROF_IC + '</span>', t('Professeurs')],
      ['distinctions', imgI(img.dist(1)), t('Distinctions')],
      ['impact', imgI(img.impact(1, true)), t('Tuiles Impact (fin de partie)')],
      ['ressources', ICN.k('') + ICN.b('') + ICN.c(''), t('Ressources restantes (1 PV / 4 savoir)')],
      ['financements', imgI('img/ico/funding.webp'), t('Projets gouvernementaux non validés (−2 PV chacun)')],
    ];
    const best = Math.max(...S.scores.map(x => x.total));
    const head = '<tr><th></th>' + S.players.map((p, i) => '<th class="' + (S.winners.includes(i) ? 'win' : '') + '" style="--pc:' + PC[p.color] + '">' + (S.winners.includes(i) ? '🏆 ' : '') + esc(p.name) + '</th>').join('') + '</tr>';
    const body = R.map(([k, ic, lab]) => '<tr><td class="fl"><span class="fic">' + ic + '</span>' + esc(lab) + '</td>' + S.scores.map(x => '<td class="' + (x[k] < 0 ? 'neg' : '') + '">' + (x[k] > 0 ? x[k] : x[k] < 0 ? x[k] : '–') + '</td>').join('') + '</tr>').join('');
    const tot = '<tr class="tot"><td class="fl"><span class="fic">' + ICN.vp('') + '</span>' + t('Total') + '</td>' + S.scores.map(x => '<td class="' + (x.total === best ? 'best' : '') + '">' + x.total + '</td>').join('') + '</tr>';
    $('#decbody').innerHTML = '<h3>' + t('Score final') + '</h3><p class="fwin">' + S.winners.map(w => '<b style="color:' + PC[S.players[w].color] + '">' + esc(S.players[w].name) + '</b>').join(t(' et ')) + ' ' + (S.winners.length > 1 ? t('gagnent !') : t('gagne !')) + '</p><table class="fscore">' + head + body + tot + '</table>';
    $('#decnext').textContent = t('Voir le plateau');
    $('#decmodal').classList.remove('hidden');
  }
  function DCAP(id) { const d = CL.DISCO[id]; return (d.immediate ? '⚡ ' + d.immediate + ' · ' : '') + (d.effect || ''); }
  function optCap(ask, o) {
    const D = DCAP;
    switch (ask.type) {
      case 'pickDisco': case 'startDisco': return o.id ? D(o.id) : null;
      case 'pickFunding': return o.id ? CL.FUND[o.id].text : null;
      case 'distinction': return CL.DIST[o.dist].text;
      case 'startFound': return CL.FOUND[o.id].text;
      case 'validate': { const f = G.S.players[ask.pid].fundings[o.i]; return f ? CL.FUND[f.id].text : null; }
    }
    return null;
  }
  function optImage(ask, o) {
    const S = G.S;
    switch (ask.type) {
      case 'pickDisco': case 'startDisco': return o.id ? img.disco(o.id) : null;
      case 'radio': return o.tile ? img.fs(o.tile) : null;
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
    tap: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M30 12a12 12 0 1 0 3 10" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M24 6l8 6-9 4z" fill="#fff"/></svg>',
    end: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 20h18M22 12l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  function turnPicker(S, ask) {
    const byKey = {}; ask.options.forEach(o => byKey[o.key] = o);
    const cell = ci => {
      const c = S.cities[ci], C = CL.CITIES[ci], o = byKey['w' + ci], full = c.workers.length >= S.n + 1, pay = c.workers.length === S.n;
      return '<button class="act ' + C.color + (o ? ' on' : ' off') + '"' + (o ? ' data-k="' + o.key + '"' : ' disabled') + ' title="' + esc(o ? o.label : 'Indisponible') + '">' +
        '<img src="' + img.action(c.action) + '" alt=""><span class="an">' + CL.ACTION_NAMES[c.action] + '</span>' +
        '<span class="aw">' + c.workers.map(w => dot(S.players[w].color)).join('') + (full ? ' ' + t('complet') : pay ? ' · 1 ' + t('crédit') : '') + '</span></button>';
    };
    const grid = [0, 1, 2].map(r => cell(CL.CITIES.findIndex(c => c.row === r && c.col === 0)) + cell(CL.CITIES.findIndex(c => c.row === r && c.col === 1))).join('');
    const wb = byKey.wb;
    const board = '<button class="act board' + (wb ? ' on' : ' off') + '"' + (wb ? ' data-k="wb"' : ' disabled') + ' title="' + t('1 crédit + 2 bonus') + '">' + ICON.board + '<span class="an">' + t('Plateau perso') + '</span><span class="aw">' + t('1 crédit + 2 bonus') + '</span></button>';
    const free = ask.options.filter(o => !o.key.startsWith('w') && o.key !== 'end').map(o => {
      const ic = o.key === 'fv' ? ICON.fv : o.key === 'fp' ? ICON.fp : '<img src="' + img.disco(o.id) + '" alt="">';
      return '<button class="free" data-k="' + esc(o.key) + '" title="' + esc(o.label) + '">' + ic + '<span>' + esc(o.label.replace(/^[^:]*: /, '')) + '</span></button>';
    }).join('');
    const end = byKey.end ? '<button class="free endturn" data-k="end">' + ICON.end + '<span>' + t('Fin du tour') + '</span></button>' : '';
    const hint = (wb || ask.options.some(o => /^w\d/.test(o.key))) ? '<div class="pickhint">' + t('Clique un emplacement d\'ouvrier en surbrillance (le chiffre = puissance de l\'action), ou ton plateau perso.') + '</div>' : '';
    return '<div class="turnpick">' + hint +
      (free || end ? '<div class="frees">' + (free ? '<div class="fl">' + t('Actions gratuites') + '</div>' : '') + free + end + '</div>' : '') + '</div>';
  }
  const PICK_HINT = {
    student: 'Clique un emplacement d\'étudiant en surbrillance dans une université.', pickDisco: 'Clique un Brevet en surbrillance.', pickFunding: 'Clique un Projet gouvernemental en surbrillance.',
    discoSlot: 'Clique sous ton plateau l\'emplacement en surbrillance où poser le Brevet.', buildSpot: 'Clique un emplacement en surbrillance.', cell: 'Clique une case de ta cellule en surbrillance.',
    pickSpy: 'Clique un espion en surbrillance.', spyK: 'Clique un espion en surbrillance.', train: 'Clique l\'arrêt en surbrillance où amener ton train.', validate: 'Clique un Projet en surbrillance sur ton plateau.',
    promote: 'Clique l\'étudiant en surbrillance à promouvoir.', takeBack: 'Clique l\'ouvrier en surbrillance à reprendre.', distinction: 'Clique une Distinction en surbrillance.', marker: 'Clique un emplacement de marqueur en surbrillance.',
    pickBuild: 'Clique sur ton plateau le bâtiment en surbrillance à construire.', penicillin: 'Clique sur ton plateau le bâtiment en surbrillance à construire.', anyAction: 'Clique une action en surbrillance.', spaceSuit: 'Clique une université en surbrillance.' };
  // Boutons-icônes (le texte n'apparaît qu'au survol)
  function iconBtn(ask, o, small) {
    const b = (inner, cls) => '<button data-k="' + esc(o.key) + '" class="ib ' + (cls || '') + '" title="' + esc(o.label) + '" aria-label="' + esc(o.label) + '">' + inner + '</button>';
    if (o.key === 'yes') return b('<span class="okx ok">✓</span>');
    if (o.key === 'no' || o.key === 's0') return b('<span class="okx ko">✗</span>', 'minor');
    if (ask.type === 'bonus6') return b(({ inf: ICN.inf, k: ICN.k, not: ICN.not, vp: ICN.vp, b: ICN.b, media: ICN.media })[o.key]('+1'));
    if (ask.type === 'melbourne') return b(o.key === 'vp' ? ICN.vp(-2) : ICN.c(-1));
    if (ask.type === 'spendInf') { const ap = +((/(\d+)/.exec(ask.text) || [])[1] || 0); return b((o.n ? ICN.inf(-o.n) + '<span class="arr">→</span>' : '') + ICN.ap(ap + (o.n || 0)), o.n ? '' : 'minor'); }
    if (small) return '<button data-k="' + esc(o.key) + '" class="' + (o.key === 'done' || o.key === 'end' ? 'minor' : 'deckq') + '"><span>' + esc(o.label) + '</span></button>';
    return '';
  }
  function renderDecision() {
    const S = G.S, ask = G.ask, el = $('#decision');
    el.classList.toggle('compact', !!ask && ask.type === 'combo');
    if (!ask) { el.innerHTML = '<div class="q">' + t('Partie terminée.') + '</div><div class="opts"><button class="primary" id="again">' + t('Nouvelle partie') + '</button></div>'; $('#again').onclick = () => { store.del(SAVE); showSetup(); }; return; }
    const p = S.players[ask.pid];
    if (G.online && !p.bot && !G.online.mine.includes(ask.pid)) { el.innerHTML = '<div class="q">' + dot(p.color) + ' ' + esc(t('En attente de')) + ' ' + esc(p.name) + '…</div><div class="muted" style="color:#c9d4d6">' + esc(ask.text) + '</div>'; return; }
    if (p.bot) { el.innerHTML = '<div class="q">' + dot(p.color) + ' ' + esc(p.name) + ' ' + t('réfléchit…') + '</div><div class="muted" style="color:#c9d4d6">' + esc(ask.text) + '</div>'; return; }
    const pickKeys = new Set(Object.values(picks()).map(v => typeof v === 'string' ? v : v.key));
    el.innerHTML = '<div class="q">' + dot(p.color) + ' ' + esc(p.name) + ' — ' + esc(ask.text) + '</div><div class="opts">' +
      (ask.type === 'turn' ? turnPicker(S, ask) : pickKeys.size ? '<div class="pickhint">' + t(PICK_HINT[ask.type] || 'Clique un élément en surbrillance.') + '</div>' + ask.options.filter(o => !pickKeys.has(o.key)).map(o => iconBtn(ask, o, true)).join('') : ask.options.map((o, i) => {
        const minor = ['done', 'no', 'end'].includes(o.key);
        if (ask.type === 'combo') {
          const c = S.combos[o.i];
          const z = (src, cls) => '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + src + '" data-zoom="' + src + '" alt="">';
          return '<button data-k="' + esc(o.key) + '" class="combo" title="' + esc(o.label) + '" aria-label="' + esc(o.label) + '">' + z(img.start(c.start)) + z(img.fund(c.fund)) + z(img.train(c.train), 'tile') + '</button>';
        }
        const im = optImage(ask, o);
        const cap = optCap(ask, o);
        if (ask.type === 'radio' && o.tile) return '<button data-k="' + esc(o.key) + '" class="fsopt" title="' + esc(o.label) + '"><img src="' + im + '" alt=""><span>' + effText(({ influence: { inf: 1 }, media: { media: 1 }, notoriety: { not: 1 } })[o.tile]) + '</span></button>';
        const ib = iconBtn(ask, o); if (ib) return ib;
        return '<button data-k="' + esc(o.key) + '" class="' + (minor ? 'minor' : '') + '">' + (im ? '<img src="' + im + '"' + (cap ? ' data-zoom="' + im + '" data-cap="' + esc(cap) + '"' : '') + ' alt="">' : '') + '<span>' + esc(o.label) + '</span></button>';
      }).join('')) + '</div>';
    el.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
  }

  document.querySelectorAll('.flag').forEach(b => b.onclick = () => applyLang(b.dataset.lang));
  applyLang(store.get(LANG) || ((navigator.language || 'fr').slice(0, 2) === 'de' ? 'de' : (navigator.language || 'fr').slice(0, 2) === 'en' ? 'en' : 'fr'));
  $('#btn-tuto').onclick = () => CLTutorial.open();
  function showSub(id) {
    clearTimeout(botTimer); G = null;
    document.body.classList.remove('home'); document.body.classList.add('sub'); window.scrollTo(0, 0);
    ['#setup', '#game', '#decision', '#stats', '#online'].forEach(s => $(s).classList.add('hidden')); $(id).classList.remove('hidden');
    $('#hdr-info').innerHTML = '';
  }
  $('#btn-stats').onclick = () => { showSub('#stats'); CLStats.render(); };
  function onlineSync(d, mine, host) {
    const online = { code: d.code, mine, host };
    if (!G || !G.online || G.online.code !== d.code) return startGame(d.cfg, d.moves, online);
    G.online = online;
    const lm = G.moves, rm = d.moves;
    if (rm.length === lm.length && rm.every((m, i) => m === lm[i])) return render();
    if (rm.length > lm.length && lm.every((m, i) => m === rm[i])) { for (let i = lm.length; i < rm.length; i++) G.choose(rm[i]); return render(); }
    if (rm.length < lm.length && rm.every((m, i) => m === lm[i])) return; // notre coup n'est pas encore arrivé
    startGame(d.cfg, d.moves, online);
  }
  $('#btn-online').onclick = () => { showSub('#online'); CLOnline.open({
    seats: () => seats.map(s => ({ name: s.name, color: s.color, bot: s.bot || null })),
    options: () => Object.assign({}, $('#fifth').value ? { fifthType: $('#fifth').value } : {}, $('#first-game').checked ? { firstGame: true } : {}),
    sync: onlineSync, error: msg => { const q = $('#decision .q'); if (q) q.textContent = msg; } }); };
  window.CLDebug = { game: () => G, render: () => render() }; // outil de test
  showSetup();
})();
