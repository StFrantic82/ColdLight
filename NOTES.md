# Cold Light — app en ligne

Jeu de Guillaume Montiage & Matthieu Verdier. App : multijoueur en ligne + solo contre IA.

## Artefact Claude
- URL : https://claude.ai/artifact/YS7Vv1rhMtpiaJVdjqnec8 (slug fe8ce5c6-bc4e-4ee9-969f-ff7c8b786471)
- Publication : index.html, data.js, engine.js, bots.js, app.js, img/ (images allégées par tools/build_images.py)

## Bots, tutoriel, stats, en ligne
- Bot unique proposé : Expert (le bot est toujours difficile, choix de l'auteur) ; facile/moyen restent dans bots.js pour les tests. Labo Expert 2 j. : ~92 PV de moyenne, record 159
- Bot v2 : évaluation enrichie (professeurs/Distinctions/tuiles Impact de fin, ressources, adversaire) + poids appris (tests/train.js → bots-weights.js, 14 générations) : appris bat poids de départ 85 % (+15,7 PV) ; Expert appris bat Moyen 7/8 (95 vs 65 PV)
- Laboratoire : résultats gardés dans le navigateur (coldlight-lab, 3000 parties max), filtres joueurs/niveau, comparaison par nombre de joueurs
- Tutoriel : tutorial.js (10 étapes, fr/en/de) ; Statistiques : stats.js + lab.js (+ lab-worker.js) ; historique local coldlight-history
- En ligne : online.js, db de l'artefact (capabilities db + user), doc games/<CODE> {cfg, uids, moves, status, host} ; les bots tournent chez l'hôte ; les amis doivent avoir l'accès Contributeur pour écrire
- Logo éditeur Frost Bite Games : assets/brand, img/frostbite.webp

## GitHub Pages
- https://stfrantic82.github.io/ColdLight/ (branche main, racine) : modes sur cet écran et solo

## Langues
- fr (source), en, de : i18n.js (textes moteur + interface + textes des données) ; noms des cartes et universités en anglais comme imprimés

## Direction graphique
- Rétrofuturiste sobre, affiche scientifique des années 50 (réf. donnée : Manhattan Project) : pétrole #163c41, crème papier, orange signal #e0662a, moutarde #e2a92b ; titres Big Shoulders Display, texte Barlow / Barlow Condensed ; fiches à ombre décalée
- Repère de niveau : de bonnes parties tournent autour de 100 PV (dit par l'auteur) ; les bots v1 font ~45

## Sources
- `assets/boards/` : plateau central, plateaux perso (4 couleurs)
- `assets/patents/` : 36 cartes Brevet + dos
- `data/patents.json` : transcription des Brevets
- Règles : Cold_Light_rules_EN.pdf (prototype, restes d'un ancien thème égyptien)

## Correspondances validées / retenues
- wheat = savoir ; stones = blueprints ; gold = crédit ; Priest = Professeur
- Safe House = Intelligence Unit ; Laboratory = Observatory
- Trade/Craftsmanship/Revolt/University = Logistique/Brevets/Espionnage/Recherche
- Région = ville, identifiée par sa tuile Action
- Rectangle gris « ? » = 1 bonus au choix parmi les 6 onglets du plateau perso (confirmé)
  - Piste d'Influence : case 4 = 1 bonus au choix ; main « ? » sous la case 0 = idem (confirmé « oui », à revérifier en test)
  - Ouvrier sur plateau perso = 1 crédit + 2 bonus différents parmi les 6 (confirmé)
- Connexions Brevets : 1re jonction sans bonus, puis 1 Influence / train / Média / 3 PV (confirmé)
- Train : valeur d'Impact 1 de base, modifiée par la tuile d'amélioration ; l'arrêt appartient à la ville de la zone colorée où il se trouve (confirmé)
- Tuile Impact : dans le rectangle à l'atome de chaque ville (confirmé)

## Financements (confirmé)
- Type = couleur du dos = onglet du plateau perso : marron 1 Influence, rouge 1 savoir, violet 1 Notoriété, vert 1 PV, bleu 1 blueprint, ocre Média +1
- Prendre une carte : bonus de l'onglet + 1 fois par Financement de même couleur déjà validé
- Cartes de départ : Distinction gagnée à la validation
- Advanced Research Seminar : 4 étudiants ou professeurs ; Symposium Speaker : 3 autres Financements validés
- Cartes vertes Nord/Centre/Sud : tout type de bâtiment ; une Field Station compte pour la ligne de sa tuile

## Train (confirmé)
- Tuiles Train : « + » vert = cases en plus à chaque action Logistique ; éclair = bonus unique à la pose
- Une seule amélioration niveau 1 par joueur (premier tour uniquement, pas de 2e tuile)

## Espions (confirmé)
- Identiques = même niveau (personnage cosmétique)
- Niveaux 5 et 6 : +2 / +4 PV à la capture
- Dos 3+ / 4+ : 7/9/12 espions par décennie à 2/3/4 joueurs

## Hypothèses (non confirmées)
- Tuile Action : dans le grand carré pointillé, où se posent aussi les ouvriers
- Jeton Foundation : sur l'emplacement Foundation (« 3 ») de la ville, pris quand on y construit
- Les 2 ronds par ville = emplacements des marqueurs Brevet/Financement (le 2e seulement à 3-4 joueurs)
- Emplacements d'étudiants des universités : 4 / 5 / 6 d'Impact (vu sur Space Suit)

## Réponses du 08/12 (confirmé)
- Terminologie (éditeur) : cartes « Brevets » (EN Patents, DE Patente) ; action « Dépôt de brevets » (EN Patent filing, DE Patentanmeldung)
- Action améliorée (A) : quand tu fais l'action dont l'icône suit le A, tu gagnes le bonus de la carte
- Composite Materials : 10 (coquille) ; Color Television tel quel ; Controlled Fission : 1 étudiant / 2 Brevets
- Laser case 0 : +1 Influence à la fin de chaque décennie
- Cartes Instantané (éclair, 31-36) : effet immédiat au dépôt, pas lié à l'action Dépôt de brevets
- Piste d'Influence normale : la main « ? » = activer la piste (gagner tout ce qui est au-dessus de la main jusqu'à la case atteinte). Ex. marqueur à 6 : 3 PV + 1 bonus au choix + 1 crédit. Pas de bonus propre à la case 0
- Distinctions « = » : type/couleur la plus possédée ; plafond 6/12/18 selon x1/x2/x3
- Départ Bologne : Field Station la plus à gauche gratuite ; Toronto : 1 Brevet parmi 3, posée gratuitement en bas à gauche ;
  Melbourne : bonus d'1 jeton Foundation parmi 3, puis remis dans la boîte ; Le Caire : -3 PV
- Université Melbourne : emplacement 5 = 4 crédits ; Toronto : 1 bonus x2, adversaires x1
- Foundation 9 : promotion sans condition ; tuiles Impact : appariement par fichiers, chaque tuile décompte sa ville
- Tuile Field Station « token » : non utilisée
- Points d'action : ligne OU colonne, la meilleure automatiquement ; Favor marker = marqueur Média

- Super Conductivity = Construction, Optical Fibers = Financement, Pulsed X-Ray = Espionnage : icône Recherche erronée, corrigée dans assets/patents (originaux dans assets/patents/original)

## Bot : jugement à long terme (déc. 2026)
- `bots.js` : `feats(S, pid)` décrit une position (mêmes clés que les poids) ; valeur = somme pondérée. Nouvelles caractéristiques : `fundPot` (projets en main d'un type nouveau), `discoInc` (Brevets de revenu évalués selon l'état actuel), `cellPot` (lignes de cellule pondérées par la chance de trouver les espions manquants).
- `bots-weights.js` contient `byDecade` : un jeu de poids par décennie = ½ poids d'auto-jeu (×2) + ½ régression du score final sur des positions de parties Expert (scripts hors dépôt : gather.js + régression ridge). PV acquis ≥ 1.
- Duels contre l'ancien bot : 70 % puis 58 % de victoires (64 parties chacun), +7 à +26 PV ; PV de projets validés 9,6 → 13,5. Lignes de cellule : pas d'amélioration nette.

## Google Sheet des données (déc. 2026)
- « Cold Light — game data (EN) » : https://docs.google.com/spreadsheets/d/1xPbp__p478X3hlDOfnrA7x4xbdy565yA8ND7MRdkL1w (dossier Drive de l'auteur, lisible par lien)
- `sheetmap.js` : correspondance onglets ↔ data.js (+ textes EN d'i18n) ; `tools/sheet-export.js` produit les valeurs à écrire (via le connecteur Google Sheets)
- Au démarrage (GitHub Pages), index.html lit le Sheet (gviz CSV) avant de charger le moteur ; le Labo transmet les données au worker. Sur claude.ai la page ne peut pas joindre Google (CSP) : data.js seul → resynchroniser data/*.json depuis le Sheet à la demande
- À chaque changement de données dans l'app : réécrire les onglets du Sheet

## Passe d'équilibrage (08/12/2026, bot Expert long terme)
- Base : 130 parties à 2 j. (102,6 PV de moyenne, écart type 26, marge 1er–2e 29), 45 à 3 j., 7 à 4 j.
- Robuste : tuile Train de départ E (+2 déplacements) 80 % à 2 j. et +20 pts à 3-4 j. ; sans tour complet (pas de tuile niv. 1) 26 % ; 1er joueur 55-60 % à 2 j., 44 % à 3 j.
- Non robuste (s'inverse entre 2 j. et 3-4 j.) : cartes de départ, projets de départ.
- Variantes testées (`CL.RULES` dans engine.js, désactivées par défaut ; scripts/variants.js hors dépôt) :
  - E = +1 déplacement + 2 savoir : 80 % → 63 % (130 parties), tuiles resserrées à 44-63 %
  - Impact partiel (seuil −1 → multiplicateur −1) : n'a pas réduit l'écart type ni la marge → abandonné
  - +2 crédits au 2e joueur : n'a pas réduit l'avantage du 1er joueur → abandonné

## Variante de bot « espion » (8 déc.)
`tests/spy-focus.js m e parties graine` : poids espion/cellule × m, +e par action Contre-espionnage (feature `espAct`, 0 par défaut), duel 2 j. contre le bot standard (Revenu, Première partie, niveau moyen).
| m | e | parties | victoires espion | score espion | score standard | actions esp. (esp./std) | espions | lignes pleines |
|---|---|---|---|---|---|---|---|---|
| 1,5 | 0 | 20 | 50 % | 79,7 | 82,8 | 4,7 / 3,1 | 7,3 / 5,9 | 0,55 / 0,4 |
| 2 | 0 | 20 | 50 % | 79,1 | 78,0 | 5,5 / 2,4 | 8,0 / 4,8 | 0,75 / 0,25 |
| 1,5 | 2 | 20 | 55 % | 78,9 | 76,4 | 5,3 / 2,8 | 7,7 / 5,2 | 0,7 / 0,35 |
| 1 | 3 | 20 | 55 % | 81,0 | 80,5 | 4,9 / 3,0 | 7,6 / 5,3 | 0,4 / 0,2 |
| 2 | 2 | 20 | 55 % | 79,7 | 77,6 | 6,0 / 2,2 | 8,6 / 4,2 | 1,0 / 0,25 |
| 3 | 0 | 20 | 40 % | 76,9 | 81,5 | 6,4 / 2,1 | 8,9 / 3,8 | 1,05 / 0,1 |
| 3 | 2 | 20 | 35 % | 77,4 | 83,8 | 6,5 / 2,0 | 9,0 / 3,8 | 1,2 / 0,1 |
| 2 | 5 | 20 | 45 % | 75,8 | 78,5 | 6,6 / 1,9 | 9,0 / 3,6 | 1,0 / 0,1 |
| 1 | 6 | 20 | 55 % | 77,6 | 79,8 | 6,6 / 2,0 | 8,6 / 3,8 | 0,8 / 0,15 |
| 2 | 2 | 40 (autres graines) | 42,5 % | 74,2 | 90,7 | 6,3 / 1,9 | 9,1 / 4,2 | 1,1 / 0,07 |
| 3 | 2 | 40 (autres graines) | 30 % | 72,4 | 90,5 | 6,5 / 1,8 | 9,4 / 4,2 | 1,2 / 0,07 |
Conclusion : un léger penchant espion (≈ +2 actions) est neutre ; le tout-espion (6-7 actions, ~9 espions, 1 ligne pleine) perd 5 à 16 PV. L'espionnage ne rapporte pas assez par action par rapport aux autres pistes.

### Variantes de règles pour l'espionnage (bot espion m=2 e=2 vs standard, 40 parties, graines 2000)
`tests/spy-rules.js <variante>` — hooks `CL.RULES.spyVp`, `CL.RULES.spyDiscount`, `CL.CELL_ROW_VP` (désactivés par défaut).
| Variante | victoires espion | score espion / standard | écart | espions (esp./std) |
|---|---|---|---|---|
| Règle actuelle | 42,5 % | 74,2 / 90,7 | −16,5 | 9,1 / 4,2 |
| Lignes de cellule 6/8/10 | 22,5 % | 74,8 / 87,4 | −12,6 | 8,7 / 4,7 |
| +1 PV par espion capturé | 35 % | 83,4 / 89,8 | −6,4 | 8,8 / 4,9 |
| Espions 1 niveau moins chers | 45 % | 99,5 / 102,4 | −2,9 | 10,5 / 7,1 |
| Lignes 6/8/10 + 1 PV/espion | 37,5 % | 82,0 / 91,9 | −9,9 | 7,8 / 5,9 |

### Bonus de cellule (même protocole, 40 parties)
`bonusUp` = chaque bonus de case +1 (sauf Distinction), case sans bonus ni coût → +1 PV.
| Variante | victoires espion | score espion / standard | écart |
|---|---|---|---|
| Sans coûts de pose | 37,5 % | 80,9 / 89,9 | −9,0 |
| Bonus de cases + | 45 % | 76,4 / 85,4 | −9,0 |
| Sans coûts + bonus + | 45 % | 85,4 / 93,6 | −8,2 |
| Coûts → gains + bonus + | 52,5 % | 100,1 / 102,6 | −2,5 |
| Lignes 6/8/10 + bonus + (coûts gardés) | 45 % | 82,4 / 85,0 | −2,5 |
| Lignes 8/10/12 + bonus + (coûts gardés) | 45 % | 90,4 / 88,4 | +2,0 |

### Valeur des actions (bot standard vs standard, 80 parties = 160 joueurs, `tests/action-value.js`)
Régression score ~ nombre d'actions de chaque type (coefficients relatifs) et écart gagnants − perdants :
| Action | moy./joueur | coef. | gagnant − perdant |
|---|---|---|---|
| Construction | 1,9 | 26,2 | +0,51 |
| Dépôt de brevets | 2,1 | 24,7 | +0,19 |
| Logistique | 2,9 | 21,8 | +1,04 |
| Projet gouv. | 2,2 | 21,1 | +0,09 |
| Contre-espionnage | 3,3 | 17,2 | −0,45 |
| Colloque | 3,1 | 17,0 | −0,25 |
| Plateau perso | 2,6 | 16,7 | −1,10 |
Variante « trainc » (les 2 tronçons crédit ne donnent que 1 crédit) : score moyen 84,5 → 78,1 ; Logistique 2,9 → 2,6 actions ; écart gagnants-perdants en Logistique +1,04 → +0,77 (Logistique reste en tête avec les Brevets).

### Refait au niveau Expert (celui de l'app) — `LEVEL=expert`
Score moyen Expert vs Expert (2 j., Revenu, Première partie) : 93,1 (écart-type 22).
Bot espion vs standard (40 parties) : règle actuelle 88,7 / 98,1 (27,5 % de victoires) ; lignes 6/8/10 + bonus 89,2 / 95,0 (55 %) ; lignes 8/10/12 + bonus 97,9 / 94,2 (57,5 %).
Valeur des actions (80 parties) — coef. / gagnant−perdant : Logistique 18,0 / +0,69 ; Projet gouv. 18,3 / +0,14 ; Construction 18,3 / +0,44 ; Brevets 17,2 / +0,27 ; Colloque 12,7 / −0,14 ; Plateau 11,6 / −0,81 ; Contre-espionnage 11,4 / −0,61.
Variante trainc : score 93,1 → 86,6 ; Logistique 2,97 → 2,64 actions, écart gagnants-perdants inchangé (+0,73).

### Tuile Train de départ E (Expert, 2 j., 120 parties, `tests/train-e.js`)
| Tuile | joueurs | victoires | score | actions Logistique | cases parcourues |
|---|---|---|---|---|---|
| A | 55 | 45 % | 95,6 | 2,75 | 13,5 |
| B | 43 | 42 % | 88,4 | 2,47 | 10,7 |
| C | 41 | 59 % | 94,4 | 3,07 | 15,0 |
| D | 59 | 47 % | 93,5 | 3,37 | 17,3 |
| E | 42 | 60 % | 104,0 | 3,93 | 22,5 |
Duels E contre une autre tuile : 60 % de victoires, +10,1 PV. E + Logistique ≥ 4 : 72 % / 109 PV (autres tuiles + Logistique ≥ 4 : 60 % / 98,5).

### Proposition de tuiles Train de départ équilibrées (Expert, 2 j., `TV=v3 node tests/train-e.js`)
v3 : A Impact 2, +2 crédits +2 Influence · B Impact 3, +2 savoir · C Impact 2, +1 déplacement · D Impact 1, +1 déplacement, +2 blueprints · E Impact 1, +1 déplacement, avancer le train de 2 à la pose.
Résultat sur 240 parties (480 joueurs) : A 47 % / 96,9 · B 50 % / 95,4 · C 50 % / 95,2 · D 51 % / 97,3 · E 53 % / 97,8 (actuel : A 45 · B 42 · C 59 · D 47 · E 60 %, E 104 PV).
Essais intermédiaires : v1 (A +2c+1inf, D +2b+1c) → A 38 %, D 59 % ; v2 (E avance de 3) → E 65 %.

### Tuiles Train appliquées (9 déc.)
Départ (visuels officiels de l'auteur, 9 déc.) : A Impact 2 +3 crédits · B Impact 3 +2 savoir · C Impact 2 +1 dépl. · D Impact 1 +1 dépl. +2 blueprints · E Impact 1 +1 dépl., avance le train de 2 à la pose.
Niveau 1 (w2) : A Impact 3 +3 PV · B Impact 3 +1 crédit · C Impact 2 +3 dépl. +2 savoir · D Impact 2 +2 dépl. +2 Influence · E Impact 3 +1 dépl. +1 savoir.
Mesures niveau 1 (joueurs qui l'ont prise, moyenne ≈ 62 % de victoires car il faut avoir bouclé un tour) — avant : A 58 · B 77 · C 25 (4 prises) · D 27 (11) · E 47 ; w2 : A 61 · B 65 · C 59 · D 63 · E 47 (19 prises). w3 (E +2 savoir +1 Inf.) : E 78 %, trop fort.
Visuels régénérés par `python3 tools/train-tiles.py` (recompose les éléments des tuiles d'origine ; HD dans assets/train/generated). Google Sheet mis à jour (onglets Train starting / Train level 1).
Contrôle avec A = +3 crédits (240 parties) : départ A 44 % · B 53 · C 40 (30 prises) · D 50 · E 56 ; niveau 1 : A 64 · B 67 · C 72 (29) · D 56 · E 38 (21) — écarts dans le bruit sauf peut-être E niveau 1, un peu faible et peu choisie.
Visuels officiels des tuiles niveau 1 intégrés (9 déc.) ; E niveau 1 = +1 blueprint (et non +1 savoir).
