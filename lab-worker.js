/* Worker du laboratoire : reçoit d'abord les données du Google Sheet (si la page les a chargées), puis charge le moteur */
importScripts('data.js', 'i18n.js', 'sheetmap.js');
self.onmessage = e => {
  if (e.data && e.data.type === 'init') {
    if (e.data.sheets) CL_SHEET.apply(CL_DATA, CL_I18N, e.data.sheets);
    importScripts('engine.js', 'bots-weights.js', 'bots.js', 'train.js', 'lab.js');
    if (e.data.botW) CLBots.setWeights(e.data.botW);
  }
};
