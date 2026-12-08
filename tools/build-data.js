// node tools/build-data.js : regroupe data/*.json dans data.js (navigateur + Node)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data'), out = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) out[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
fs.writeFileSync(path.join(__dirname, '..', 'data.js'),
  '/* Généré par tools/build-data.js — ne pas modifier à la main */\n(function (root) {\n  const D = ' + JSON.stringify(out) + ';\n  if (typeof module !== "undefined") module.exports = D; else root.CL_DATA = D;\n})(typeof self !== "undefined" ? self : this);\n');
console.log('data.js :', Object.keys(out).join(', '));
