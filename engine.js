/* Cold Light — moteur de règles (pur, sans DOM). Fonctionne dans le navigateur et sous Node.
   Principe : la partie est un générateur qui pose des questions (ask) ; une partie = config + liste de réponses.
   new CL.Game(config, moves) rejoue les réponses ; game.ask donne la question en cours ; game.choose(key) répond. */
(function (root) {
  const D = (typeof require !== 'undefined') ? require('./data.js') : root.CL_DATA;
  const I18 = (typeof require !== 'undefined') ? require('./i18n.js') : root.CL_I18N;
  const tr = s => (I18 && I18.lang !== 'fr' && I18.dict[I18.lang] && I18.dict[I18.lang][s]) || s;

  // ---------- Constantes du plateau ----------
  // Villes : grille 3 lignes (Nord/Centre/Sud) × 2 colonnes (Ouest/Est)
  const CITIES = [
    { id: 'NW', name: 'Nord-Ouest', row: 0, col: 0, color: 'orange', spySlots: [1, 2], seg: { k: 1, b: 1 } },
    { id: 'NE', name: 'Nord-Est', row: 0, col: 1, color: 'red', spySlots: [7, 8], seg: { c: 1 } },
    { id: 'CW', name: 'Centre-Ouest', row: 1, col: 0, color: 'yellow', spySlots: [3, 4], seg: { k: 1, b: 1 } },
    { id: 'CE', name: 'Centre-Est', row: 1, col: 1, color: 'purple', spySlots: [9, 10], seg: { k: 1, b: 1 } },
    { id: 'SW', name: 'Sud-Ouest', row: 2, col: 0, color: 'blue', spySlots: [5, 6], seg: { c: 1 } },
    { id: 'SE', name: 'Sud-Est', row: 2, col: 1, color: 'green', spySlots: [11, 12], seg: { k: 1, b: 1 } },
  ];
  const ROWS = ['Nord', 'Centre', 'Sud'], COLS = ['Ouest', 'Est'];
  const cityAt = (row, col) => CITIES.findIndex(c => c.row === row && c.col === col);
  const UNIV_ORDER = [0, 1, 3, 5, 4, 2]; // sens horaire : NW, NE, CE, SE, SW, CW
  const TRAIN = [4, 4, 2, 2, 0, 0, 1, 1, 3, 3, 5, 5]; // ville de chaque arrêt, dans le sens de la marche
  const DECADES = [1950, 1960, 1970];
  const ACTIONS = ['logistics', 'patent', 'espionage', 'funding', 'build', 'research'];
  const ACTION_NAMES = { logistics: 'Logistique', patent: 'Dépôt de brevets', espionage: 'Contre-espionnage', funding: 'Projet gouvernemental', build: 'Construction', research: 'Colloque' };
  const RES_NAMES = { vp: 'PV', k: 'savoir', b: 'blueprint', c: 'crédit', inf: 'Influence', not: 'Notoriété', media: 'Média', train: 'case de train' };
  const BONUS6 = ['inf', 'k', 'not', 'vp', 'b', 'media']; // les 6 onglets du plateau perso
  const BONUS6_NAMES = { inf: '1 Influence', k: '1 savoir', not: '1 Notoriété', vp: '1 PV', b: '1 blueprint', media: 'Média +1' };
  const FUND_TYPES = ['brown', 'red', 'purple', 'green', 'teal', 'ochre'];
  const FUND_BONUS = { brown: 'inf', red: 'k', purple: 'not', green: 'vp', teal: 'b', ochre: 'media' };
  const FUND_NAMES = { brown: 'marron', red: 'rouge', purple: 'violet', green: 'vert', teal: 'bleu', ochre: 'ocre' };
  const FUND_VP = [0, 0, 2, 4, 7, 10, 15], FUND_VP_COMPOSITE = [0, 1, 3, 6, 10, 15, 21];
  // Notoriété : 9 cases ; niveau de chaque case ; 'gate' = coût de 2 savoir pour y entrer
  const NOT_LEVEL = [1, 1, 2, 2, 3, 3, 4, 5, 6], NOT_GATE = [0, 0, 1, 0, 1, 0, 1, 1, 1];
  // Bâtiments : niveaux de Notoriété des emplacements (= coût en points d'action), valeur d'Impact
  const BUILD = {
    fs: { name: 'Field Station', levels: [1, 1, 2], impact: 1 },
    iu: { name: 'Intelligence Unit', levels: [1, 2], impact: 1 },
    obs: { name: 'Observatory', levels: [2, 3], impact: 1 },
    cc: { name: 'Centre de conférence', levels: [3, 4], impact: 1 },
    found: { name: 'Foundation', levels: [4], impact: 3 },
  };
  const BUILD_KEYS = ['fs', 'iu', 'obs', 'cc', 'found'];
  // Cellule d'espions : seuil, coût (c), bonus (g)
  const CELL = [
    [{ req: 1, c: { k: 1 } }, { req: 1 }, { req: 2 }, { req: 4, g: { train: 2 } }],
    [{ req: 1 }, { req: 2, c: { b: 1 } }, { req: 3, g: { inf: 2 } }, { req: 4, g: { media: 1 } }],
    [{ req: 2, g: { not: 1 } }, { req: 3 }, { req: 3, c: { c: 1 } }, { req: 4, g: { distinction: 1 } }],
  ];
  const CELL_ROW_VP = [4, 7, 10];
  const DISCO_SLOT_COST = [1, 1, 2, 3, 2, 2];
  const dsc = i => (RULES.slotCost || DISCO_SLOT_COST)[i]; // coût en savoir de l'emplacement de Brevet i (variante de test : RULES.slotCost)
  const DISCO_LINK = [null, { inf: 1 }, { train: 1 }, { media: 1 }, { vp: 3 }]; // entre emplacements i et i+1
  const DISCO_ROW_COST = [1, 1, 2, 2, 3], FUND_ROW_COST = [3, 2, 2, 1, 1];
  const INF_TRACK = { 2: { c: 1 }, 4: { any: 1 }, 6: { vp: 3 } }, INF_TRACK_LASER = { 2: { c: 1 }, 4: { any: 1 }, 6: { vp: 4 } };

  // Normalise les clés longues des données (credit → c, …)
  const KEYMAP = { credit: 'c', blueprint: 'b', knowledge: 'k', influence: 'inf', notoriety: 'not' };
  function norm(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return o; const r = {}; for (const k in o) r[KEYMAP[k] || k] = o[k]; return r; }
  D.fundings.cards.concat(D.fundings.startingCards).forEach(f => { if (f.cost) f.cost = norm(f.cost); });
  D.universities.universities.forEach(u => { for (const s in u.slots) u.slots[s] = norm(u.slots[s]); u.activation = norm(u.activation);
    for (const x of ['professor', 'conference']) { u[x].bonus = norm(u[x].bonus); u[x].cost = norm(u[x].cost); } });
  D.train.starting.concat(D.train.level1).forEach(t => t.immediate = norm(t.immediate));
  D.cairo_tokens.tokens.forEach(t => t.bonus = norm(t.bonus));
  D.fieldstations.tiles.forEach(t => t.bonus = norm(t.bonus));
  const byId = (arr) => { const m = {}; arr.forEach(x => m[x.id] = x); return m; };
  // Variantes de règles à l'essai (équilibrage) : toutes désactivées par défaut
  const RULES = { impactPartial: false, lateCredit: 0, spyVp: 0, spyDiscount: 0 }; // variantes de test (désactivées)
  const DISCO = byId(D.patents.cards), FUND = byId(D.fundings.cards.concat(D.fundings.startingCards));
  const SPY = byId(D.spies.spies), DIST = byId(D.distinctions.tiles), FOUND = byId(D.foundations.tokens);
  const UNIV = byId(D.universities.universities), START = byId(D.starting.cards);
  const IMPACT = byId(D.impact.tiles), CAIRO = byId(D.cairo_tokens.tokens);
  const TRAIN_START = byId(D.train.starting), TRAIN_L1 = byId(D.train.level1);

  // ---------- Aléatoire déterministe ----------
  // Générateur aléatoire dont l'état vit dans S (S.rngA) : l'état complet d'une partie se copie
  function mkRnd(S) { return () => { S.rngA = (S.rngA + 0x6D2B79F5) >>> 0; let t = S.rngA; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function cloneState(S) { const { rnd, cfg, log, ...rest } = S; const c = structuredClone(rest); c.cfg = cfg; c.log = log.slice(); c.rnd = mkRnd(c); return c; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- Questions ----------
  class Stop extends Error { }
  function* ask(S, pid, type, text, options, opts = {}) {
    if (!options.length) throw new Error(tr('Aucune option pour ') + type);
    if (options.length === 1 && !opts.force) return options[0];
    const key = yield { pid, type, text, options };
    const o = options.find(x => x.key === key);
    if (!o) throw new Error(tr('Choix invalide ') + key + tr(' pour ') + type);
    return o;
  }
  const opt = (key, label, extra) => Object.assign({ key, label }, extra || {});

  // ---------- Outils joueurs ----------
  const P = (S, pid) => S.players[pid];
  const pname = (S, pid) => S.players[pid].name;
  function log(S, pid, msg) { S.log.push({ d: S.decade, pid, msg }); }
  const notLevel = p => NOT_LEVEL[p.notIdx];
  const hasDisco = (p, id) => p.disco.includes(id);
  const discoCards = p => p.disco.filter(x => x != null);

  // Peut-on payer ? (crédits remplacent savoir/blueprints ; cartes 4/5 : échanges)
  function payPlan(p, cost) {
    const r = { k: p.k, b: p.b, c: p.c, inf: p.inf, vp: p.vp };
    const need = Object.assign({ k: 0, b: 0, c: 0, inf: 0, vp: 0 }, cost);
    const plan = { k: 0, b: 0, c: 0, inf: 0, vp: need.vp };
    plan.c += need.c; r.c -= need.c; if (r.c < 0) return null;
    plan.inf += need.inf; r.inf -= need.inf;
    if (r.inf < 0) { if (hasDisco(p, 4) && r.k >= -r.inf) { plan.k += -r.inf; r.k += r.inf; plan.inf += r.inf; r.inf = 0; } else return null; }
    for (const res of ['k', 'b']) {
      let n = need[res]; const take = Math.min(n, r[res]); plan[res] += take; r[res] -= take; n -= take;
      if (n > 0 && res === 'k' && hasDisco(p, 4)) { const t = Math.min(n, r.inf); plan.inf += t; r.inf -= t; n -= t; }
      if (n > 0 && res === 'k' && hasDisco(p, 5)) { const t = Math.min(n, r.b); plan.b += t; r.b -= t; n -= t; }
      if (n > 0 && res === 'b' && hasDisco(p, 5)) { const t = Math.min(n, r.k); plan.k += t; r.k -= t; n -= t; }
      if (n > 0) { const t = Math.min(n, r.c); plan.c += t; r.c -= t; n -= t; }
      if (n > 0) return null;
    }
    return plan;
  }
  const canPay = (p, cost) => !!payPlan(p, cost);
  function pay(S, pid, cost) {
    const p = P(S, pid), plan = payPlan(p, cost);
    if (!plan) throw new Error(tr('Paiement impossible'));
    p.k -= plan.k; p.b -= plan.b; p.c -= plan.c; p.inf -= plan.inf; p.vp -= plan.vp;
    const sp = p.spent || (p.spent = {}); for (const r of ['k', 'b', 'c', 'inf']) if (plan[r]) sp[r] = (sp[r] || 0) + plan[r]; // statistiques
  }
  const costText = c => Object.entries(c).filter(([, v]) => v).map(([k, v]) => v + ' ' + RES_NAMES[k]).join(', ') || 'rien';

  // ---------- Gains ----------
  function addVp(S, pid, n, why) { P(S, pid).vp += n; if (why && n) log(S, pid, (n > 0 ? '+' : '') + n + tr(' PV (') + why + ')'); }
  function addInf(S, pid, n) {
    const p = P(S, pid); p.inf += n;
    if (p.inf > 6) { const over = p.inf - 6; p.inf = 6; addVp(S, pid, over * (hasDisco(p, 2) ? 2 : 1), tr('Influence au-delà de 6')); }
  }
  function* addNot(S, pid, n) {
    const p = P(S, pid);
    for (let i = 0; i < n; i++) {
      if (p.notIdx >= 8) { addVp(S, pid, hasDisco(p, 6) ? 2 : 1, tr('Notoriété au maximum')); continue; }
      const next = p.notIdx + 1;
      const gate = hasDisco(p, 6) ? (RULES.ctvGate || 0) : 2; // Color Television : pas de coût (variante de test : RULES.ctvGate)
      if (NOT_GATE[next] && gate) {
        if (!canPay(p, { k: gate })) { log(S, pid, tr('ne peut pas payer 2 savoir pour progresser en Notoriété')); continue; }
        const o = yield* ask(S, pid, 'notGate', tr('Payer 2 savoir pour passer au niveau ') + NOT_LEVEL[next] + tr(' de Notoriété ?'), [opt('yes', tr('Payer 2 savoir')), opt('no', tr('Ne pas progresser'))], { force: true });
        if (o.key === 'no') continue;
        pay(S, pid, { k: gate });
      }
      p.notIdx = next;
      if (next === 8 && !hasDisco(p, 6)) addVp(S, pid, 5, tr('Notoriété niveau 6')); // Color Television : pas de PV en fin de piste
    }
  }
  function addMedia(S, pid, n) {
    const p = P(S, pid);
    for (let i = 0; i < Math.abs(n); i++) {
      if (n > 0) { if (p.media < 5) p.media++; else addVp(S, pid, 2, tr('Média au maximum')); }
      else { if (p.media > 0) p.media--; else addVp(S, pid, -2, tr('Média au minimum')); }
    }
    p.mediaStamp = ++S.stamp; // dernier arrivé = au-dessus de la pile
  }
  // Gain générique : {vp,k,b,c,inf,not,media,train,any,anyAction,distinction,freeStudent,...}
  function* gain(S, pid, g, why) {
    if (!g) return;
    const p = P(S, pid);
    if (typeof g === 'string') return yield* special(S, pid, g, why);
    if (g.vp) addVp(S, pid, g.vp, why || tr('bonus'));
    if (g.k) p.k += g.k; if (g.b) p.b += g.b; if (g.c) p.c += g.c;
    if (g.inf) addInf(S, pid, g.inf);
    if (g.media) addMedia(S, pid, g.media);
    if (g.not) yield* addNot(S, pid, g.not);
    const parts = ['k', 'b', 'c', 'inf', 'not', 'media'].filter(x => g[x]).map(x => g[x] + ' ' + RES_NAMES[x]);
    if (parts.length) log(S, pid, tr('gagne ') + parts.join(', ') + (why ? ' (' + why + ')' : ''));
    if (g.any) for (let i = 0; i < g.any; i++) yield* anyBonus(S, pid, 1);
    if (g.train) yield* moveTrain(S, pid, g.train, true);
    if (g.distinction) yield* takeDistinction(S, pid);
  }
  function* anyBonus(S, pid, n, distinct) {
    const got = [];
    for (let i = 0; i < n; i++) {
      const o = yield* ask(S, pid, 'bonus6', tr('Choisir un bonus') + (n > 1 ? ' (' + (i + 1) + '/' + n + ')' : ''),
        BONUS6.filter(b => !(distinct && got.includes(b))).map(b => opt(b, BONUS6_NAMES[b])), { force: true });
      got.push(o.key);
      yield* gain(S, pid, { [o.key]: 1 }, tr('bonus au choix'));
    }
    return got;
  }
  function* special(S, pid, what, why) {
    const p = P(S, pid);
    const [name, arg] = what.split(':');
    switch (name) {
      case 'anyBonus': return yield* anyBonus(S, pid, 1);
      case 'twoDifferentBonuses': return yield* anyBonus(S, pid, 2, true);
      case 'anyAction': return yield* anyAction(S, pid, +arg);
      case 'takeBackWorker': return yield* takeBackWorker(S, pid);
      case 'captureSpyWithKnowledge': return yield* captureWithKnowledge(S, pid, 0);
      case 'deanUniversityBonus': {
        const u = S.univ[S.dean]; if (UNIV[u.id].activation === 'deanUniversityBonus') return;
        return yield* gain(S, pid, UNIV[u.id].activation, UNIV[u.id].name);
      }
      case 'sameBonusTwiceOpponentsOnce': {
        const got = yield* anyBonus(S, pid, 1);
        yield* gain(S, pid, { [got[0]]: 1 }, 'Toronto');
        for (const q of S.players) if (q.id !== pid) yield* gain(S, q.id, { [got[0]]: 1 }, tr('Toronto (adversaire)'));
        return;
      }
      case 'loseVp2OrPayCredit1': {
        const os = [opt('vp', tr('Perdre 2 PV'))]; if (p.c >= 1) os.push(opt('c', tr('Payer 1 crédit')));
        const o = yield* ask(S, pid, 'melbourne', tr('Melbourne : perdre 2 PV ou payer 1 crédit'), os, { force: true });
        if (o.key === 'vp') addVp(S, pid, -2, 'Melbourne'); else p.c -= 1; return;
      }
      case 'cairoToken': {
        const t = S.cairoPile.shift(); S.cairoPile.push(t);
        return yield* gain(S, pid, CAIRO[t].bonus, tr('jeton du Caire'));
      }
      case 'foundationTokenAtSetup': return;
      case 'freeStudent': return yield* placeStudent(S, pid, { free: true });
      case 'promoteFree': return yield* promote(S, pid, { free: true });
      case 'validateFree': return yield* validateFunding(S, pid, { free: true });
      case 'activateInfluence': return yield* activateInfluence(S, pid);
      default: throw new Error(tr('Effet inconnu ') + what);
    }
  }

  // ---------- Distinctions ----------
  function* takeDistinction(S, pid) {
    const p = P(S, pid);
    if (p.distinctions.length >= 3) { log(S, pid, tr('a déjà 3 Distinctions')); return; }
    if (!S.distRow.length) return;
    const o = yield* ask(S, pid, 'distinction', tr('Choisir une Distinction'), S.distRow.map(id => opt('d' + id, DIST[id].text, { dist: id })), { force: true });
    S.distRow = S.distRow.filter(x => x !== o.dist); p.distinctions.push(o.dist);
    if (S.distPile.length) S.distRow.push(S.distPile.shift());
    log(S, pid, tr('prend la Distinction « ') + DIST[o.dist].text + ' »');
  }

  // ---------- Impact ----------
  function mediaReached(S, p, decadeIdx) { return p.media >= 2 + decadeIdx; }
  function impact(S, pid, ci, decadeIdx) {
    const p = P(S, pid), city = S.cities[ci];
    if (decadeIdx === undefined) decadeIdx = S.decade;
    let n = city.workers.filter(x => x === pid).length;
    for (const b of ['iu', 'obs', 'cc', 'found']) if (city.build[b] === pid) n += BUILD[b].impact;
    const side = CITIES[ci].col === 0 ? 'W' : 'E';
    n += S.fs[CITIES[ci].row].slots[side].filter(x => x === pid).length;
    const u = S.univ[ci];
    n += [4, 5, 6].filter(s => u.slots[s] === pid).length + (u.prof === pid ? 1 : 0) + (u.cc === pid ? 1 : 0);
    if (p.train.pos >= 0 && TRAIN[p.train.pos] === ci) n += trainImpact(p);
    n += city.markers.filter(x => x === pid).length;
    if (decadeIdx != null && mediaReached(S, p, decadeIdx)) n += p.mediaVal;
    return n;
  }
  const trainImpact = p => (p.train.tile ? (p.train.level1 ? TRAIN_L1 : TRAIN_START)[p.train.tile].impact : 1);
  const trainExtra = p => (p.train.tile ? (p.train.level1 ? TRAIN_L1 : TRAIN_START)[p.train.tile].extraMove : 0);
  const actionCity = (S, action) => S.cities.findIndex(c => c.action === action);

  // ---------- Train ----------
  function* moveTrain(S, pid, max, optional) {
    const p = P(S, pid);
    const steps = [];
    for (let i = optional ? 0 : 1; i <= max; i++) steps.push(opt('s' + i, i === 0 ? tr('Ne pas bouger') : tr('Avancer de ') + i));
    const o = yield* ask(S, pid, 'train', tr('Déplacer ton train (jusqu\'à ') + max + (max > 1 ? tr(' cases') : tr(' case')) + ')', steps.reverse(), { force: steps.length > 1 });
    const n = +o.key.slice(1);
    for (let i = 0; i < n; i++) {
      const from = p.train.pos, to = (from + 1) % 12;
      if (from === 11) { p.train.laps++; if (p.train.laps === 1 && !p.train.level1) yield* trainUpgrade(S, pid); }
      if (from >= 0 && TRAIN[from] === TRAIN[to]) yield* passSegment(S, pid, TRAIN[from], !RULES.fsEnd || i === n - 1);
      p.train.pos = to;
    }
    if (n) log(S, pid, tr('avance son train de ') + n + tr(' (arrêt ') + CITIES[TRAIN[p.train.pos]].name + ')');
  }
  function* passSegment(S, pid, ci, fsOk = true) {
    let seg = RULES.segNoK ? Object.assign({}, CITIES[ci].seg, { k: 0 }) : CITIES[ci].seg; // variante de test : tronçons sans savoir
    if (RULES.segJoker && seg.c) seg = { joker: 1 }; // variante de test : les tronçons « savoir + crédit » donnent 1 ressource au choix
    if (seg.joker) {
      const o = yield* ask(S, pid, 'segPick', tr('Voie ferrée : 1 ressource au choix'), ['k', 'b', 'c'].map(k => opt(k, costText({ [k]: 1 }))), { force: true });
      seg = { [o.key]: seg.joker };
    }
    if (RULES.segChoice) { // variante de test : une seule ressource du tronçon, au choix
      const ks = Object.keys(seg).filter(k => seg[k] > 0);
      const o = yield* ask(S, pid, 'segPick', tr('Voie ferrée : choisir une ressource'), ks.map(k => opt(k, costText({ [k]: seg[k] }))), { force: ks.length > 1 });
      seg = { [o.key]: seg[o.key] };
    }
    yield* gain(S, pid, seg, tr('voie ferrée ') + CITIES[ci].name);
    if (!fsOk) return; // variante de test : Field Station seulement au dernier tronçon
    const fs = S.fs[CITIES[ci].row], side = CITIES[ci].col === 0 ? 'W' : 'E';
    const owners = fs.slots[side].filter(x => x != null);
    if (!owners.length) return;
    const tile = D.fieldstations.tiles.find(t => t.id === fs.tile);
    if (owners.includes(pid)) {
      const o = yield* ask(S, pid, 'fsActivate', tr('Activer ta Field Station (') + costText(tile.bonus) + ') ?', [opt('yes', tr('Activer')), opt('no', tr('Non'))], { force: true });
      if (o.key === 'yes') yield* gain(S, pid, tile.bonus, tr('Field Station'));
    } else {
      const o = yield* ask(S, pid, 'fsActivate', tr('Activer la Field Station adverse (') + costText(tile.bonus) + tr(') ? Son propriétaire gagne 1 PV.'), [opt('yes', tr('Activer')), opt('no', tr('Non'))], { force: true });
      if (o.key === 'yes') {
        yield* gain(S, pid, tile.bonus, tr('Field Station adverse'));
        for (const q of new Set(owners)) addVp(S, q, 1, tr('Field Station activée par un adversaire'));
      }
    }
  }
  function* trainUpgrade(S, pid) {
    if (!S.trainL1.length) return;
    const o = yield* ask(S, pid, 'trainUpgrade', tr('Premier tour de train : choisir une amélioration'),
      S.trainL1.map(id => opt('t' + id, tr('Impact ') + TRAIN_L1[id].impact + (TRAIN_L1[id].extraMove ? ', +' + TRAIN_L1[id].extraMove + tr(' déplacement') : '') + (TRAIN_L1[id].immediate ? tr(', immédiat ') + costText(TRAIN_L1[id].immediate) : ''), { t: id })), { force: true });
    const p = P(S, pid); S.trainL1 = S.trainL1.filter(x => x !== o.t);
    if (S.test && S.test.l1 && S.test.l1.pid === pid) o.t = S.test.l1.tile; // test : tuile niveau 1 imposée
    p.train.tile = o.t; p.train.level1 = true;
    log(S, pid, tr('améliore son train'));
    yield* gain(S, pid, TRAIN_L1[o.t].immediate, tr('amélioration du train'));
  }

  // ---------- Universités ----------
  function univFreeSlots(S, pid, ci) {
    const u = S.univ[ci];
    if ([4, 5, 6].some(s => u.slots[s] === pid) || u.prof === pid || u.cc === pid) return [];
    return [4, 5, 6].filter(s => u.slots[s] == null);
  }
  function slotBonus(S, ci, s) { const u = S.univ[ci], d = UNIV[u.id]; if (d.slots[s] === 'foundationTokenAtSetup') return u.token ? FOUND[u.token] : null; return d.slots[s]; }
  function* placeStudent(S, pid, o2 = {}) {
    const p = P(S, pid);
    if (p.students <= 0) return false;
    if (!o2.free && p.c < 1) return false;
    const os = [];
    for (let ci = 0; ci < 6; ci++) for (const s of univFreeSlots(S, pid, ci)) os.push(opt('u' + ci + '_' + s, UNIV[S.univ[ci].id].name + tr(' — emplacement Impact ') + s + tr(' (professeur à ') + s + tr(' d\'Impact)'), { ci, s }));
    if (!os.length) return false;
    if (o2.optional) os.push(opt('no', tr('Ne pas placer d\'étudiant')));
    const o = yield* ask(S, pid, 'student', tr('Placer un étudiant') + (o2.free ? tr(' (gratuit)') : tr(' (1 crédit)')), os, { force: true });
    if (o.key === 'no') return false;
    if (!o2.free) p.c -= 1;
    p.students--; S.univ[o.ci].slots[o.s] = pid;
    log(S, pid, tr('place un étudiant à ') + UNIV[S.univ[o.ci].id].name);
    const b = slotBonus(S, o.ci, o.s);
    if (b) yield* gainFoundationOr(S, pid, b, tr('emplacement d\'étudiant'));
    return true;
  }
  function* gainFoundationOr(S, pid, b, why) {
    if (b && b.bonus !== undefined && b.vp !== undefined && b.text) { addVp(S, pid, b.vp, tr('jeton Foundation')); return yield* foundationBonus(S, pid, b.bonus); }
    return yield* gain(S, pid, b, why);
  }
  function promotable(S, pid) {
    const r = [];
    for (let ci = 0; ci < 6; ci++) {
      const u = S.univ[ci]; if (u.prof != null) continue;
      for (const s of [4, 5, 6]) if (u.slots[s] === pid) {
        const d = UNIV[u.id];
        if (d.professor.cost && !canPay(P(S, pid), d.professor.cost)) continue;
        r.push({ ci, s, ok: impact(S, pid, ci) >= s });
      }
    }
    return r;
  }
  function* promote(S, pid, o2 = {}) {
    const list = promotable(S, pid).filter(x => o2.free || x.ok);
    if (!list.length) return false;
    const o = yield* ask(S, pid, 'promote', tr('Promouvoir un étudiant en professeur'), list.map(x => opt('p' + x.ci, UNIV[S.univ[x.ci].id].name + tr(' (Impact ') + impact(S, pid, x.ci) + '/' + x.s + ')', x)).concat(o2.optional ? [opt('no', tr('Non'))] : []), { force: true });
    if (o.key === 'no') return false;
    const u = S.univ[o.ci], d = UNIV[u.id];
    u.slots[o.s] = null; u.prof = pid;
    if (d.professor.cost) pay(S, pid, d.professor.cost);
    log(S, pid, tr('devient professeur à ') + d.name);
    if (d.professor.bonus) yield* gain(S, pid, d.professor.bonus, 'professeur');
    return true;
  }
  function* activateUniv(S, pid, ci) {
    const d = UNIV[S.univ[ci].id];
    log(S, pid, tr('active ') + d.name);
    yield* gain(S, pid, d.activation, d.name);
  }

  // ---------- Influence ----------
  function* activateInfluence(S, pid) {
    const p = P(S, pid), track = hasDisco(p, 2) ? INF_TRACK_LASER : INF_TRACK;
    for (const lv of [6, 4, 2]) if (p.inf >= lv) yield* gain(S, pid, track[lv], tr('piste d\'Influence'));
  }

  // ---------- Espions ----------
  function spyCost(S, pid, ci, spyId, espAction) {
    let lvl = SPY[spyId].level;
    const iu = S.cities[ci].build.iu;
    // Pulsed X-Ray : TES Intelligence Units réduisent de 2, seulement pendant TON action Contre-espionnage
    if (iu != null) lvl -= iu === pid && espAction && hasDisco(P(S, pid), 23) ? 2 : 1;
    return Math.max(0, lvl - RULES.spyDiscount);
  }
  const addCost = (a, b) => { const r = Object.assign({}, a || {}); for (const k in b || {}) r[k] = (r[k] || 0) + b[k]; return r; };
  function cellSlots(S, pid, spyId, extra) {
    const p = P(S, pid), lvl = SPY[spyId].level, red = hasDisco(p, 1) ? 1 : 0, r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      if (p.cell[i][j] != null) continue;
      const c = CELL[i][j];
      if (lvl < c.req - red) continue;
      if ((c.c || extra) && !canPay(p, addCost(c.c, extra))) continue;
      r.push({ i, j });
    }
    return r;
  }
  function availableSpies(S) {
    const r = [];
    S.cities.forEach((c, ci) => CITIES[ci].spySlots.forEach(n => { const s = c.spies[n]; if (s != null && s !== 'X') r.push({ ci, n, id: s }); }));
    return r;
  }
  function* captureSpy(S, pid, sp) {
    const p = P(S, pid);
    const slots = cellSlots(S, pid, sp.id);
    const o = yield* ask(S, pid, 'cell', tr('Placer l\'espion de niveau ') + SPY[sp.id].level + tr(' dans ta cellule'),
      slots.map(x => opt('c' + x.i + x.j, tr('Ligne ') + (x.i + 1) + tr(', colonne ') + (x.j + 1) + (CELL[x.i][x.j].c ? tr(' (coût ') + costText(CELL[x.i][x.j].c) + ')' : '') + (CELL[x.i][x.j].g ? tr(' (bonus)') : ''), x)), { force: true });
    const c = CELL[o.i][o.j];
    if (c.c) pay(S, pid, c.c);
    S.cities[sp.ci].spies[sp.n] = null;
    p.cell[o.i][o.j] = sp.id; p.spies.push(sp.id); p.spyDecade += SPY[sp.id].level;
    log(S, pid, tr('capture un espion de niveau ') + SPY[sp.id].level + tr(' à ') + CITIES[sp.ci].name);
    const iu = S.cities[sp.ci].build.iu;
    if (iu != null && iu !== pid) addVp(S, iu, 1, tr('Intelligence Unit utilisée par un adversaire'));
    if (SPY[sp.id].vp) addVp(S, pid, SPY[sp.id].vp, tr('espion de niveau ') + SPY[sp.id].level);
    if (RULES.spyVp) addVp(S, pid, RULES.spyVp, tr('espion capturé'));
    if (c.g) yield* gain(S, pid, c.g, tr('cellule'));
    if ([0, 1, 2].every(i => p.cell[i][o.j] != null)) yield* columnBonus(S, pid, o.j);
  }
  function* columnBonus(S, pid, j) {
    const p = P(S, pid);
    log(S, pid, tr('complète la colonne ') + (j + 1) + tr(' de sa cellule'));
    if (j === 0) yield* placeStudent(S, pid, { free: true });
    if (j === 1) yield* validateFunding(S, pid, { free: true });
    if (j === 2) yield* takeBackWorker(S, pid);
    if (j === 3) { p.mediaVal = 2; log(S, pid, tr('retourne son marqueur Média sur +2')); }
  }
  // Reprendre un de ses ouvriers posés en ville : il quitte la ville et pourra rejouer cette décennie
  function* takeBackWorker(S, pid) {
    const p = P(S, pid);
    const os = S.cities.map((c, ci) => c.workers.includes(pid) ? opt('r' + ci, tr('Reprendre l\'ouvrier de ') + CITIES[ci].name, { ci }) : null).filter(Boolean);
    if (os.length) {
      const o = yield* ask(S, pid, 'takeBack', tr('Reprendre un de tes ouvriers'), os, { force: true });
      const w = S.cities[o.ci].workers; w.splice(w.lastIndexOf(pid), 1);
      log(S, pid, tr('reprend son ouvrier à ') + CITIES[o.ci].name);
    } else log(S, pid, tr('reprend un ouvrier'));
    p.workers++;
  }
  function* captureWithKnowledge(S, pid, discount) {
    const p = P(S, pid);
    const os = availableSpies(S).map(sp => ({ sp, cost: Math.max(0, spyCost(S, pid, sp.ci, sp.id) - discount) }))
      .filter(x => cellSlots(S, pid, x.sp.id, { k: x.cost }).length).map(x => opt('s' + x.sp.n, tr('Espion niv. ') + SPY[x.sp.id].level + tr(' à ') + CITIES[x.sp.ci].name + ' (' + x.cost + tr(' savoir)'), x));
    if (!os.length) return;
    os.push(opt('no', tr('Ne pas capturer')));
    const o = yield* ask(S, pid, 'spyK', tr('Capturer un espion en dépensant du savoir'), os, { force: true });
    if (o.key === 'no') return;
    pay(S, pid, { k: o.cost });
    yield* captureSpy(S, pid, o.sp);
  }

  // ---------- Projets gouvernementaux ----------
  // Règle : on ne peut pas prendre un Projet gouvernemental d'un type dont on a déjà une carte non validée
  const fundTypeBlocked = (p, t) => p.fundings.some(x => !x.v && FUND[x.id].type === t);
  function fundCondition(S, pid, f) {
    const p = P(S, pid), c = f.condition || {};
    const studentsIn = (filter) => S.univ.reduce((n, u, ci) => n + (filter(ci) && ([4, 5, 6].some(s => u.slots[s] === pid) || u.prof === pid || u.cc === pid) ? 1 : 0), 0); // étudiant OU professeur
    const where = { west: ci => CITIES[ci].col === 0, east: ci => CITIES[ci].col === 1, north: ci => CITIES[ci].row === 0, center: ci => CITIES[ci].row === 1, south: ci => CITIES[ci].row === 2 };
    if (c.students != null && studentsIn(where[c.where] || (() => true)) < c.students) return false;
    if (c.professors != null && S.univ.filter(u => u.prof === pid || u.cc === pid).length < c.professors) return false;
    if (c.studentsOrProfessors != null && S.univ.reduce((n, u) => n + [4, 5, 6].filter(s => u.slots[s] === pid).length + (u.prof === pid) + (u.cc === pid), 0) < c.studentsOrProfessors) return false;
    if (c.cellRow != null && p.cell[c.cellRow - 1].some(x => x == null)) return false;
    if (c.cellColumn != null && [0, 1, 2].some(i => p.cell[i][c.cellColumn - 1] == null)) return false;
    if (c.identicalSpies != null && !Object.values(countBy(p.spies.map(s => SPY[s].level))).some(n => n >= c.identicalSpies)) return false;
    if (c.spies != null && p.spies.length < c.spies) return false;
    if (c.differentSpies != null && new Set(p.spies.map(s => SPY[s].level)).size < c.differentSpies) return false;
    if (c.spyLevelTotal != null && p.spies.reduce((n, s) => n + SPY[s].level, 0) < c.spyLevelTotal) return false;
    if (c.buildings != null && buildingsIn(S, pid, c.where) < c.buildings) return false;
    if (c.fieldStations != null && p.built.fs < c.fieldStations) return false;
    if (c.conferenceCenters != null && p.built.cc < c.conferenceCenters) return false;
    if (c.notoriety != null && notLevel(p) < c.notoriety) return false;
    if (c.patents != null && discoCards(p).length < c.patents) return false;
    if (c.patentTypes && !c.patentTypes.every(t => discoCards(p).some(id => DISCO[id].type === t))) return false;
    if (c.validatedTypes && !c.validatedTypes.every(t => p.fundings.some(x => x.v && FUND[x.id].type === t))) return false;
    if (c.validatedFundings != null && p.fundings.filter(x => x.v && x.id !== f.id).length < c.validatedFundings) return false;
    if (f.cost && !canPay(p, f.cost)) return false;
    return true;
  }
  function countBy(a) { const m = {}; a.forEach(x => m[x] = (m[x] || 0) + 1); return m; }
  function buildingsIn(S, pid, where) {
    const p = P(S, pid); if (!where) return BUILD_KEYS.reduce((n, k) => n + p.built[k], 0);
    const row = { north: 0, center: 1, south: 2 }[where];
    let n = S.fs[row].slots.W.concat(S.fs[row].slots.E).filter(x => x === pid).length;
    for (const ci of [cityAt(row, 0), cityAt(row, 1)]) for (const b of ['iu', 'obs', 'cc', 'found']) if (S.cities[ci].build[b] === pid) n++;
    return n;
  }
  function* validateFunding(S, pid, o2 = {}) {
    const p = P(S, pid);
    const list = p.fundings.map((x, i) => ({ x, i })).filter(({ x }) => !x.v && (o2.free || fundCondition(S, pid, FUND[x.id])));
    if (!list.length) return false;
    const os = list.map(({ x, i }) => opt('v' + i, FUND[x.id].name + ' — ' + FUND[x.id].text, { i }));
    if (o2.optional) os.push(opt('no', tr('Non')));
    const o = yield* ask(S, pid, 'validate', tr('Valider un Projet gouvernemental') + (o2.free ? tr(' (sans condition)') : ''), os, { force: true });
    if (o.key === 'no') return false;
    const fx = p.fundings[o.i], f = FUND[fx.id];
    if (!o2.free && f.cost) pay(S, pid, f.cost);
    fx.v = true;
    log(S, pid, tr('valide « ') + f.name + ' »');
    if (f.reward === 'distinction') yield* takeDistinction(S, pid);
    const same = p.fundings.filter(x => x.v && FUND[x.id].type === f.type).length;
    if (same >= 3 && !p.fundMarker) { p.fundMarker = true; yield* placeMarker(S, pid, tr('Projet gouvernemental'), tr('Tu as validé 3 Projets gouvernementaux du même type : tu places ton marqueur Projet gouvernemental dans une ville. Il te donne +1 d\'Impact dans cette ville jusqu\'à la fin de la partie.')); }
    return true;
  }
  function* placeMarker(S, pid, what, why) {
    const cap = S.n === 2 ? 1 : 2;
    const os = S.cities.map((c, ci) => ({ c, ci })).filter(({ c }) => c.markers.length < cap).map(({ ci }) => opt('m' + ci, CITIES[ci].name, { ci }));
    if (!os.length) return;
    const o = yield* ask(S, pid, 'marker', why || (tr('Placer ton marqueur ') + what + tr(' (+1 Impact dans la ville)')), os, { force: true });
    S.cities[o.ci].markers.push(pid);
    log(S, pid, tr('place son marqueur ') + what + tr(' à ') + CITIES[o.ci].name);
  }
  function* takeFunding(S, pid, id) {
    const p = P(S, pid), f = FUND[id];
    const already = p.fundings.filter(x => x.v && FUND[x.id].type === f.type).length;
    p.fundings.push({ id, v: false });
    log(S, pid, tr('prend le Projet gouvernemental « ') + f.name + ' »');
    yield* gain(S, pid, { [FUND_BONUS[f.type]]: 1 + already }, tr('Projet gouvernemental ') + FUND_NAMES[f.type]);
  }
  function refillFundRow(S) { S.fundRow = S.fundRow.filter(x => x != null); while (S.fundRow.length < 5 && S.fundDeck.length) S.fundRow.unshift(S.fundDeck.shift()); }

  // ---------- Brevets ----------
  function discoSlotsFree(p) { return [0, 1, 2, 3, 4, 5].filter(i => p.disco[i] == null); }
  function* fileDisco(S, pid, id, o2 = {}) {
    const p = P(S, pid);
    let slot;
    if (o2.slot != null) slot = o2.slot;
    else {
      const os = discoSlotsFree(p).filter(i => o2.free || canPay(p, { k: dsc(i) })).map(i => opt('d' + i, tr('Emplacement ') + (i + 1) + ' (' + dsc(i) + tr(' savoir)'), { i }));
      slot = (yield* ask(S, pid, 'discoSlot', tr('Où poser « ') + DISCO[id].name + ' » ?', os, { force: true })).i;
    }
    if (!o2.free) pay(S, pid, { k: dsc(slot) });
    p.disco[slot] = id;
    log(S, pid, tr('dépose le Brevet « ') + DISCO[id].name + ' »');
    const mult = hasDisco(p, 20) && o2.action ? 2 : 1;
    for (const nb of [slot - 1, slot + 1]) {
      if (nb < 0 || nb > 5 || p.disco[nb] == null) continue;
      const link = DISCO_LINK[Math.min(slot, nb)];
      if (link) for (let m = 0; m < mult; m++) yield* gain(S, pid, link, tr('connexion de Brevets'));
    }
    yield* discoImmediate(S, pid, id);
    if (discoCards(p).length === 4 && !p.patentMarker) { p.patentMarker = true; yield* placeMarker(S, pid, tr('Brevet'), tr('Tu as 4 Brevets : tu places ton marqueur Brevet dans une ville. Il te donne +1 d\'Impact dans cette ville jusqu\'à la fin de la partie.')); }
    if (DISCO[id].type === 'instant' && id !== 33) yield* doAction(S, pid, INSTANT_ACTION[id], discoCards(p).length, { fixed: true });
  }
  function* discoImmediate(S, pid, id) {
    const p = P(S, pid);
    switch (id) {
      case 1: return yield* captureWithKnowledge(S, pid, 0);
      case 2: case 15: case 18: return addInf(S, pid, 1);
      case 3: return yield* validateFunding(S, pid, { free: true });
      case 4: case 13: return yield* placeStudent(S, pid, { free: true });
      case 17: return yield* moveTrain(S, pid, 1, true);
      case 19: case 25: p.c += 1; return;
      case 30: return yield* addNot(S, pid, 1);
      case 22: case 28: return addMedia(S, pid, 1);
      case 23: case 29: return addInf(S, pid, 2);
      case 24: return yield* promote(S, pid, { free: true });
      case 27: p.b += 2; return;
      case 33: p.c += 1; return addVp(S, pid, 2 * discoCards(p).length, 'Microscope'); // + 1 crédit immédiat
    }
  }
  const INSTANT_ACTION = { 31: 'research', 32: 'build', 34: 'espionage', 35: 'logistics', 36: 'funding' };
  function refillDiscoRow(S) { S.discoRow = S.discoRow.filter(x => x != null); while (S.discoRow.length < 5 && S.discoDeck.length) S.discoRow.push(S.discoDeck.shift()); }

  // ---------- Construction ----------
  function nextBuildIdx(p, b) { return p.built[b] < BUILD[b].levels.length ? p.built[b] : -1; }
  function buildCost(S, pid, b) {
    const p = P(S, pid), i = p.built[b];
    let c = { fs: { b: i + 1 }, iu: { b: 2 }, obs: { b: S.n }, cc: { b: 4 }, found: { b: 4, c: 1 } }[b];
    if (hasDisco(p, 21)) c = Object.assign({}, c, { b: Math.max(0, c.b - 1) });
    return c;
  }
  function buildSpots(S, pid, b) {
    const r = [];
    if (b === 'fs') {
      const cap = S.n === 2 ? 1 : 2;
      for (let row = 0; row < 3; row++) for (const side of ['W', 'E']) {
        const sl = S.fs[row].slots[side]; if (sl.includes(pid)) continue;
        if (sl.filter(x => x != null).length < cap) r.push({ row, side, ci: cityAt(row, side === 'W' ? 0 : 1) });
      }
    } else {
      for (let ci = 0; ci < 6; ci++) {
        if (S.cities[ci].build[b] != null) continue;
        if (b === 'cc' && ![4, 5, 6].some(s => S.univ[ci].slots[s] === pid)) continue;
        r.push({ ci });
      }
    }
    return r;
  }
  function buildable(S, pid, b, apLeft, o2 = {}) {
    const p = P(S, pid), i = nextBuildIdx(p, b);
    if (i < 0) return false;
    const lvl = BUILD[b].levels[i];
    if (!o2.ignoreLevel && (lvl > notLevel(p) || lvl > apLeft)) return false;
    if (!canPay(p, o2.cost || buildCost(S, pid, b))) return false;
    return buildSpots(S, pid, b).length > 0;
  }
  function* doBuild(S, pid, b, o2 = {}) {
    const p = P(S, pid), i = p.built[b];
    const spots = buildSpots(S, pid, b);
    const o = yield* ask(S, pid, 'buildSpot', tr('Où construire ') + BUILD[b].name + ' ?', spots.map(s => opt(b === 'fs' ? 'f' + s.row + s.side : 'c' + s.ci, b === 'fs' ? tr('Ligne ') + ROWS[s.row] + tr(', côté ') + (s.side === 'W' ? tr('Ouest') : tr('Est')) : CITIES[s.ci].name, Object.assign({ b }, s))), { force: true });
    pay(S, pid, o2.cost || buildCost(S, pid, b));
    p.built[b]++;
    log(S, pid, tr('construit ') + BUILD[b].name + ' (' + CITIES[o.ci].name + ')');
    if (b === 'fs') {
      const sl = S.fs[o.row].slots[o.side]; sl[sl.indexOf(null)] = pid;
      const tile = D.fieldstations.tiles.find(t => t.id === S.fs[o.row].tile);
      if (i === 1) yield* gain(S, pid, tile.bonus, tr('2e Field Station'));
      if (i === 2) { yield* gain(S, pid, tile.bonus, tr('3e Field Station')); yield* gain(S, pid, tile.bonus, tr('3e Field Station')); }
      return;
    }
    S.cities[o.ci].build[b] = pid;
    if (b === 'iu') yield* captureWithKnowledge(S, pid, i === 1 ? 1 : 0);
    if (b === 'obs') addInf(S, pid, i === 0 ? 2 : 4);
    if (b === 'cc') {
      const u = S.univ[o.ci], d = UNIV[u.id];
      const s = [4, 5, 6].find(x => u.slots[x] === pid);
      u.slots[s] = null; u.cc = pid;
      log(S, pid, tr('son étudiant devient professeur (Centre de conférence) à ') + d.name);
      if (d.conference.cost) { if (canPay(p, d.conference.cost)) pay(S, pid, d.conference.cost); }
      if (d.conference.bonus) yield* gain(S, pid, d.conference.bonus, tr('Centre de conférence'));
      if (i === 0) yield* takeDistinction(S, pid);
      if (i === 1) yield* anyAction(S, pid, 3);
    }
    if (b === 'found') {
      const t = S.cities[o.ci].foundToken; S.cities[o.ci].foundToken = null;
      if (t) { addVp(S, pid, FOUND[t].vp, tr('jeton Foundation')); yield* foundationBonus(S, pid, FOUND[t].bonus); }
    }
  }
  function* foundationBonus(S, pid, bonus) {
    if (!bonus) return;
    const [k, v] = bonus.split(':');
    const map = { influence: { inf: +v }, knowledge: { k: +v }, notoriety: { not: +v }, credit: { c: +v }, media: { media: +v } };
    if (map[k]) return yield* gain(S, pid, map[k], 'Foundation');
    if (k === 'train') return yield* moveTrain(S, pid, +v, true);
    if (k === 'anyAction') return yield* anyAction(S, pid, +v);
    if (k === 'freeStudent' || k === 'promoteStudentFree' || k === 'validateFunding' || k === 'activateInfluence')
      return yield* special(S, pid, { freeStudent: 'freeStudent', promoteStudentFree: 'promoteFree', validateFunding: 'validateFree', activateInfluence: 'activateInfluence' }[k]);
  }

  // ---------- Actions ----------
  function* anyAction(S, pid, ap) {
    const o = yield* ask(S, pid, 'anyAction', tr('Effectuer une action avec ') + ap + (ap > 1 ? tr(' points') : tr(' point')) + tr(' d\'action'), ACTIONS.map(a => opt(a, ACTION_NAMES[a])), { force: true });
    yield* doAction(S, pid, o.key, ap, { fixed: true });
  }
  function* doAction(S, pid, action, ap, o2 = {}) {
    const p = P(S, pid);
    log(S, pid, ACTION_NAMES[action] + tr(' avec ') + ap + (ap > 1 ? tr(' points') : tr(' point')) + tr(' d\'action'));
    if (action === 'logistics') {
      const max = Math.min(ap + trainExtra(p) + (hasDisco(p, 19) ? (RULES.telemetry != null ? RULES.telemetry : 1) : 0), RULES.trainCap || 99);
      yield* moveTrain(S, pid, max, true);
    }
    if (action === 'patent') {
      let left = ap;
      while (true) {
        const os = S.discoRow.map((id, i) => ({ id, i, cost: DISCO_ROW_COST[i] })).filter(x => x.id != null && x.cost <= left && discoSlotsFree(p).some(s => canPay(p, { k: dsc(s) })))
          .map(x => opt('d' + x.id, DISCO[x.id].name + ' (' + x.cost + tr(' pt)'), x));
        if (!os.length) break;
        os.push(opt('done', tr('Terminer')));
        const o = yield* ask(S, pid, 'pickDisco', tr('Choisir un Brevet (') + left + (left > 1 ? tr(' points') : tr(' point')) + (left > 1 ? tr(' restants') : tr(' restant')) + ')', os, { force: true });
        if (o.key === 'done') break;
        left -= o.cost; S.discoRow[o.i] = null; // case vide : les autres cartes gardent leur coût ; la rangée glisse et se complète à la fin du tour
        yield* fileDisco(S, pid, o.id, { action: true });
      }
    }
    if (action === 'espionage') {
      let left = ap;
      while (true) {
        const os = availableSpies(S).map(sp => ({ sp, cost: spyCost(S, pid, sp.ci, sp.id, true) })).filter(x => x.cost <= left && cellSlots(S, pid, x.sp.id).length)
          .map(x => opt('s' + x.sp.n, tr('Espion niv. ') + SPY[x.sp.id].level + tr(' à ') + CITIES[x.sp.ci].name + ' (' + x.cost + tr(' pt)'), x));
        if (!os.length) break;
        os.push(opt('done', tr('Terminer')));
        const o = yield* ask(S, pid, 'pickSpy', tr('Capturer un espion (') + left + (left > 1 ? tr(' points') : tr(' point')) + (left > 1 ? tr(' restants') : tr(' restant')) + ')', os, { force: true });
        if (o.key === 'done') break;
        left -= o.cost;
        yield* captureSpy(S, pid, o.sp);
      }
    }
    if (action === 'funding') {
      let left = ap;
      if (hasDisco(p, 22)) yield* anyBonus(S, pid, 1);
      while (true) {
        const os = S.fundRow.map((id, i) => ({ id, i, cost: FUND_ROW_COST[i + (5 - S.fundRow.length)] })).filter(x => x.id != null && x.cost <= left && !fundTypeBlocked(p, FUND[x.id].type))
          .map(x => opt('f' + x.id, FUND[x.id].name + ' [' + FUND_NAMES[FUND[x.id].type] + '] (' + x.cost + tr(' pt)'), x));
        if (left >= 3) for (const t of FUND_TYPES) if (!fundTypeBlocked(p, t) && S.fundDeck.some(id => FUND[id].type === t)) os.push(opt('t' + t, tr('Chercher un Projet gouvernemental ') + FUND_NAMES[t] + tr(' dans la pioche (3 pts)'), { type: t, cost: 3 }));
        if (!os.length) break;
        os.push(opt('done', tr('Terminer')));
        const o = yield* ask(S, pid, 'pickFunding', tr('Prendre un Projet gouvernemental (') + left + (left > 1 ? tr(' points') : tr(' point')) + (left > 1 ? tr(' restants') : tr(' restant')) + ')', os, { force: true });
        if (o.key === 'done') break;
        left -= o.cost;
        if (o.type) {
          const idx = S.fundDeck.findIndex(id => FUND[id].type === o.type);
          const id = S.fundDeck.splice(idx, 1)[0]; shuffle(S.fundDeck, S.rnd);
          yield* takeFunding(S, pid, id);
        } else {
          S.fundRow[o.i] = null; // case vide jusqu'à la fin du tour (coûts inchangés)
          yield* takeFunding(S, pid, o.id);
        }
      }
    }
    if (action === 'build') {
      let left = ap;
      while (true) {
        const os = BUILD_KEYS.filter(b => buildable(S, pid, b, left)).map(b => opt(b, BUILD[b].name + ' (' + BUILD[b].levels[p.built[b]] + tr(' pt, ') + costText(buildCost(S, pid, b)) + ')', { b }));
        if (!os.length) break;
        os.push(opt('done', tr('Terminer')));
        const o = yield* ask(S, pid, 'pickBuild', tr('Construire (') + left + (left > 1 ? tr(' points') : tr(' point')) + (left > 1 ? tr(' restants') : tr(' restant')) + ')', os, { force: true });
        if (o.key === 'done') break;
        left -= BUILD[o.b].levels[p.built[o.b]];
        yield* doBuild(S, pid, o.b);
      }
    }
    if (action === 'research') {
      yield* placeStudent(S, pid, { optional: true });
      let left = ap, k = UNIV_ORDER.indexOf(S.dean);
      for (let step = 1; step <= 5 && left > 0; step++) {
        const ci = UNIV_ORDER[(k + step) % 6], u = S.univ[ci];
        const has = [4, 5, 6].some(s => u.slots[s] === pid) || (hasDisco(p, 24) && (u.prof === pid || u.cc === pid));
        if (!has) continue;
        left--; yield* activateUniv(S, pid, ci);
      }
      S.dean = UNIV_ORDER[(k + 1) % 6];
      log(S, pid, tr('le Doyen va à ') + UNIV[S.univ[S.dean].id].name);
    }
  }

  // ---------- Tour d'un joueur ----------
  function freeActions(S, pid, used) {
    const p = P(S, pid), os = [];
    if (!used.validate && p.fundings.some(x => !x.v && fundCondition(S, pid, FUND[x.id]))) os.push(opt('fv', tr('Action gratuite : valider un Projet gouvernemental')));
    if (!used.promote && promotable(S, pid).some(x => x.ok)) os.push(opt('fp', tr('Action gratuite : promouvoir un étudiant')));
    if (!used.once) for (const id of discoCards(p)) if (DISCO[id].type === 'oncePerGame' && !p.used[id] && onceOk(S, pid, id)) os.push(opt('fo' + id, tr('Action gratuite : utiliser « ') + DISCO[id].name + ' »', { id }));
    for (const id of discoCards(p)) if (DISCO[id].type === 'oncePerDecade' && id !== 14 && !p.tapped[id] && decadeOk(S, pid, id)) os.push(opt('fd' + id, tr('Activer « ') + DISCO[id].name + tr(' » (1 fois par décennie)'), { id }));
    return os;
  }
  function onceOk(S, pid, id) {
    const ci = actionCity(S, DISCO[id].region), p = P(S, pid);
    if (impact(S, pid, ci) < 4) return false;
    if (id === 8) return (buildable(S, pid, 'cc', 9, { ignoreLevel: true, cost: { k: 3 } }) || buildable(S, pid, 'found', 9, { ignoreLevel: true, cost: { k: 3 } }));
    if (id === 12) return canPay(p, { b: 1, c: 1 });
    if (id === 10) return p.fundings.some(x => !x.v);
    if (id === 11) return p.students > 0 && discoCards(p).length >= 2;
    return true;
  }
  function decadeOk(S, pid, id) {
    const p = P(S, pid);
    if (id === 16) return p.c >= 1;
    if (id === 17) return p.built.fs > 0;
    if (id === 13) return S.univ.some(u => [4, 5, 6].some(s => u.slots[s] === pid) || u.prof === pid || u.cc === pid);
    if (id === 18) return availableSpies(S).some(sp => cellSlots(S, pid, sp.id, { k: Math.max(0, spyCost(S, pid, sp.ci, sp.id) - 1) }).length);
    return true;
  }
  function* useOnce(S, pid, id) {
    const p = P(S, pid); p.used[id] = true;
    log(S, pid, tr('utilise « ') + DISCO[id].name + ' »');
    if (id === 7) return yield* moveTrain(S, pid, RULES.rocket != null ? RULES.rocket : 5, true);
    if (id === 8) {
      const os = ['cc', 'found'].filter(b => buildable(S, pid, b, 9, { ignoreLevel: true, cost: { k: 3 } })).map(b => opt(b, BUILD[b].name));
      const o = yield* ask(S, pid, 'penicillin', tr('Construire pour 3 savoir'), os, { force: true });
      return yield* doBuild(S, pid, o.key, { cost: { k: 3 } });
    }
    if (id === 9) { const n = new Set(p.spies.map(s => SPY[s].level)).size; return yield* gain(S, pid, { inf: n, b: n }, 'Radar'); }
    if (id === 10) { yield* validateFunding(S, pid, { free: true }); return yield* validateFunding(S, pid, { free: true }); }
    if (id === 11) { const n = Math.floor(discoCards(p).length / 2); for (let i = 0; i < n; i++) yield* placeStudent(S, pid, { free: true }); return; }
    if (id === 12) { pay(S, pid, { b: 1, c: 1 }); return yield* anyAction(S, pid, 4); }
  }
  function* useDecade(S, pid, id) {
    const p = P(S, pid); p.tapped[id] = true;
    log(S, pid, tr('active « ') + DISCO[id].name + ' »');
    if (id === 13) {
      const os = S.univ.map((u, ci) => ({ u, ci })).filter(({ u }) => [4, 5, 6].some(s => u.slots[s] === pid) || u.prof === pid || u.cc === pid).map(({ ci }) => opt('u' + ci, UNIV[S.univ[ci].id].name, { ci }));
      const o = yield* ask(S, pid, 'spaceSuit', tr('Gagner le bonus d\'une de tes universités'), os, { force: true });
      return yield* activateUniv(S, pid, o.ci);
    }
    if (id === 15) return yield* activateInfluence(S, pid);
    if (id === 16) { p.c -= 1; return addVp(S, pid, 5, tr('Particle Accelerator')); }
    if (id === 17) {
      const os = [];
      for (let row = 0; row < 3; row++) if (['W', 'E'].some(side => S.fs[row].slots[side].includes(pid))) os.push(opt('f' + row, tr('Field Station ligne ') + ROWS[row], { row, tile: S.fs[row].tile }));
      const o = yield* ask(S, pid, 'radio', tr('Activer une de tes Field Stations'), os, { force: true });
      return yield* gain(S, pid, D.fieldstations.tiles.find(t => t.id === S.fs[o.row].tile).bonus, tr('Field Station'));
    }
    if (id === 18) return yield* captureWithKnowledge(S, pid, 1); // X−1 savoir (et −1 de plus avec une Intelligence Unit)
  }
  function* placeWorker(S, pid, ci) {
    const p = P(S, pid), city = S.cities[ci], cap = S.n + 1;
    if (city.workers.length === cap - 1) p.c -= 1;
    city.workers.push(pid); p.workers--;
    S.lastPlace = { pid, ci, n: (S.lastPlace ? S.lastPlace.n : 0) + 1 };
    const action = city.action;
    log(S, pid, tr('pose un ouvrier à ') + CITIES[ci].name + ' (' + ACTION_NAMES[action] + ')');
    // Observatory adverse
    const ob = city.build.obs;
    if (ob != null && ob !== pid && P(S, ob).inf >= 1) {
      const o = yield* ask(S, ob, 'observatory', pname(S, pid) + tr(' pose dans ta ville avec Observatory : activer ta piste d\'Influence en dépensant 1 Influence ?'), [opt('yes', tr('Oui')), opt('no', tr('Non'))], { force: true });
      if (o.key === 'yes') { yield* activateInfluence(S, ob); const q = P(S, ob); q.inf -= 1; const sp = q.spent || (q.spent = {}); sp.inf = (sp.inf || 0) + 1; }
    }
    const row = CITIES[ci].row, col = CITIES[ci].col;
    const inRow = S.cities.reduce((n, c, i) => n + (CITIES[i].row === row ? c.workers.filter(x => x === pid).length : 0), 0);
    const inCol = S.cities.reduce((n, c, i) => n + (CITIES[i].col === col ? c.workers.filter(x => x === pid).length : 0), 0);
    let ap = Math.max(inRow, inCol) + (city.build.cc != null ? 1 : 0);
    if (hasDisco(p, 14) && !p.tapped[14]) {
      const o = yield* ask(S, pid, 'camera', tr('Utiliser Instant Camera (+2 points d\'action, 1 fois par décennie) ?'), [opt('yes', tr('Oui')), opt('no', tr('Non'))], { force: true });
      if (o.key === 'yes') { p.tapped[14] = true; ap += 2; }
    }
    if (p.inf > 0) {
      const os = []; for (let i = 0; i <= p.inf; i++) os.push(opt('i' + i, i === 0 ? tr('Aucune Influence') : tr('Dépenser ') + i + tr(' Influence (') + (ap + i) + tr(' points)'), { n: i }));
      const o = yield* ask(S, pid, 'spendInf', tr('Tu as ') + ap + (ap > 1 ? tr(' points') : tr(' point')) + tr(' d\'action pour ') + ACTION_NAMES[action] + tr('. Dépenser de l\'Influence ?'), os, { force: true });
      p.inf -= o.n; ap += o.n; if (o.n) { const sp = p.spent || (p.spent = {}); sp.inf = (sp.inf || 0) + o.n; sp.infAp = (sp.infAp || 0) + o.n; } // statistiques
    }
    p.acts[action] = (p.acts[action] || 0) + 1; if (p.first.length < 3) p.first.push(action);
    yield* doAction(S, pid, action, ap);
  }
  function* turn(S, pid) {
    const p = P(S, pid), used = {};
    let done = false;
    S.current = pid;
    while (true) {
      const os = freeActions(S, pid, used);
      if (!done) {
        for (let ci = 0; ci < 6; ci++) {
          const c = S.cities[ci], cap = S.n + 1;
          if (c.workers.length >= cap) continue;
          if (c.workers.length === cap - 1 && p.c < 1) continue;
          os.push(opt('w' + ci, tr('Poser un ouvrier : ') + ACTION_NAMES[c.action] + ' (' + CITIES[ci].name + ')' + (c.workers.length === cap - 1 ? tr(' — 1 crédit') : ''), { ci }));
        }
        os.push(opt('wb', tr('Poser un ouvrier sur ton plateau (1 crédit + 2 bonus différents)')));
      } else os.push(opt('end', tr('Fin du tour')));
      const o = yield* ask(S, pid, 'turn', tr('Ton tour'), os, { force: true });
      if (o.key === 'end') { refillDiscoRow(S); refillFundRow(S); break; } // les rangées se complètent à la fin du tour du joueur
      if (o.key === 'fv') { used.validate = true; yield* validateFunding(S, pid, { optional: true }); continue; }
      if (o.key === 'fp') { used.promote = true; yield* promote(S, pid, { optional: true }); continue; }
      if (o.key.startsWith('fo')) { used.once = true; yield* useOnce(S, pid, o.id); continue; }
      if (o.key.startsWith('fd')) { yield* useDecade(S, pid, o.id); continue; }
      if (o.key === 'wb') {
        p.workers--; p.c += 1; p.acts.board = (p.acts.board || 0) + 1; if (p.first.length < 3) p.first.push('board'); log(S, pid, tr('pose un ouvrier sur son plateau'));
        yield* anyBonus(S, pid, 2, true); done = true; continue;
      }
      yield* placeWorker(S, pid, o.ci); done = true;
    }
  }

  // ---------- Fin de décennie ----------
  function* decadeEnd(S) {
    const d = S.decade;
    log(S, null, tr('— Fin des années ') + DECADES[d] + ' —');
    S.log[S.log.length - 1].endDecade = d;
    for (const pid of S.order) {
      const p = P(S, pid);
      yield* activateInfluence(S, pid);
      if (hasDisco(p, 2)) addInf(S, pid, 1);
      const types = new Set(p.fundings.filter(x => x.v).map(x => FUND[x.id].type)).size;
      addVp(S, pid, (hasDisco(p, 3) ? FUND_VP_COMPOSITE : FUND_VP)[types], tr('Projets gouvernementaux validés'));
      p.cell.forEach((row, i) => { if (row.every(x => x != null)) addVp(S, pid, CELL_ROW_VP[i], tr('ligne ') + (i + 1) + tr(' de la cellule')); });
      for (const id of discoCards(p)) if (DISCO[id].type === 'income') addVp(S, pid, incomeVp(S, pid, id), DISCO[id].name);
    }
    // Guerre froide
    const tot = S.players.map(p => p.spyDecade), lo = Math.min(...tot), hi = Math.max(...tot);
    if (lo !== hi) { // égalité totale : rien ne se passe
    S.players.forEach(p => { if (p.spyDecade === lo) { if (p.media > 0) { addMedia(S, p.id, -1); log(S, p.id, tr('Guerre froide : recule d\'une case en Média')); } else addVp(S, p.id, -2, tr('Guerre froide')); } });
    S.players.forEach(p => { if (p.spyDecade === hi) { if (p.media < 5) { addMedia(S, p.id, 1); log(S, p.id, tr('Guerre froide : avance d\'une case en Média')); } else addVp(S, p.id, 2, tr('Guerre froide')); } });
    }
    // Impact scientifique
    S.cities.forEach((c, ci) => {
      const t = IMPACT[c.impact]; if (t.decade !== DECADES[d]) return;
      for (const p of S.players) { const im = impact(S, p.id, ci, d);
        if (im >= t.threshold) addVp(S, p.id, notLevel(p) * t.multiplier, tr('Impact ') + CITIES[ci].name);
        else if (RULES.impactPartial && im === t.threshold - 1) addVp(S, p.id, notLevel(p) * (t.multiplier - 1), tr('Impact ') + CITIES[ci].name); }
      c.impactFlipped = true;
    });
    // Fin de manche : les espions capturés sont retournés sur leur verso (gris)
    S.players.forEach(p => { p.spyDecade = 0; p.tapped = {}; p.cellBack = p.cell.map(r => r.map(x => x != null)); });
    if (d === 2) return;
    // Ordre du tour : Média décroissant, égalité = au-dessus de la pile (dernier arrivé)
    S.order = S.players.map(p => p.id).sort((a, b) => (P(S, b).media - P(S, a).media) || (P(S, b).mediaStamp - P(S, a).mediaStamp));
    S.order.slice().reverse().forEach(pid => { P(S, pid).media = 0; P(S, pid).mediaStamp = ++S.stamp; });
    // Espions
    S.cities.forEach(c => { for (const n in c.spies) if (c.spies[n] !== 'X') c.spies[n] = null; });
    placeSpies(S, d + 1);
    // Brevets : 2 de gauche sous la pioche
    S.discoRow = S.discoRow.filter(x => x != null); S.discoDeck.push(...S.discoRow.splice(0, 2)); refillDiscoRow(S);
    // Projets gouvernementaux : 2 de droite sous la pioche
    S.fundRow = S.fundRow.filter(x => x != null); S.fundDeck.push(...S.fundRow.splice(-2, 2)); refillFundRow(S);
    S.cities.forEach(c => c.workers = []);
    S.players.forEach(p => p.workers = 6);
  }
  function incomeVp(S, pid, id) {
    const p = P(S, pid);
    if (id === 25) return discoCards(p).length;
    if (id === 26) return (RULES.insMult != null ? RULES.insMult : 2) * trainImpact(p);
    if (id === 27) return BUILD_KEYS.reduce((n, b) => n + (p.built[b] ? (b === 'found' ? 2 : 1) : 0), 0);
    if (id === 28) return new Set(p.fundings.filter(x => x.v).map(x => FUND[x.id].type)).size;
    if (id === 29) return new Set(p.spies.map(s => SPY[s].level)).size;
    if (id === 30) return S.univ.reduce((n, u) => n + [4, 5, 6].filter(s => u.slots[s] === p.id).length + (u.prof === p.id) + (u.cc === p.id), 0);
    return 0;
  }
  function placeSpies(S, d) {
    const list = shuffle(D.spies.spies.filter(s => s.decade === DECADES[d] && s.minPlayers <= S.n).map(s => s.id), S.rnd);
    for (let n = 1; n <= 12 && list.length; n++) {
      const ci = CITIES.findIndex(c => c.spySlots.includes(n));
      if (S.cities[ci].spies[n] === 'X') continue;
      S.cities[ci].spies[n] = list.shift();
    }
  }

  // ---------- Décompte final ----------
  function distValue(S, pid, tid) {
    const p = P(S, pid), t = DIST[tid];
    const studentsCol = col => S.univ.reduce((n, u, ci) => n + (CITIES[ci].col === col ? [4, 5, 6].filter(s => u.slots[s] === pid).length + (u.prof === pid) + (u.cc === pid) : 0), 0);
    const types = countBy(discoCards(p).map(id => DISCO[id].type)), ftypes = countBy(p.fundings.filter(x => x.v).map(x => FUND[x.id].type));
    const per = {
      distinctionTile: p.distinctions.length, differentSpy: new Set(p.spies.map(s => SPY[s].level)).size, pairOfSpies: Math.floor(p.spies.length / 2),
      patent: discoCards(p).length, patentOfMostCommonType: Math.max(0, ...Object.values(types)), notorietyLevel: notLevel(p),
      remainingInfluence: p.inf, mediaSpace: p.media, differentBuildingType: BUILD_KEYS.reduce((n, b) => n + (p.built[b] ? (b === 'found' ? 2 : 1) : 0), 0),
      differentBigBuilding: ['obs', 'cc', 'found'].filter(b => p.built[b]).length, knowledge: Math.min(3, p.k), blueprint: Math.min(3, p.b), credit: Math.min(2, p.c),
      studentOrProfessorWest: studentsCol(0), studentOrProfessorEast: studentsCol(1), cityWith3Impact: S.cities.filter((c, ci) => impact(S, pid, ci) >= 3).length,
      fundingOfMostCommonType: Math.max(0, ...Object.values(ftypes)), differentValidatedFunding: Object.keys(ftypes).length,
    }[t.per];
    return t.vp * per;
  }
  function finalScore(S) {
    S.scores = S.players.map(p => {
      const r = { pendant: p.vp, professeurs: 0, distinctions: 0, impact: 0, ressources: 0, financements: 0 };
      S.univ.forEach(u => {
        const d = UNIV[u.id];
        if (u.prof === p.id) r.professeurs += Math.min(6 * d.professor.mult, distValue(S, p.id, u.dist) * d.professor.mult);
        if (u.cc === p.id) r.professeurs += Math.min(6 * d.conference.mult, distValue(S, p.id, u.dist) * d.conference.mult);
      });
      p.distinctions.forEach(t => r.distinctions += Math.min(6, distValue(S, p.id, t)));
      S.cities.forEach((c, ci) => { const t = IMPACT[c.impact]; if (t.decade !== 1970 && impact(S, p.id, ci, 2) >= t.endgame.threshold) r.impact += t.endgame.vp; });
      r.ressources = Math.floor((p.k + p.b + 2 * p.c) / 4);
      r.financements = -2 * p.fundings.filter(x => !x.v).length;
      r.total = r.pendant + r.professeurs + r.distinctions + r.impact + r.ressources + r.financements;
      return r;
    });
    const best = Math.max(...S.scores.map(s => s.total));
    let w = S.players.filter((p, i) => S.scores[i].total === best).map(p => p.id);
    if (w.length > 1) { const m = Math.max(...w.map(i => P(S, i).media)); w = w.filter(i => P(S, i).media === m); }
    if (w.length > 1) { const st = Math.max(...w.map(i => P(S, i).mediaStamp)); w = w.filter(i => P(S, i).mediaStamp === st); }
    S.winners = w;
  }

  // ---------- Mise en place ----------
  function setup(cfg) {
    const n = cfg.players.length;
    const S = { n, rngA: cfg.seed >>> 0, decade: 0, log: [], stamp: 0, over: false, cfg }; S.rnd = mkRnd(S); const r = S.rnd;
    S.players = cfg.players.map((pl, i) => ({
      id: i, name: pl.name, color: pl.color || ['blue', 'green', 'red', 'yellow'][i], bot: pl.bot || null,
      vp: 5, k: 0, b: 0, c: 0, inf: 0, notIdx: 0, media: 0, mediaVal: 1, mediaStamp: 0, workers: 6, students: 6,
      train: { pos: -1, tile: null, level1: false, laps: 0 }, built: { fs: 0, iu: 0, obs: 0, cc: 0, found: 0 },
      cell: [[null, null, null, null], [null, null, null, null], [null, null, null, null]], cellBack: [[false, false, false, false], [false, false, false, false], [false, false, false, false]], spies: [], spyDecade: 0,
      disco: [null, null, null, null, null, null], used: {}, tapped: {}, pendingInstant: [], fundings: [], distinctions: [],
      patentMarker: false, fundMarker: false, acts: {}, spent: {}, first: [],
    }));
    const actions = shuffle(ACTIONS.slice(), r), impacts = shuffle(D.impact.tiles.map(t => t.id), r);
    const fTok = shuffle(D.foundations.tokens.map(t => t.id), r);
    S.cities = CITIES.map((c, ci) => ({ action: actions[ci], impact: impacts[ci], foundToken: fTok[ci], workers: [], build: { iu: null, obs: null, cc: null, found: null }, markers: [], spies: Object.fromEntries(c.spySlots.map(x => [x, null])) }));
    S.unusedFound = fTok.slice(6);
    // Brevets : 24 de base + 6 Revenu ou Instantané
    const fifth = cfg.fifthType || (r() < .5 ? 'income' : 'instant');
    S.fifthType = fifth;
    S.discoDeck = shuffle(D.patents.cards.filter(c => !['income', 'instant'].includes(c.type) || c.type === fifth).map(c => c.id), r);
    S.discoRow = S.discoDeck.splice(0, 5);
    S.fundDeck = shuffle(D.fundings.cards.map(c => c.id), r);
    S.fundRow = S.fundDeck.splice(0, 5);
    S.fs = shuffle(D.fieldstations.tiles.map(t => t.id), r).map(t => ({ tile: t, slots: { W: n === 2 ? [null] : [null, null], E: n === 2 ? [null] : [null, null] } }));
    // Universités
    const univs = cfg.universities || (cfg.firstGame ? D.universities.universities.filter(u => u.recommended).map(u => u.id) : D.universities.universities.map(u => u.id));
    const chosen = shuffle(univs.slice(), r).slice(0, 6);
    const tst = cfg.test && cfg.test.start; if (tst && !chosen.includes(tst.id)) chosen[5] = tst.id; // test : carte de départ imposée
    const dist = shuffle(D.distinctions.tiles.map(t => t.id), r);
    S.univ = chosen.map((id, ci) => ({ id, slots: { 4: null, 5: null, 6: null }, prof: null, cc: null, dist: dist[ci] }));
    S.distPile = dist.slice(6); S.distRow = S.distPile.splice(0, 3);
    S.univ.forEach(u => { if (UNIV[u.id].slots[6] === 'foundationTokenAtSetup') u.token = S.unusedFound.shift(); });
    S.cairoPile = shuffle(D.cairo_tokens.tokens.map(t => t.id), r);
    // Blocage des espions à 2-3 joueurs
    if (n < 4) shuffle([...Array(12).keys()].map(i => i + 1), r).slice(0, n === 2 ? 5 : 3).forEach(num => { const ci = CITIES.findIndex(c => c.spySlots.includes(num)); S.cities[ci].spies[num] = 'X'; });
    placeSpies(S, 0);
    S.trainL1 = shuffle(D.train.level1.map(t => t.id), r).slice(0, n + 1);
    // Doyen + combinaisons de départ
    const startIds = shuffle(S.univ.map(u => u.id), r); // carte de départ n = université n
    if (tst && startIds[0] === tst.id) [startIds[0], startIds[1]] = [startIds[1], startIds[0]];
    S.dean = S.univ.findIndex(u => u.id === startIds[0]);
    const sf = shuffle(D.fundings.startingCards.map(c => c.id), r), st = shuffle(D.train.starting.map(t => t.id), r);
    S.combos = startIds.slice(1, n + 2 - (RULES.combosN ? 1 : 0)).map((s, i) => ({ start: s, fund: sf[i], train: st[i] }));
    S.order = shuffle([...Array(n).keys()], r);
    S.order0 = S.order.slice(); // ordre du tour au départ (statistiques)
    S.order.forEach(pid => S.players[pid].mediaStamp = ++S.stamp);
    if (cfg.test) S.test = cfg.test; // tests d'équilibrage : { train: { pid, tile }, gift: { pid, id } }
    return S;
  }
  function* startChoice(S, pid) {
    const o = yield* ask(S, pid, 'combo', tr('Choisir ta combinaison de départ'), S.combos.map((c, i) => opt('c' + i, START[c.start].university + ' + ' + FUND[c.fund].name + tr(' + train ') + c.train, { i })), { force: true });
    const c = S.combos.splice(o.i, 1)[0], p = P(S, pid);
    if (S.test && S.test.start && S.test.start.pid === pid && c.start !== S.test.start.id) { const ot = S.combos.find(x => x.start === S.test.start.id); if (ot) ot.start = c.start; c.start = S.test.start.id; }
    const s = START[c.start];
    p.start = c;
    log(S, pid, tr('choisit ') + s.university);
    const g = s.gain;
    p.k += g.knowledge || 0; p.b += g.blueprint || 0; p.c += g.credit || 0; addInf(S, pid, g.influence || 0);
    if (g.vp) addVp(S, pid, g.vp, tr('départ'));
    const ci = S.univ.findIndex(u => u.id === c.start);
    S.univ[ci].slots[4] = pid; p.students--;
    { const b = slotBonus(S, ci, 4); if (b) yield* gainFoundationOr(S, pid, b, tr('emplacement d\'étudiant')); } // bonus de l'emplacement 4 (La Sorbonne −2 PV, Melbourne +2 crédits)
    p.fundings.push({ id: c.fund, v: false });
    yield* gain(S, pid, { [FUND_BONUS[FUND[c.fund].type]]: 1 }, tr('Projet gouvernemental de départ'));
    p.train.tile = c.train;
    if (S.test && S.test.train && S.test.train.pid === pid) p.train.tile = c.train = S.test.train.tile;
    yield* gain(S, pid, TRAIN_START[c.train].immediate, tr('tuile Train de départ'));
    if (/^train:\d+$/.test(s.extra || '')) yield* moveTrain(S, pid, +s.extra.slice(6), true);
    if (s.extra === 'freeFieldStation') { if (buildSpots(S, pid, 'fs').length) yield* doBuild(S, pid, 'fs', { cost: {} }); }
    if (s.extra === 'discoveryChoose1of3') {
      const three = S.discoDeck.splice(0, 3);
      const o2 = yield* ask(S, pid, 'startDisco', tr('Choisir un Brevet (posé gratuitement sur l\'emplacement 1)'), three.map(id => opt('d' + id, DISCO[id].name, { id })), { force: true });
      S.discoDeck.push(...three.filter(x => x !== o2.id));
      yield* fileDisco(S, pid, o2.id, { free: true, slot: 0 });
    }
    if (s.extra === 'foundationChoose1of3') {
      const three = S.unusedFound.splice(0, 3);
      const o2 = yield* ask(S, pid, 'startFound', tr('Choisir le bonus d\'un jeton Foundation'), three.map(id => opt('f' + id, FOUND[id].text, { id })), { force: true });
      addVp(S, pid, FOUND[o2.id].vp, tr('jeton Foundation')); yield* foundationBonus(S, pid, FOUND[o2.id].bonus);
    }
  }

  // ---------- Partie ----------
  function* main(S) {
    // Reprise possible depuis une copie de l'état prise au début d'un tour (S.started, S.inDecade, S.ti)
    if (!S.started) {
      if (RULES.lateCredit) S.order.forEach((pid, i) => { P(S, pid).c += RULES.lateCredit * i; });
      for (const pid of S.order.slice().reverse()) yield* startChoice(S, pid);
      if (S.test && S.test.gift && !S.test.gift.at) { // test : Brevet donné gratuitement au départ (retiré de la pioche / rangée)
        const { pid, id } = S.test.gift, p = P(S, pid);
        S.discoDeck = S.discoDeck.filter(x => x !== id); const ri = S.discoRow.indexOf(id); if (ri >= 0) { S.discoRow.splice(ri, 1); refillDiscoRow(S); }
        yield* fileDisco(S, pid, id, { free: true, slot: p.disco[0] == null ? 0 : 1 });
      }
      S.started = true; S.decade = 0;
    }
    for (; S.decade < 3; S.decade++) {
      if (!S.inDecade) { log(S, null, tr('— Années ') + DECADES[S.decade] + ' —'); S.round = 0; S.ti = S.order.length; S.inDecade = true; }
      if (S.round === 0 && S.test && S.test.gift && S.test.gift.at === S.decade && !S.giftDone) { // test : Brevet donné au début d'une décennie
        S.giftDone = true; const { pid, id } = S.test.gift, p = P(S, pid);
        S.discoDeck = S.discoDeck.filter(x => x !== id); const ri = S.discoRow.indexOf(id); if (ri >= 0) { S.discoRow[ri] = null; refillDiscoRow(S); }
        const fr = p.disco.findIndex(x => x == null); if (fr >= 0 && !S.players.some(q => q.disco.includes(id))) yield* fileDisco(S, pid, id, { free: true, slot: fr });
      }
      while (true) {
        if (S.ti >= S.order.length) { if (!S.players.some(p => p.workers > 0)) break; S.round++; S.ti = 0; }
        const pid = S.order[S.ti];
        if (P(S, pid).workers > 0) { S.turnMark = true; yield* turn(S, pid); }
        S.ti++;
      }
      S.inDecade = false;
      yield* decadeEnd(S);
    }
    S.decade = 2; finalScore(S); S.over = true;
    log(S, null, tr('Fin de la partie'));
  }

  class Game {
    constructor(cfg, moves = []) {
      this.cfg = cfg; this.moves = []; this.S = setup(cfg); this.gen = main(this.S);
      this._step(undefined);
      for (const m of moves) this.choose(m);
    }
    _step(v) {
      const r = this.gen.next(v); this.ask = r.done ? null : r.value;
      // Début d'un tour : on garde une copie de l'état pour pouvoir simuler la suite sans rejouer toute la partie
      if (this.S.turnMark) { this.S.turnMark = false; if (!this.noSnap) this.snap = { S: cloneState(this.S), n: this.moves.length }; }
    }
    choose(key) { if (!this.ask) throw new Error(tr('Partie terminée')); this.moves.push(key); this._step(key); }
    // Copie de la partie, suivie des coups `keys` : repart de la copie du début du tour en cours (rapide)
    fork(keys = []) {
      const b = this.snap; if (!b) return new Game(this.cfg, this.moves.concat(keys));
      const h = Object.create(Game.prototype);
      h.cfg = this.cfg; h.S = cloneState(b.S); h.S.turnMark = false; h.gen = main(h.S); h.moves = this.moves.slice(0, b.n); h.snap = b;
      h.noSnap = true; h._step(undefined); h.noSnap = false;
      for (let i = b.n; i < this.moves.length; i++) h.choose(this.moves[i]);
      for (const k of keys) h.choose(k);
      return h;
    }
    get state() { return this.S; }
  }

  // Langue : traduit les constantes et les textes des données (les noms de cartes restent en anglais)
  const ORIG = { actions: Object.assign({}, ACTION_NAMES), res: Object.assign({}, RES_NAMES), b6: Object.assign({}, BONUS6_NAMES), fund: Object.assign({}, FUND_NAMES),
    cities: CITIES.map(c => c.name), rows: ROWS.slice(), cols: COLS.slice(), build: Object.fromEntries(BUILD_KEYS.map(b => [b, BUILD[b].name])),
    dist: D.distinctions.tiles.map(x => x.text), found: D.foundations.tokens.map(x => x.text), fundt: D.fundings.cards.concat(D.fundings.startingCards).map(x => x.text), disco: D.patents.cards.map(x => x.effect) };
  function setLang(lang) {
    if (!I18) return; I18.lang = lang;
    const C = (lang !== 'fr' && I18.consts[lang]) || null, X = (lang !== 'fr' && I18.data[lang]) || null;
    Object.assign(ACTION_NAMES, C ? C.actions : ORIG.actions); Object.assign(RES_NAMES, C ? C.res : ORIG.res); Object.assign(BONUS6_NAMES, C ? C.b6 : ORIG.b6); Object.assign(FUND_NAMES, C ? C.fund : ORIG.fund);
    CITIES.forEach((c, i) => c.name = C ? C.cities[i] : ORIG.cities[i]); (C ? C.rows : ORIG.rows).forEach((r, i) => ROWS[i] = r); (C ? C.cols : ORIG.cols).forEach((r, i) => COLS[i] = r);
    BUILD_KEYS.forEach(b => BUILD[b].name = C ? C.build[b] : ORIG.build[b]);
    D.distinctions.tiles.forEach((x, i) => x.text = X ? X.dist[x.id] : ORIG.dist[i]);
    D.foundations.tokens.forEach((x, i) => x.text = X ? X.found[x.id] : ORIG.found[i]);
    D.fundings.cards.concat(D.fundings.startingCards).forEach((x, i) => x.text = X ? X.fund[x.id] : ORIG.fundt[i]);
    D.patents.cards.forEach((x, i) => x.effect = X ? X.disco[x.id] : ORIG.disco[i]);
  }
  const CL = { RULES, Game, setLang, t: tr, D, CITIES, ROWS, COLS, UNIV_ORDER, TRAIN, DECADES, ACTIONS, ACTION_NAMES, RES_NAMES, BONUS6_NAMES, FUND_TYPES, FUND_NAMES, NOT_LEVEL, NOT_GATE, BUILD, BUILD_KEYS, CELL, CELL_ROW_VP, DISCO_SLOT_COST, DISCO_ROW_COST, FUND_ROW_COST, DISCO, FUND, SPY, DIST, FOUND, UNIV, START, IMPACT, CAIRO, TRAIN_START, TRAIN_L1, impact, trainImpact, notLevel, distValue, fundCondition, incomeVp };
  if (typeof module !== 'undefined') module.exports = CL; else root.CL = CL;
})(typeof self !== 'undefined' ? self : this);
