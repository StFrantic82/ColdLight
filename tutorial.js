/* Cold Light — tutoriel (règles en 10 étapes, fr / en / de). */
(function (root) {
  const STEPS = [
    { img: ['img/board.webp'],
      fr: ['Le but du jeu', 'En 3 décennies (1950, 1960, 1970), faites progresser votre institut : le joueur qui a le plus de points de victoire (PV) à la fin gagne. Une bonne partie tourne autour de 100 PV.'],
      en: ['Goal of the game', 'Over 3 decades (1950, 1960, 1970), grow your institute: the player with the most victory points (VP) at the end wins. A good game is around 100 VP.'],
      de: ['Spielziel', 'In 3 Jahrzehnten (1950, 1960, 1970) baut ihr euer Institut aus: Wer am Ende die meisten Siegpunkte (SP) hat, gewinnt. Ein gutes Spiel liegt bei etwa 100 SP.'] },
    { img: ['img/action/logistics.webp', 'img/action/patent.webp', 'img/action/espionage.webp', 'img/action/funding.webp', 'img/action/build.webp', 'img/action/research.webp'],
      fr: ['Poser un ouvrier', 'À votre tour, posez 1 de vos 6 ouvriers dans une des 6 villes : vous faites l\'action de sa tuile. Une ville accepte N+1 ouvriers (N = joueurs) ; le dernier emplacement coûte 1 crédit. Vous pouvez aussi poser sur votre plateau perso : 1 crédit + 2 bonus différents.'],
      en: ['Place a worker', 'On your turn, place 1 of your 6 workers in one of the 6 cities: you take the action of its tile. A city holds N+1 workers (N = players); the last spot costs 1 credit. You may also place on your player board: 1 credit + 2 different bonuses.'],
      de: ['Arbeiter setzen', 'In deinem Zug setzt du 1 deiner 6 Arbeiter in eine der 6 Städte und führst die Aktion ihres Plättchens aus. Eine Stadt fasst N+1 Arbeiter (N = Spieler); der letzte Platz kostet 1 Kredit. Du kannst auch auf dein Tableau setzen: 1 Kredit + 2 verschiedene Boni.'] },
    { img: [],
      fr: ['La force de l\'action', 'Vos points d\'action = vos ouvriers sur la même ligne OU la même colonne que la ville (celui-ci compris), + 1 si un Centre de conférence s\'y trouve, + l\'Influence que vous dépensez. Bien placer ses ouvriers, c\'est préparer des actions puissantes.'],
      en: ['Action strength', 'Your action points = your workers in the same row OR column as the city (this one included), +1 if a Conference Center is there, + any Influence you spend. Placing workers well sets up powerful actions.'],
      de: ['Aktionsstärke', 'Deine Aktionspunkte = deine Arbeiter in derselben Reihe ODER Spalte wie die Stadt (dieser mitgezählt), +1 bei einem Konferenzzentrum, + ausgegebener Einfluss. Gut gesetzte Arbeiter ergeben starke Aktionen.'] },
    { img: ['img/disco/2.webp', 'img/disco/16.webp', 'img/disco/7.webp'],
      fr: ['Dépôt de brevets', 'Prenez des Brevets dans la rangée (coût en points d\'action au-dessus de chaque carte) et posez-les sous votre plateau en payant du savoir. Deux Brevets voisins donnent un bonus de connexion. Symboles : ∞ permanent, 1x une fois par partie, flèche une fois par décennie (cliquez la carte), A action améliorée, éclair effet immédiat.'],
      en: ['Patent filing', 'Take Patents from the row (action-point cost above each card) and place them under your board by paying knowledge. Two neighbouring Patents give a connection bonus. Symbols: ∞ ongoing, 1x once per game, arrow once per decade (click the card), A upgraded action, lightning immediate effect.'],
      de: ['Patentanmeldung', 'Nimm Patente aus der Reihe (Aktionspunktkosten über jeder Karte) und lege sie gegen Wissen unter dein Tableau. Zwei benachbarte Patente geben einen Verbindungsbonus. Symbole: ∞ dauerhaft, 1x einmal pro Spiel, Pfeil einmal pro Jahrzehnt (Karte anklicken), A verbesserte Aktion, Blitz sofort.'] },
    { img: ['img/spy/1.webp', 'img/spy/22.webp', 'img/spy/31.webp'],
      fr: ['Contre-espionnage', 'Capturez des espions dans les villes pour leur niveau en points d\'action et placez-les dans votre cellule (le niveau doit atteindre celui de la case). Lignes complètes : PV à chaque fin de décennie ; colonnes complètes : bonus immédiats. Une Intelligence Unit réduit le niveau des espions de sa ville.'],
      en: ['Espionage', 'Capture spies in the cities for their level in action points and place them in your cell (the level must reach the slot\'s). Complete rows: VP at each decade end; complete columns: immediate bonuses. An Intelligence Unit lowers spy levels in its city.'],
      de: ['Spionageabwehr', 'Fange Spione in den Städten für ihre Stufe in Aktionspunkten und setze sie in deine Zelle (die Stufe muss die des Feldes erreichen). Volle Reihen: SP am Ende jedes Jahrzehnts; volle Spalten: Sofortboni. Ein Geheimdienst senkt die Spionstufen seiner Stadt.'] },
    { img: ['img/fund/1.webp', 'img/fund/13.webp', 'img/fund/31.webp'],
      fr: ['Projets gouvernementaux', 'Prenez des Projets gouvernementaux (coût au-dessus de la carte) : vous gagnez le bonus de leur couleur, plus 1 par Projet gouvernemental validé de cette couleur. Validez-les ensuite en remplissant leur condition (action gratuite). Chaque fin de décennie : 0-2-4-7-10-15 PV selon le nombre de couleurs validées. Non validé en fin de partie : −2 PV.'],
      en: ['Government projects', 'Take Fundings (cost above the card): gain the bonus of their colour, +1 per validated Funding of that colour. Then validate them by meeting their condition (free action). Each decade end: 0-2-4-7-10-15 VP for the number of colours validated. Not validated at game end: −2 VP.'],
      de: ['Regierungsprojekte', 'Nimm Förderungen (Kosten über der Karte): Du erhältst den Bonus ihrer Farbe, +1 je erfüllter Förderung dieser Farbe. Erfülle sie dann über ihre Bedingung (freie Aktion). Am Ende jedes Jahrzehnts: 0-2-4-7-10-15 SP je nach Zahl erfüllter Farben. Am Spielende nicht erfüllt: −2 SP.'] },
    { img: [],
      fr: ['Construction et Notoriété', 'Votre Notoriété débloque les bâtiments (et multiplie vos PV d\'Impact). Un bâtiment coûte autant de points d\'action que son niveau, plus des blueprints. Field Station sur la voie ferrée, Intelligence Unit, Observatory, Centre de conférence et Foundation dans les villes : chacun a un effet immédiat et compte pour l\'Impact.'],
      en: ['Construction and Notoriety', 'Your Notoriety unlocks buildings (and multiplies your Impact VP). A building costs as many action points as its level, plus blueprints. Field Station on the railway; Intelligence Unit, Observatory, Conference Center and Foundation in cities: each has an immediate effect and counts for Impact.'],
      de: ['Bau und Bekanntheit', 'Deine Bekanntheit schaltet Gebäude frei (und multipliziert deine Einfluss-SP). Ein Gebäude kostet so viele Aktionspunkte wie seine Stufe, plus Baupläne. Field Station an der Bahn; Geheimdienst, Observatorium, Konferenzzentrum und Stiftung in den Städten: jedes hat einen Soforteffekt und zählt für den Einfluss.'] },
    { img: ['img/univ/1.webp', 'img/univ/5.webp'],
      fr: ['Colloque et universités', 'Payez 1 crédit pour placer un étudiant dans une université, puis activez autant d\'universités où vous êtes présent que vos points d\'action, en partant du Doyen. Avec assez d\'Impact dans la ville, un étudiant devient professeur (action gratuite) et marque la Distinction de l\'université en fin de partie.'],
      en: ['Research and universities', 'Pay 1 credit to place a student in a university, then activate as many universities where you are present as your action points, starting after the Dean. With enough Impact in the city, a student becomes a professor (free action) and scores the university\'s Distinction at game end.'],
      de: ['Kolloquium und Universitäten', 'Zahle 1 Kredit für einen Studenten in einer Universität, dann aktiviere so viele deiner Universitäten wie Aktionspunkte, beginnend nach dem Dekan. Mit genug Einfluss in der Stadt wird ein Student Professor (freie Aktion) und wertet am Ende die Auszeichnung der Universität.'] },
    { img: ['img/train/sa.webp', 'img/train/la.webp'],
      fr: ['Logistique et train', 'Avancez votre train d\'autant de cases que vos points d\'action : chaque tronçon traversé rapporte ses ressources, et vous pouvez activer les Field Stations sur le passage. Après votre premier tour complet, choisissez une amélioration de train. Le train compte pour l\'Impact de la ville où il s\'arrête.'],
      en: ['Logistics and train', 'Move your train as many spaces as your action points: each stretch crossed gives its resources, and you may activate Field Stations on the way. After your first full lap, choose a train upgrade. The train counts for Impact in the city where it stops.'],
      de: ['Logistik und Zug', 'Bewege deinen Zug um so viele Felder wie Aktionspunkte: Jeder Abschnitt bringt seine Ressourcen, und du kannst Field Stations unterwegs aktivieren. Nach deiner ersten vollen Runde wählst du eine Zugverbesserung. Der Zug zählt für den Einfluss seiner Haltestadt.'] },
    { img: ['img/impact/1.webp', 'img/impact/1b.webp'],
      fr: ['Fin de décennie', 'Revenus (piste d\'Influence, Projets gouvernementaux, lignes de cellule), Guerre froide (le plus grand capteur d\'espions avance au Média, le plus petit recule), puis Impact : dans les 2 villes de la décennie, si votre Impact atteint le seuil, vous marquez Notoriété × 2 ou × 3. Les tuiles se retournent et rapportent encore en fin de partie.'],
      en: ['End of a decade', 'Income (Influence track, Fundings, cell rows), Cold War (the top spy catcher advances on Media, the lowest goes back), then Impact: in the 2 cities of the decade, if your Impact reaches the threshold, you score Notoriety × 2 or × 3. The tiles flip and score again at game end.'],
      de: ['Ende eines Jahrzehnts', 'Einkommen (Einflussleiste, Förderungen, Zellenreihen), Kalter Krieg (wer die meisten Spione fing, rückt auf der Medienleiste vor, wer die wenigsten, zurück), dann Einfluss: In den 2 Städten des Jahrzehnts erhältst du Bekanntheit × 2 oder × 3, wenn du die Schwelle erreichst. Die Plättchen werden umgedreht und werten am Spielende erneut.'] },
  ];
  const UI = { fr: ['Tutoriel', 'Précédent', 'Suivant', 'Fermer', 'Étape'], en: ['Tutorial', 'Previous', 'Next', 'Close', 'Step'], de: ['Tutorial', 'Zurück', 'Weiter', 'Schließen', 'Schritt'] };
  let i = 0, el = null;
  function lang() { return (root.CL_I18N && root.CL_I18N.lang) || 'fr'; }
  function render() {
    const L = lang(), s = STEPS[i], [title, text] = s[L] || s.fr, u = UI[L] || UI.fr;
    el.querySelector('.tt-k').textContent = u[0] + ' · ' + u[4] + ' ' + (i + 1) + ' / ' + STEPS.length;
    el.querySelector('h3').textContent = title;
    el.querySelector('p').textContent = text;
    el.querySelector('.tt-img').innerHTML = s.img.map(src => '<img src="' + src + '" alt="">').join('');
    el.querySelector('.tt-img').classList.toggle('wide', s.img.length === 1 && /board/.test(s.img[0]));
    el.querySelector('.tt-dots').innerHTML = STEPS.map((_, k) => '<span class="' + (k === i ? 'on' : '') + '"></span>').join('');
    el.querySelector('.tt-prev').textContent = u[1]; el.querySelector('.tt-next').textContent = i === STEPS.length - 1 ? u[3] : u[2];
    el.querySelector('.tt-prev').disabled = i === 0; el.querySelector('.tt-x').setAttribute('aria-label', u[3]);
  }
  function open() {
    if (!el) {
      el = document.createElement('div'); el.className = 'tt-back hidden'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML = '<div class="tt"><button class="tt-x">✕</button><div class="tt-k"></div><h3></h3><div class="tt-img"></div><p></p><div class="tt-nav"><button class="tt-prev"></button><div class="tt-dots"></div><button class="tt-next primary"></button></div></div>';
      document.body.appendChild(el);
      el.querySelector('.tt-x').onclick = close; el.onclick = e => { if (e.target === el) close(); };
      el.querySelector('.tt-prev').onclick = () => { if (i > 0) { i--; render(); } };
      el.querySelector('.tt-next').onclick = () => { if (i < STEPS.length - 1) { i++; render(); } else close(); };
      document.addEventListener('keydown', e => { if (el.classList.contains('hidden')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') el.querySelector('.tt-next').click(); if (e.key === 'ArrowLeft') el.querySelector('.tt-prev').click(); });
    }
    i = 0; render(); el.classList.remove('hidden'); el.querySelector('.tt-next').focus();
  }
  function close() { el.classList.add('hidden'); }
  root.CLTutorial = { open };
})(typeof self !== 'undefined' ? self : this);
