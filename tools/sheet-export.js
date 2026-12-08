// node tools/sheet-export.js [onglet] : valeurs à écrire dans le Google Sheet (JSON), une entrée par onglet.
// Les textes qui commencent par = + - @ sont préfixés d'une apostrophe pour rester du texte.
const D = require('../data.js'), I = require('../i18n.js'), SM = require('../sheetmap.js');
const R = SM.toRows(D, I), only = process.argv[2];
const safe = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
const out = {};
for (const k in R) if (!only || k === only) out[k] = R[k].map(r => r.map(safe));
console.log(JSON.stringify(out));
