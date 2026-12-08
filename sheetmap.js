/* Cold Light — correspondance entre les données du jeu (data.js + textes anglais d'i18n.js) et le Google Sheet « Cold Light — game data (EN) ».
   Même code dans le navigateur (lecture du Sheet au démarrage) et dans Node (export vers le Sheet). */
(function (root) {
  const SHEET_ID = '1xPbp__p478X3hlDOfnrA7x4xbdy565yA8ND7MRdkL1w'; // Google Sheet « Cold Light — game data (EN) » (Drive de l'auteur, lecture par lien)
  // Onglets : liste d'éléments, colonnes, et texte anglais éventuel (rangé dans I18N.data.en[en][id])
  const TABS = [
    { name: 'Patents', list: D => D.patents.cards, skip: ['immediate', 'effect', 'rule', 'note'], en: 'disco', enCol: 'effect (EN)' },
    { name: 'Government projects', list: D => D.fundings.cards, skip: ['text'], en: 'fund', enCol: 'condition text (EN)' },
    { name: 'Starting projects', list: D => D.fundings.startingCards, skip: ['text'], en: 'fund', enCol: 'condition text (EN)' },
    { name: 'Universities', list: D => D.universities.universities, skip: ['text'] },
    { name: 'Starting cards', list: D => D.starting.cards, skip: ['text'] },
    { name: 'Distinctions', list: D => D.distinctions.tiles, skip: ['text'], en: 'dist', enCol: 'text (EN)' },
    { name: 'Foundations', list: D => D.foundations.tokens, skip: ['text'], en: 'found', enCol: 'text (EN)' },
    { name: 'Impact tiles', list: D => D.impact.tiles, skip: [] },
    { name: 'Train starting', list: D => D.train.starting, skip: [] },
    { name: 'Train level 1', list: D => D.train.level1, skip: [] },
    { name: 'Spies', list: D => D.spies.spies, skip: ['front', 'back'] },
    { name: 'Field Stations', list: D => D.fieldstations.tiles, skip: [] },
    { name: 'Cairo tokens', list: D => D.cairo_tokens.tokens, skip: [] },
    { name: 'Action tiles', list: D => D.actions.tiles, skip: ['name', 'fileName'], enConst: 'actions', enCol: 'name (EN)' },
  ];
  const isObj = v => v !== null && typeof v === 'object';
  const cell = v => v === undefined ? '' : v === null ? 'null' : isObj(v) ? JSON.stringify(v) : v;
  function parse(s) {
    if (s === undefined) return undefined;
    s = String(s).trim();
    if (s === '') return undefined;
    if (s === 'null') return null;
    if (/^(true|false|vrai|faux)$/i.test(s)) return /^(true|vrai)$/i.test(s);
    if (/^-?\d+(\.\d+)?$/.test(s)) return +s;
    if (/^[\[{"]/.test(s)) { try { return JSON.parse(s); } catch (e) { } }
    return s;
  }
  function columns(tab, D) {
    const keys = [];
    tab.list(D).forEach(o => Object.keys(o).forEach(k => { if (!tab.skip.includes(k) && !keys.includes(k)) keys.push(k); }));
    return keys;
  }
  // Export : { onglet: [[en-têtes], [ligne], ...] }
  function toRows(D, I18N) {
    const out = {};
    for (const tab of TABS) {
      const keys = columns(tab, D), head = keys.slice();
      if (tab.enCol) head.push(tab.enCol);
      const rows = [head];
      tab.list(D).forEach(o => {
        const r = keys.map(k => cell(o[k]));
        if (tab.en) r.push((I18N.data.en[tab.en] || {})[o.id] || '');
        if (tab.enConst) r.push((I18N.consts.en[tab.enConst] || {})[o.id] || '');
        rows.push(r);
      });
      out[tab.name] = rows;
    }
    return out;
  }
  // Import : applique les lignes du Sheet (par id) aux données et aux textes anglais. Retourne le nombre de valeurs changées.
  function apply(D, I18N, sheets) {
    let n = 0;
    for (const tab of TABS) {
      const rows = sheets[tab.name]; if (!rows || rows.length < 2) continue;
      const head = rows[0].map(h => String(h).trim()), idc = head.indexOf('id'); if (idc < 0) continue;
      const list = tab.list(D);
      rows.slice(1).forEach(r => {
        const id = parse(r[idc]); if (id === undefined) return;
        const o = list.find(x => String(x.id) === String(id)); if (!o) return;
        head.forEach((h, i) => {
          if (h === 'id' || h === '') return;
          if (h === tab.enCol) {
            const v = r[i] == null ? '' : String(r[i]).trim(); if (!v) return;
            const box = tab.en ? (I18N.data.en[tab.en] = I18N.data.en[tab.en] || {}) : (I18N.consts.en[tab.enConst] = I18N.consts.en[tab.enConst] || {});
            if (box[o.id] !== v) { box[o.id] = v; n++; }
            return;
          }
          if (tab.skip.includes(h)) return;
          const v = parse(r[i]); if (v === undefined) return;
          if (JSON.stringify(o[h]) !== JSON.stringify(v)) { o[h] = v; n++; }
        });
      });
    }
    return n;
  }
  // CSV (RFC 4180)
  function parseCSV(t) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  // Navigateur : lit chaque onglet du Sheet publié (lecture seule, « tous les utilisateurs disposant du lien »)
  async function load(D, I18N, opts) {
    opts = opts || {};
    const id = opts.id || SHEET_ID; if (!id) return { ok: false, reason: 'no-sheet' };
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null, timer = setTimeout(() => ctrl && ctrl.abort(), opts.timeout || 4000);
    try {
      const sheets = {};
      await Promise.all(TABS.map(async tab => {
        const url = 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(tab.name);
        const res = await fetch(url, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : {});
        if (!res.ok) throw new Error('HTTP ' + res.status);
        sheets[tab.name] = parseCSV(await res.text());
      }));
      clearTimeout(timer);
      return { ok: true, changed: apply(D, I18N, sheets), sheets };
    } catch (e) { clearTimeout(timer); return { ok: false, reason: String(e && e.message || e) }; }
  }
  const SM = { SHEET_ID, TABS, toRows, apply, parseCSV, load };
  if (typeof module !== 'undefined') module.exports = SM; else root.CL_SHEET = SM;
})(typeof self !== 'undefined' ? self : this);
