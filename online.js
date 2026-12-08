/* Cold Light — jeu en ligne : tables à code partagées via la base de données de l'artefact Claude.
   Document games/<CODE> : { code, host, created, status: 'lobby'|'play', cfg, uids: [uid|null], moves: [] } */
(function (root) {
  const $ = s => document.querySelector(s);
  const t = s => root.CL.t(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PC = { blue: '#2f6fd6', green: '#2f9a3e', red: '#d23b3b', yellow: '#e0b21c' };
  const ARTIFACT_URL = 'https://claude.ai/artifact/YS7Vv1rhMtpiaJVdjqnec8';
  let db = null, user = null, me = null, ready = null, unsub = null, table = null, hooks = null, joinName = '';

  function connect() {
    if (ready) return ready;
    ready = (async () => {
      if (!root.claude || !root.claude.use) return false;
      db = await root.claude.use('db'); user = await root.claude.use('user');
      if (!db || !user) return false;
      try { me = await user.id(); } catch (e) { me = null; }
      return !!me;
    })();
    return ready;
  }
  const code5 = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
  const docRef = code => db.doc('games/' + code);

  // ---------- Écran ----------
  async function open(h) {
    hooks = h;
    const el = $('#online');
    el.innerHTML = '<div class="st-head"><h2>' + esc(t('Jouer en ligne')) + '</h2></div><p class="st-empty">' + esc(t('Connexion…')) + '</p>';
    const ok = await connect();
    if (!ok) {
      el.innerHTML = '<div class="st-head"><h2>' + esc(t('Jouer en ligne')) + '</h2></div><p class="st-empty">' + esc(t('Le jeu en ligne fonctionne dans la version publiée sur claude.ai, avec un compte Claude.')) + '</p><p><a class="m3 linkbtn" href="' + ARTIFACT_URL + '">' + esc(t('Ouvrir la version claude.ai')) + '</a></p>';
      return;
    }
    if (table) return watch(table.code);
    lobbyHome();
  }
  function lobbyHome(msg) {
    const el = $('#online'), seats = hooks.seats();
    el.innerHTML = '<div class="st-head"><h2>' + esc(t('Jouer en ligne')) + '</h2></div>' + (msg ? '<p class="onmsg">' + esc(msg) + '</p>' : '') +
      '<div class="ongrid"><div class="oncard"><h4>' + esc(t('Créer une table')) + '</h4><p class="muted">' + esc(t('La table reprend les joueurs de l\'accueil : vous prenez la place 1, les autres places humaines sont libres pour vos amis, les bots sont joués par votre appareil.')) + '</p>' +
      '<div class="onseats">' + seats.map((s, i) => '<span class="sp2"><i style="background:' + PC[s.color] + '"></i>' + esc(i === 0 ? s.name : s.bot ? t('Bot ' + root.CLBots.LEVELS[s.bot]) : t('Place libre')) + '</span>').join('') + '</div>' +
      '<button class="primary" id="on-create">' + esc(t('Créer la table')) + '</button></div>' +
      '<div class="oncard"><h4>' + esc(t('Rejoindre une table')) + '</h4><label class="onl">' + esc(t('Code de la table')) + '<input id="on-code" maxlength="5" autocomplete="off" spellcheck="false" placeholder="ABCDE"></label>' +
      '<label class="onl">' + esc(t('Votre nom')) + '<input id="on-name" maxlength="20" value="' + esc(joinName || seats[0].name) + '"></label><button class="primary" id="on-join">' + esc(t('Rejoindre')) + '</button></div></div>';
    $('#on-create').onclick = create;
    $('#on-join').onclick = () => { joinName = $('#on-name').value.trim() || t('Joueur'); const c = $('#on-code').value.trim().toUpperCase(); if (/^[A-Z]{5}$/.test(c)) join(c); else lobbyHome(t('Code invalide : 5 lettres.')); };
  }
  async function create() {
    const s = hooks.seats(), extra = hooks.options();
    const code = code5();
    const cfg = Object.assign({ seed: Math.floor(Math.random() * 2 ** 31), players: s.map((x, i) => ({ name: i === 0 ? x.name : x.bot ? x.name : t('Joueur') + ' ' + (i + 1), color: x.color, bot: i === 0 ? null : x.bot || null })) }, extra);
    const uids = cfg.players.map((p, i) => i === 0 ? me : null);
    try { await docRef(code).set({ code, host: me, created: Date.now(), status: 'lobby', cfg, uids, moves: [] }); }
    catch (e) { return lobbyHome(t('Impossible de créer la table : ') + (e.message || e)); }
    watch(code);
  }
  async function join(code) {
    let snap; try { snap = await docRef(code).get(); } catch (e) { return lobbyHome(t('Table introuvable.')); }
    if (!snap.exists) return lobbyHome(t('Table introuvable.'));
    const d = snap.data();
    if (d.uids.includes(me)) return watch(code);
    if (d.status !== 'lobby') return lobbyHome(t('La partie a déjà commencé.'));
    const free = d.cfg.players.findIndex((p, i) => !p.bot && d.uids[i] == null);
    if (free < 0) return lobbyHome(t('La table est complète.'));
    const uids = d.uids.slice(); uids[free] = me;
    const players = d.cfg.players.map((p, i) => i === free ? Object.assign({}, p, { name: joinName }) : p);
    try { await docRef(code).update({ uids, cfg: Object.assign({}, d.cfg, { players }) }); } catch (e) { return lobbyHome(t('Impossible de rejoindre : ') + (e.message || e)); }
    watch(code);
  }
  function watch(code) {
    if (unsub) unsub();
    table = { code };
    let timer = setTimeout(() => { if (!table.data) lobbyHome(t('La table ne répond pas.')); }, 10000);
    unsub = docRef(code).onSnapshot(snap => {
      clearTimeout(timer);
      if (!snap.exists) { table = null; return lobbyHome(t('Table introuvable.')); }
      table.data = snap.data();
      const d = table.data;
      if (d.status === 'lobby') return lobby();
      hooks.sync(d, mySeats(d), d.host === me);
    }, err => { clearTimeout(timer); lobbyHome(t('Connexion perdue : ') + (err.message || err)); });
  }
  const mySeats = d => d.uids.map((u, i) => u === me ? i : -1).filter(i => i >= 0);
  function lobby() {
    const d = table.data, el = $('#online'), host = d.host === me;
    const missing = d.cfg.players.some((p, i) => !p.bot && d.uids[i] == null);
    el.innerHTML = '<div class="st-head"><h2>' + esc(t('Table')) + ' <span class="code">' + esc(d.code) + '</span></h2><button id="on-leave">' + esc(t('Quitter')) + '</button></div>' +
      '<p>' + esc(t('Donnez ce code à vos amis : ils l\'entrent dans « Rejoindre une table ».')) + '</p>' +
      '<div class="onseats big">' + d.cfg.players.map((p, i) => '<div class="ons"><i style="background:' + PC[p.color] + '"></i><b>' + esc(p.name) + '</b><span class="muted">' +
        esc(p.bot ? t('Bot ' + root.CLBots.LEVELS[p.bot]) : d.uids[i] == null ? t('en attente…') : d.uids[i] === me ? t('vous') : t('prêt')) + '</span></div>').join('') + '</div>' +
      (host ? '<button class="primary" id="on-start"' + (missing ? ' disabled' : '') + '>' + esc(missing ? t('En attente des joueurs…') : t('Démarrer la partie')) + '</button>' : '<p class="muted">' + esc(t('L\'hôte lancera la partie quand tout le monde sera là.')) + '</p>');
    $('#on-leave').onclick = leave;
    if (host && !missing) $('#on-start').onclick = () => docRef(d.code).update({ status: 'play' });
  }
  function leave() { if (unsub) unsub(); unsub = null; table = null; lobbyHome(); }
  // Envoie le nouvel état des coups (seul le joueur dont c'est le tour, ou l'hôte pour les bots, écrit)
  async function push(moves) {
    if (!table) return;
    try { await docRef(table.code).update({ moves: moves.slice(), at: Date.now() }); } catch (e) { hooks.error(t('Coup non envoyé : ') + (e.message || e)); }
  }
  root.CLOnline = { open, push, leave, get active() { return !!table && table.data && table.data.status === 'play'; } };
})(typeof self !== 'undefined' ? self : this);
