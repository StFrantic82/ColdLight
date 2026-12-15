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

### Déséquilibres par élément (9 déc., Expert, 140 parties à 2 j. + 100 à 3 j., Revenu, Première partie, tuiles Train à jour) — `tests/elements.js`
```
joueurs 580 2j 280 3j 300

## Brevets (Discovery) possédés
26 Inertial Navigation System (income)   n= 116 vict=  59% att= 42% écart=  +17 score=106.2  <<
29 Artificial Satellite (income)         n= 126 vict=  55% att= 42% écart=  +13 score=102.2  <<
8 Penicillin (oncePerGame)               n=  65 vict=  51% att= 40% écart=  +11 score=110.6
21 Super Conductivity (upgradedAction)   n=  56 vict=  52% att= 41% écart=  +10 score=103.6
19 Long-Distance Telemetry (upgradedActi n=  83 vict=  51% att= 41% écart=  +10 score=107.4
18 Automated Telephone Switchboard (once n=  58 vict=  50% att= 41% écart=   +9 score= 96.6
6 Color Television (ongoing)             n=  52 vict=  50% att= 42% écart=   +8 score=102.8
24 Genetic Code (upgradedAction)         n=  81 vict=  46% att= 40% écart=   +6 score= 97.8
28 Birth Control Pill (income)           n=  93 vict=  45% att= 40% écart=   +5 score= 99.4
7 Liquid Fuel Rocket (oncePerGame)       n=  73 vict=  45% att= 40% écart=   +5 score=105.7
2 Laser (ongoing)                        n=  79 vict=  44% att= 40% écart=   +4 score=103.2
15 Fortran Programming Language (oncePer n= 105 vict=  45% att= 41% écart=   +4 score=101.4
11 Controlled Fission (oncePerGame)      n=  73 vict=  45% att= 42% écart=   +4 score=100.5
17 Transatlantic Radio Transmission (onc n=  84 vict=  45% att= 42% écart=   +3 score= 99.2
10 Organ Transplant (oncePerGame)        n=  81 vict=  43% att= 40% écart=   +3 score=101.7
13 Space Suit (oncePerDecade)            n= 118 vict=  45% att= 42% écart=   +3 score=101.1
30 Magnetic Resonance (income)           n= 105 vict=  44% att= 42% écart=   +2 score= 97.9
20 Heat-Resistant Plastic (upgradedActio n=  99 vict=  43% att= 42% écart=   +2 score= 98.4
9 Radar (oncePerGame)                    n=  69 vict=  42% att= 41% écart=   +1 score= 96.2
22 Optical Fibers (upgradedAction)       n=  84 vict=  42% att= 40% écart=   +1 score= 99.1
5 Punch Card System (ongoing)            n=  92 vict=  42% att= 42% écart=   +1 score= 95.0
4 Magnetic Memory (ongoing)              n=  65 vict=  42% att= 41% écart=   +0 score= 94.6
14 Instant Camera (oncePerDecade)        n=  53 vict=  40% att= 40% écart=   -0 score=101.0
25 Multilayer Safety Glass (income)      n= 105 vict=  39% att= 42% écart=   -3 score= 98.7
12 Prestressed Concrete (oncePerGame)    n=  54 vict=  33% att= 39% écart=   -6 score= 95.7
23 Pulsed X-Ray (upgradedAction)         n=  96 vict=  35% att= 41% écart=   -6 score= 98.0
3 Composite Materials (ongoing)          n= 137 vict=  36% att= 42% écart=   -6 score= 99.2
16 Particle Accelerator (oncePerDecade)  n=  85 vict=  35% att= 42% écart=   -6 score= 93.4
27 Photovoltaic Solar Power (income)     n= 100 vict=  35% att= 42% écart=   -7 score= 97.1
1 Microprocessor (ongoing)               n=  56 vict=  32% att= 41% écart=   -9 score= 93.2

## Projets gouv. validés
7 Intercepted Transmission [red]         n=  37 vict=  62% att= 41% écart=  +22 score=113.1  <<
33 Citation Index Milestone [ochre]      n=  77 vict=  57% att= 41% écart=  +16 score=113.5  <<
9 Undercover Lab Inspection [red]        n=  38 vict=  58% att= 42% écart=  +16 score=102.6  <<
14 Shipping Route Optimization [purple]  n=  40 vict=  57% att= 43% écart=  +15 score=102.6
19 Regional Data Center [green]          n=  85 vict=  54% att= 41% écart=  +13 score=104.2  <<
35 Scientific Fellowship Award [ochre]   n=  87 vict=  54% att= 41% écart=  +13 score=110.2  <<
34 Patent Filing [ochre]                 n=  84 vict=  54% att= 41% écart=  +12 score=106.0  <<
2 Faculty Exchange Program [brown]       n= 126 vict=  53% att= 41% écart=  +12 score=103.3  <<
17 International Procurement License [pu n=  50 vict=  54% att= 42% écart=  +12 score=105.3
5 Doctoral School Funding [brown]        n=  76 vict=  51% att= 41% écart=  +11 score= 99.6
32 Ethics Review Approval [ochre]        n=  87 vict=  52% att= 42% écart=  +10 score=107.9
31 International Award Nomination [ochre n=  83 vict=  51% att= 41% écart=  +10 score=103.1
3 Sabbatical Research Leave [brown]      n= 115 vict=  51% att= 42% écart=  +10 score=102.6  <<
36 Interdisciplinary Symposium Speaker [ n= 124 vict=  51% att= 42% écart=   +9 score=103.8  <<
25 Survey Mission [teal]                 n=  65 vict=  51% att= 42% écart=   +9 score=106.2
23 Research Base Reinforcement [green]   n=  39 vict=  49% att= 40% écart=   +9 score=112.0
22 Energy Efficiency Upgrade [green]     n= 121 vict=  50% att= 42% écart=   +8 score=101.7
15 Freight Subsidy Agreement [purple]    n=  45 vict=  49% att= 41% écart=   +7 score= 98.5
27 Biodiversity Mapping [teal]           n=  61 vict=  48% att= 40% écart=   +7 score=104.7
24 Cold Storage Unit Build [green]       n=  69 vict=  46% att= 40% écart=   +7 score=101.8
16 Cross-Border Equipment Deal [purple]  n=  67 vict=  46% att= 41% écart=   +6 score= 98.2
12 Access Credentials Acquisition [red]  n= 127 vict=  46% att= 42% écart=   +5 score=100.7
20 Weather Station Setup [green]         n=  68 vict=  46% att= 42% écart=   +4 score=101.1
29 Sample Preservation Protocol [teal]   n=  65 vict=  42% att= 39% écart=   +3 score=106.1
26 Prototype Lab Equipment [teal]        n=  83 vict=  45% att= 42% écart=   +2 score= 98.6
28 Archaeological Excavation [teal]      n=  66 vict=  42% att= 41% écart=   +2 score=102.8
13 Private Supply Contract [purple]      n=  63 vict=  41% att= 41% écart=   +0 score= 98.8
1 Graduate Thesis Defense [brown]        n= 117 vict=  41% att= 41% écart=   -0 score= 98.4
11 Surveillance Report Filing [red]      n= 110 vict=  39% att= 40% écart=   -1 score= 96.1
30 Mineral Composition Study [teal]      n=  68 vict=  40% att= 41% écart=   -1 score= 99.9
10 Codebreaking Operation [red]          n=  98 vict=  38% att= 40% écart=   -3 score= 99.1
21 Mobile Laboratory Deployment [green]  n=  71 vict=  38% att= 41% écart=   -3 score=101.7
6 University Charter Renewal [brown]     n=  80 vict=  38% att= 41% écart=   -3 score= 94.1
4 Interdepartmental Round Table [brown]  n=  83 vict=  35% att= 41% écart=   -6 score= 94.5
8 Data Leak Containment [red]            n=  45 vict=  31% att= 43% écart=  -12 score= 99.8
18 Raw Material Importation [purple]     n=  50 vict=  24% att= 42% écart=  -18 score= 95.3  >>

## Projet de départ (validé)
S5+                                      n=  81 vict=  53% att= 40% écart=  +13 score=102.7  <<
S1+                                      n=  96 vict=  42% att= 41% écart=   +1 score= 99.8
S6+                                      n= 104 vict=  42% att= 42% écart=   -0 score= 99.4
S4+                                      n= 121 vict=  40% att= 42% écart=   -1 score= 97.1
S3+                                      n=  82 vict=  39% att= 42% écart=   -3 score= 90.8
S2+                                      n=  85 vict=  35% att= 41% écart=   -6 score= 97.5

## Carte de départ (université)
4 Universität Heidelberg                 n=  91 vict=  48% att= 42% écart=   +7 score= 99.7
5 Harvard University                     n= 138 vict=  45% att= 41% écart=   +4 score= 96.2
1 Oxford University                      n=  92 vict=  43% att= 41% écart=   +3 score=100.8
3 Leningradskiy Universitet              n=  91 vict=  42% att= 42% écart=   -0 score= 98.5
2 Collège de France                      n= 117 vict=  38% att= 41% écart=   -4 score= 97.4
6 Tokyo Daigaku                          n=  51 vict=  24% att= 41% écart=  -18 score= 91.5  >>

## Distinctions
13 3 PV par crédit (max 2)               n=  46 vict=  61% att= 41% écart=  +20 score=104.1  <<
10 2 PV par grand bâtiment différent (Ob n=  18 vict=  61% att= 43% écart=  +19 score=109.2
3 1 PV par paire d'espions capturés      n=  51 vict=  55% att= 42% écart=  +13 score=103.6
17 2 PV par Financement validé du type q n=  57 vict=  47% att= 40% écart=   +8 score=102.4
12 2 PV par blueprint (max 3)            n=  60 vict=  47% att= 39% écart=   +8 score=103.6
15 2 PV par étudiant/professeur dans la  n=  89 vict=  49% att= 43% écart=   +6 score=102.0
7 1 PV par Influence restante            n=  42 vict=  48% att= 43% écart=   +5 score=102.6
4 1 PV par Brevet                        n=  81 vict=  46% att= 41% écart=   +5 score=101.0
14 2 PV par étudiant/professeur dans la  n=  79 vict=  46% att= 42% écart=   +4 score= 99.2
9 1 PV par type de bâtiment différent (F n=  26 vict=  42% att= 41% écart=   +1 score=101.2
11 2 PV par savoir (max 3)               n=  75 vict=  40% att= 42% écart=   -2 score= 95.9
5 2 PV par Brevet du type que tu possède n=  57 vict=  39% att= 41% écart=   -2 score= 98.3
16 1 PV par ville où tu as 3 d'Impact ou n=  53 vict=  40% att= 42% écart=   -2 score= 98.6
2 1 PV par espion différent capturé      n=  73 vict=  38% att= 41% écart=   -3 score= 99.5
6 1 PV par niveau de Notoriété           n=  57 vict=  35% att= 39% écart=   -4 score= 96.9
18 1 PV par type de Financement validé d n=  49 vict=  35% att= 39% écart=   -5 score=100.2
8 1 PV par case atteinte sur la piste Mé n=  40 vict=  35% att= 40% écart=   -5 score= 95.5
1 2 PV par tuile Distinction             n=  63 vict=  32% att= 40% écart=   -8 score= 95.5

## Foundation (jeton)

## Place dans l'ordre
2j-1                                     n= 140 vict=  61% att= 50% écart=  +11 score=100.9  <<
3j-2                                     n= 100 vict=  43% att= 33% écart=  +10 score=104.0  <<
3j-1                                     n= 100 vict=  40% att= 33% écart=   +7 score=100.1
2j-2                                     n= 140 vict=  39% att= 50% écart=  -11 score= 93.9  >>
3j-3                                     n= 100 vict=  17% att= 33% écart=  -16 score= 89.9  >>
```

### Foundation : bots poussés à la construire (`tests/bias-duel.js`, Expert, 2 j., 40 parties par ligne)
Features ajoutées (poids 0 par défaut) : `found` (Foundation construite), `notHigh` (Notoriété ≥ 4), `foundRdy` (blueprints/crédit prêts).
| Bonus de poids | Foundation construite (bot poussé) | victoires | score poussé / standard |
|---|---|---|---|
| found 20, notHigh 6, foundRdy 3 | 15 % | 37,5 % | 96,0 / 99,3 |
| found 30, notHigh 10, foundRdy 5 | 7 % | 45 % | 95,0 / 99,6 |
| found 40, notHigh 15, foundRdy 8 | 7 % | 42,5 % | 96,2 / 104,6 |
| notHigh 10 seul | 5 % | 45 % | 100,1 / 101,0 |
| found 100, notHigh 15, foundRdy 10, inf 1 (2 séries) | 20–28 % | 35–42,5 % | 87–96 / 98–101 |
Joueurs ayant construit la Foundation (23 cas, dernière ligne) : 104 PV en moyenne contre 94 pour les autres (+10). Le frein est l'accès (Notoriété 4 + 4 points d'action sur Construction + 4 blueprints + 1 crédit) : viser la Foundation coûte plus que ce qu'elle rapporte quand on échoue.
Ordre de choix des combinaisons de départ : déjà en ordre inverse du tour (règle EN et moteur).

### Bot : apprendre à construire la Foundation (9 déc.)
Diagnostic (12 parties) : les 3 conditions réunies dans 14 % des tours, mais jamais construite. Cause : dans la simulation de la suite de l'action, chaque sous-choix était évalué à 1 coup ; dépenser de l'Influence paraissait une perte, donc les 4 points n'étaient jamais atteints.
Correctif : `oneStep` joue la fin de l'action avant d'évaluer les choix `spendInf` et `pickBuild` ; nouvelle feature `foundPlan` (avancement des 3 conditions) ; poids par défaut foundPlan 15, found 15 (bots-weights.js).
Nouveau bot vs ancien (Expert, 2 × 40 parties) : correctif seul 47,5–55 % de victoires, 104,1/99,7 et 101,7/102,5 PV ; avec poids Foundation 42,5–52,5 %, 102,3/103,7 et 101,4/101,2 PV ; Foundation construite dans 23–28 % des parties (ancien : 5–15 %), sans perte de points (avant correctif, viser la Foundation coûtait 5 à 11 PV).
Réglage du poids Foundation (bot poussé vs bot par défaut 15/15, 2 × 40 parties) : total 20/20 → 45–47,5 % de victoires, Foundation 17–30 %, ±3 PV ; total 30/30 → 35–40 %, Foundation 30–42 %, −5 à −7 PV ; total 45/45 → 35–40 %, −5 à −8,5 PV. 15/15 reste le meilleur compromis. Constructeurs de Foundation : +10 à +17 PV par rapport aux autres joueurs.

### Bonus de colonne de la cellule (9 déc.)
Colonne 1 : étudiant gratuit · 2 : valider un Projet sans condition · 3 : reprendre un ouvrier (corrigé : l'ouvrier quitte vraiment sa ville, au choix du joueur, puis rejoue ; avant, le jeu ajoutait seulement un ouvrier en main) · 4 : marqueur Média sur +2. Vérifié par `tests/columns.js` (114 contrôles, 0 échec).

### Audit des règles (9 déc.) — moteur comparé à la règle EN
Corrigé : Pulsed X-Ray (réduction de 2 seulement pour les Intelligence Units du joueur et pendant son action Contre-espionnage ; avant, elle profitait aussi aux adversaires) ; reprise d'ouvrier de La Sorbonne (Centre de conférence) : même correctif que la colonne 3 (l'ouvrier quitte sa ville).
Vérifié conforme : coûts et paiements (crédits remplaçant savoir/blueprints, Magnetic Memory, Punch Card), limites de places en ville + crédit du dernier ouvrier, points d'action (ligne OU colonne, Influence, CC, Instant Camera), train et Field Stations (propre / adverse +1 PV, côté), dépôt de Brevets (6 max, connexions, marqueur au 4e), espions (seuils de cellule, IU −1, +1 PV au propriétaire, colonnes), construction (niveaux, coûts, bonus FS 2e/3e, IU, Observatory, CC, Foundation), Financements (coûts de rangée, recherche dans la pioche, bonus de type, validation 1×/tour, marqueur à 3 identiques, nouveau blocage de type), Colloque (Doyen exclu, ordre horaire, Genetic Code), plateau perso, actions gratuites, revenus, Guerre froide, Impact (Média, train, marqueurs), ordre du tour, renouvellement espions/rangées, décompte final (plafonds Distinctions/professeurs, tuiles retournées, ressources, −2 par Financement non validé, égalités).
Questions tranchées par l'auteur (9 déc.) : 1) OUI, le 1er étudiant gagne le bonus de l'emplacement 4 (appliqué) ; 2) égalité totale à la Guerre froide : rien ne se passe (appliqué) ; 3) piste de Notoriété normale : +5 PV au niveau 6 puis +1 PV par cran au-delà (confirmé, règle EN clarifiée en suggestion). Questions d'origine : 1) 1er étudiant posé par la carte de départ sur l'emplacement « 4 » : gagne-t-il le bonus de l'emplacement (La Sorbonne −2 PV, Melbourne +2 crédits) ? (app : non) ; 2) Guerre froide quand tous les joueurs sont à égalité : app = recul ET avance pour tous ; 3) Notoriété : +5 PV en atteignant le niveau 6 et +1 PV au-delà sur la piste normale (Color Television : +2 au-delà) — à confirmer.

### Tuiles Train : retour aux tuiles d'origine (9 déc., demande des auteurs)
Les tuiles rééquilibrées (départ : A +3 crédits, B +2 savoir, E +1 dépl. + avance de 2 ; niveau 1 : B +1 crédit, C Impact 2 +3 dépl. +2 savoir, D +2 Influence, E +1 blueprint) sont mises de côté jusqu'à ce que le bot soit assez entraîné pour trancher. Visuels de la proposition conservés dans assets/train/proposition-dec2026.
Vocabulaire : « Financement » remplacé partout par « Projet gouvernemental » dans l'app (FR).

### Bot : plan Impact de la décennie (9 déc.)
Feature `impReach` : PV attendus des 2 villes décomptées en fin de décennie = Notoriété × multiplicateur si le seuil est atteint, sinon × (1 − écart/(ouvriers restants+1))^1,5 (0 si l'écart dépasse les ouvriers restants).
Duels (Expert, 2 j., 40 parties) contre le bot précédent : poids 0,4 → 60 % et 57,5 % de victoires (+5,2 et +1,1 PV) ; 0,6 → 50 % (+0,2) ; 0,8 → 55 % et 55 % (+7,4 / −0,4) ; 1,2 → 52,5 % (+6,5). Retenu : 0,4 (bots-weights.js).

### Stratégies des meilleurs scores (9 déc.)
119 parties Expert vs Expert (2 j.), top 15 % (≥ 124 PV, moyenne 135) contre le reste (94) — `tests/top-scores.js` :
Impact en cours de partie 40 vs 22 PV ; Notoriété plus haute (indice 7,0 vs 5,6, Notoriété max et niveau 6 souvent atteints) ; plus de bâtiments (5,3 vs 3,8), surtout Observatory (1,5 vs 0,9), Foundation (0,6 vs 0,2) et CC (0,6 vs 0,4) ; train plus loin (21 vs 15 cases, Logistique 3,9 vs 3,2) ; plus de professeurs (2,9 vs 2,1) et moins d'étudiants restants ; plus de Brevets (4,8 vs 4,0) et de Projets validés (6,3 vs 5,0) ; moins d'actions plateau perso (1,5 vs 2,3) et Contre-espionnage (2,8 vs 3,5) ; Influence au-delà de 6 et piste d'Influence rentables.
Essais de poids (duels 40 parties contre le bot courant) : Notoriété/Construction/Professeurs/Train ×1,2–1,3 → 40 % (−3 PV) ; Notoriété et Construction ×1,5 → 45 % (−0,3) ; préférence Observatory (+3 par Observatory) → 52,5 % (+7,9) ; Observatory +6 et CC +3 → 57,5 / 47,5 / 47,5 % (+8,2 / +3,3 / +4,2 PV). Retenu : obsN 6, ccN 3 (score moyen +5 PV, victoires ≈ 51 %).
Essai « plan Construction ciblée » (feature `bldPlan`, poids 0 par défaut) : se préparer pour poser Observatory / CC / IU dans une ville décomptée. Duels 40 parties : 0,15 → 50 % (+2,1) ; 0,3 → 50 % et 42,5 % (+2,6 / −3,3) ; 0,7 → 40 % (−11,5). Non retenu. Limite : la recherche du bot ne regarde que jusqu'à la fin de son action ; un plan sur plusieurs tours demande une vraie recherche (rejouer l'adversaire et son propre tour suivant), aujourd'hui trop lente car chaque simulation rejoue toute la partie depuis le début.

### Moteur copiable + recherche longue du bot (9 déc.)
- Moteur : l'aléatoire vit dans l'état (S.rngA), `main` peut reprendre au début d'un tour (S.started, S.inDecade, S.ti), et `Game` garde une copie de l'état à chaque début de tour. `game.fork(coups)` repart de cette copie au lieu de rejouer toute la partie : résultat identique (tests/fork.js, 222 comparaisons) et ~15× plus rapide. Une partie Expert passe de ~9 s à ~3 s.
- Bot Expert : pour le choix de l'action (question « turn »), présélection des 3 meilleures options par la recherche courte, puis recherche longue sur chacune : fin de son tour, tours adverses (joués par le bot glouton aux poids standard) et son propre tour suivant, chaque action simulée jusqu'au bout avant d'être évaluée. L'ancienne version reste disponible sous le niveau « expert-court ».
- Nouveau Expert contre l'ancien (tests/arena.js, 2 × 40 parties) : 27/40 et 29/40 victoires (≈ 70 %), 116,1 contre 104,6 et 115,9 contre 99,0 PV. ~6 s par partie bot contre bot.

### Entraînement du bot par générations (onglet Statistiques → Entraînement, 9 déc.)
- Code commun page / Node : `train.js` (CLTrain). Test dans Node : `node tests/evolve.js [gens] [joueurs] [pop] [parties]`.
- Une génération : 2 variantes du champion (3 à 5 poids ×0,7–1,4 environ, sur les 3 décennies ou une seule ; `vp` fixe) jouent 40 parties chacune, à une place contre des copies du champion. La meilleure est rejouée sur 80 parties neuves et adoptée si son écart moyen dépasse une erreur-type (et +1 PV). Bot utilisé : « expert-court » (2× plus rapide que l'Expert). Contrôle final : 150 parties contre le bot de départ.
- Bruit mesuré : l'écart (score − moyenne des autres) d'une partie à 3 joueurs a un écart-type de ~31 PV ; jouer les mêmes parties avec le champion (comparaison appariée) ne le réduit qu'à ~20, soit pas mieux que doubler les parties. D'où les gros échantillons.
- Poids adoptés : localStorage `coldlight-bot-w`, appliqués au chargement (bots.js `setWeights`) et passés aux Workers du labo. Ils ne valent que dans ce navigateur ; « Copier les poids » permet de me les envoyer pour les intégrer à bots-weights.js.
- Séance test (Node, 4 générations à 3 joueurs) : gén. 1 adoptée en contre-épreuve (+4,0 ± 3,3 : Connaissance ×1,24 en 1960, Influence ×1,21 en 1970, revenu des Brevets ×0,87), gén. 2-4 rejetées ; contrôle final −1,8 ± 3,9 sur 90 parties → faux positif, correctement écarté par le contrôle. Les poids actuels semblent proches d'un optimum local : les gains éventuels seront de quelques PV et demanderont de longues séances.

### Tests appariés d'équilibrage (13 déc., 3 joueurs, bot expert-court) — `tests/balance.js` + `tests/balance-report.js`
Méthode : la même partie (même graine) est rejouée en ne changeant qu'un élément pour un joueur ; on compare son écart (score − moyenne des autres). Crochets de test dans le moteur : `cfg.test = { train: { pid, tile } }` (tuile Train de départ imposée) et `{ gift: { pid, id } }` (Brevet posé gratuitement au départ). Variantes : `CL.RULES.telemetry`, `insMult`, `ctvGate` (défauts = règles actuelles).
- Tuiles Train de départ actuelles (100 parties × 5) : E +15,0 ±2,2 (51 % de victoires) · D +2,5 · C −1,9 · A −2,0 · B −13,6 ±2,0 (18 %). Écart max 29 PV.
- Proposition du 9 déc. (A +3 crédits, B +2 savoir, E +1 dépl. + avance de 2) : E +6,0 ±2,3 (41 %) · C +0,1 · D −1,5 · A −1,9 · B −2,7.
- Proposition v2 (idem mais E avance de 1 à la pose) : D +2,1 · C +1,4 · A −0,2 · E −0,4 · B −2,9 (33-40 % de victoires) → équilibrée.
- Brevets donnés au départ (40 parties × 37) : moyenne +9,4 PV. Hors norme : Long-Distance Telemetry +42,0 ±6,4 ; Color Television +24,3 ±6,7 ; Inertial Navigation +20,6 ; Penicillin +19,1 ; Space Suit +18,0. Bas : Particle Accelerator −5,2 ; Magnetic Memory −2,4 ; Microscope −2,2 (sous-estimé par la méthode : 2 PV par Brevet possédé, donc peu au départ) ; Organ Transplant −0,8 ; Photovoltaic −0,3. Détail : tests/results-disco-gift-dec13.txt.
- Corrections testées (mêmes 40 parties) : Telemetry +1 case (au lieu de +2) → +10,9 ±5,7 ; Inertial Navigation 1 PV × Impact (au lieu de 2) → +11,8 ±6,8 ; Color Television avec 1 savoir par palier (au lieu de 0) → +2,8 ±5,6 (peut-être trop affaibli).
- Recoupe l'analyse par observation du 9 déc. (Inertial Navigation, Penicillin, Telemetry en haut ; Particle Accelerator, Photovoltaic en bas). Thème commun : le déplacement du train (tuile E, Telemetry, Liquid Fuel Rocket, Inertial Navigation) rapporte trop.

### 13 déc. (suite) — changements appliqués et nouveaux tests
Appliqué : tuiles Train de départ v2 (A +3 crédits, B +2 savoir, E Impact 1 +1 dépl. + 1 case à la pose ; anciens visuels dans assets/train/original-avant-v2) ; Indian Institute of Science +1 crédit (2), Jāmiʿat al-Qāhirah −1 Influence (3) ; Long-Distance Telemetry +1 case ; Penicillin 3 savoir ; bonus immédiat « placer un étudiant gratuitement » déplacé d'Inertial Navigation System vers Magnetic Memory. Données, textes FR/EN/DE, visuels et Google Sheet à jour.
- Flux de ressources (24 parties, 3 j., par joueur) : savoir départ 2,5 / gagné 13,6 / dépensé 13,7 (Brevets 6,7, paliers de Notoriété 4,7, Indian Institute 1,3) ; blueprints 2,4 / 9,2 / 8,8 (constructions 7,8). Le train donne 1 savoir par tronçon mais un blueprint sur 4 tronçons seulement.
- Logistique (30 parties) : 3,6 actions par joueur (la plus jouée), 4,5 cases et 2,3 tronçons par action → 2,3 savoir + 1,5 blueprint + 0,8 crédit + 1 activation de Field Station ; 75 % des joueurs obtiennent la tuile niveau 1.
- Tuiles Train niveau 1 (80 parties × 5, tuile imposée au 1er tour complet, `node tests/balance.js l1`) : E +2,6 · A +1,5 · B +1,5 · D −1,7 · C −3,9 (±1,5). Variante p1 (C +2 savoir, D +1 crédit, `L1V=p1`) : B +3,5 · A +0,5 · C −0,4 · D −1,7 · E −1,9 (±1,5 ; bots non déterministes, ±2 de bruit entre séries).
- PV des lignes de cellule (actuellement 4/6/8 ; 80 parties par variante, `tests/spy-rows.js`) — PV par action d'Espionnage en plus / écart gagnant−dernier en actions d'Espionnage / idem Logistique : 4/6/8 −2,7 / −0,97 / +1,02 · 6/8/10 −1,9 / −0,63 / +0,54 · 4/7/10 −0,6 / −0,17 / +0,65 · 4/8/12 −0,3 / −0,15 / +0,64.

### 14 déc. — Logistique : plus de savoir sur les tronçons Nord-Est et Sud-Ouest
Les 2 tronçons « savoir + crédit » ne donnent plus que 1 crédit (engine.js CITIES.seg). Plateau principal de l'app : livre barré d'une croix rouge sur ces 2 tronçons (img/board.webp ; assets/boards/main.png reste l'original).
Mesure (60 parties, 3 j., `node tests/logi-rules.js`, mêmes graines) — PV par action Logistique en plus / écart gagnant−dernier en actions Logistique / PV par action Espionnage en plus / score moyen :
règles du 13 déc. +3,5 / +0,87 / −1,2 / 102 · déplacement plafonné à 4 : +3,5 / +0,87 / −1,2 / 96 · Field Station seulement au dernier tronçon : +4,1 / +0,80 / −0,6 / 97 · 1 ressource au choix par tronçon : +2,6 / +0,50 / −1,1 / 83 · aucun savoir sur les tronçons : +0,5 / +0,13 / +0,8 / 83 · joker sur les 2 tronçons crédit : +1,7 / +0,43 / −0,3 / 93 · **retenu : 1 crédit seul sur ces 2 tronçons : +1,2 / +0,42 / −0,6 / 94**.
Autres changements du 14 déc. : Liquid Fuel Rocket 5 cases (test apparié : 6 → +14 PV, 5 → +7, 4 → +9, Brevet moyen ≈ +9) ; Color Television 3 PV en fin de piste ; Super Conductivity sans bonus immédiat ; Microscope +1 crédit immédiat ; tuile niveau 1 C sans savoir ; Automated Telephone Switchboard X−1 savoir ; visuels des 36 Brevets remplacés par la nouvelle iconographie de l'auteur.

### 14 déc. — Cartes de départ (université) : test apparié (50 parties × 13, 3 j., `node tests/balance.js start`)
Carte imposée au joueur testé (avec son université : étudiant placé, effets de l'université). Écart au score moyen des 13 versions de la même partie : La Sorbonne +8,3 · Heidelberg +8,1 · Le Caire +7,1 · Harvard +6,2 · Oxford +3,7 · Leningrad −0,6 · Indian Institute −1,7 · Collège de France −2,5 · Cambridge −2,8 · Melbourne −3,8 · Bologne −5,8 · Tokyo −6,2 · Toronto −10,1 (±3 à 4). Détail : tests/results-start-cards-dec14.txt.
Proposition p1 (`SV=p1`) : La Sorbonne train +1 (au lieu de +2), Heidelberg 3 Influence, Le Caire 2 blueprints, Harvard 4 savoir, Tokyo 2 savoir, Bologne 2 crédits, Toronto +1 savoir +1 crédit. Mêmes 50 parties : Bologne +4,4 · Toronto +3,6 · Le Caire +2,1 · Collège de France +1,6 · Tokyo +0,4 · Indian Institute +0,4 · Harvard +0,1 · La Sorbonne −0,2 · Oxford −1,7 · Leningrad −1,9 · Heidelberg −2,1 · Melbourne −3,0 · Cambridge −3,6 (±3 à 4, aucune hors marge). Écart max 8 PV au lieu de 18.
Deuxième passe p2 (60 nouvelles parties, `SV=p2 SEEDBASE=970000`) : Le Caire +8,1 · Cambridge (+1 crédit) +6,2 · Tokyo +5,6 · … · Melbourne (+1 crédit) −4,4 (±3 à 4 ; les écarts varient d'environ ±4 d'une série à l'autre).
**Appliqué (14 déc.)** : Heidelberg 3 savoir/1 crédit/3 Influence ; Harvard 4 savoir ; Tokyo 2 savoir ; La Sorbonne train +1 ; Bologne 2 crédits ; Toronto +1 savoir +1 crédit ; Melbourne +1 crédit ; Le Caire 2 savoir/2 blueprints/1 crédit/3 Influence/−3 PV. Cambridge inchangée. Données, visuels, Sheet à jour.

### 14 déc. (soir) — Réentraînement après les changements de règles
`node tests/evolve.js 10 3 2 40` (3 joueurs, seed 21) : 10 générations, aucune variante adoptée (contre-épreuves de −5,1 à +2,1 PV, toutes sous une erreur-type ~2,7). Le bot simule les vraies règles dans ses anticipations (gains des tronçons, PV de cellule, cartes) ; ses poids restent adaptés.
### 14 déc. (soir) — Coût des emplacements de Brevets 1/1/2/3/2/2 (au lieu de 1/2/3/4/3/2)
Constat (20 parties) : savoir moyen en début de tour 1,5 ; dépôt impossible faute de savoir à 57 % des tours ; savoir dépensé : paliers de Notoriété 5,1, Brevets 3,8. Test (60 parties, mêmes graines) : actions Brevet 1,93 → 2,38 par joueur, PV par action Brevet en plus +4,0 → +1,6, score moyen 96 → 103 ; Logistique +2,7 → +2,3 PV par action. Appliqué (moteur + chiffres des 4 plateaux joueurs).
### 15 déc. — Cartes de départ, version de l'auteur (60 nouvelles parties × 13, SEEDBASE=990000)
Le Caire (3/3/1/3, −3 PV) +10,3 · Bologne +8,2 · Collège de France +7,4 · Leningrad +5,7 · Indian Institute +3,9 · Heidelberg +3,0 · Oxford +2,8 · Harvard +1,8 · Tokyo +0,4 · Melbourne (sans crédit) −8,4 · Toronto (3 Influence) −10,7 · Cambridge −10,9 · La Sorbonne (sans crédit) −13,6 (±3 à 4). Les 4 dernières sont exactement les 4 cartes sans crédit de départ.
Même série après La Sorbonne (1 crédit, 3 Influence, train +2) et Le Caire −5 PV : Bologne +8,9 · Le Caire +8,1 · Collège de France +6,2 · Indian Institute +5,7 · Leningrad +3,8 · Heidelberg +1,8 · Tokyo +1,2 · Harvard +0,2 · Oxford 0,0 · Melbourne −7,3 · La Sorbonne −8,2 · Toronto −9,4 · Cambridge −11,1.

### 15 déc. — cartes de départ, ensemble conseillé (SV=p3, 60 graines, SEEDBASE 990000)
Gains testés : CdF k3 b1 c1 i2 · Sorbonne k1 b1 c1 i3 +train 2 · Cambridge k1 b3 c2 i3 · Bologne k1 b1 c2 i1 · Toronto c1 i3 · Melbourne k2 c1 i3 · Caire k2 b2 c1 i3 −3 PV (autres inchangées).
Écarts : Melbourne +7.8, Oxford +3.4, IIS +2.1, Caire +2.0, Heidelberg +1.7, Tokyo +0.9, Cambridge +0.7, Sorbonne +0.2, Leningrad −0.5, Harvard −0.9, Toronto −1.9, Bologne −4.4, CdF −11.0.
(Le rapport affiche les gains de data.js, pas ceux de la variante.) Détail : tests/results-start-p3.txt

### 15 déc. — cartes de départ FINALES (visuels de l'auteur, 60 graines, SEEDBASE 990000)
Gains : Oxford k2 b2 c1 i3 · CdF k3 b1 c1 i3 · Leningrad k2 b4 c1 i1 · Heidelberg k3 c1 i3 · Harvard k4 b2 c1 · Tokyo k2 b1 c1 i5 · Sorbonne k1 b1 c1 i3 +train 2 · Cambridge k1 b3 c2 i3 · Bologne k1 b1 c2 i1 +Field Station · Toronto c1 i3 +Brevet 1/3 · Melbourne k2 c1 i2 +Fondation 1/3 · IIS k2 c2 i5 · Caire k2 b2 c1 i3 −3 PV.
Écarts : Cambridge +4.7, CdF +3.6, Caire +3.6, Oxford +3.4, Tokyo +1.1, Sorbonne 0.0, IIS −0.1, Toronto −0.6, Heidelberg −1.3, Bologne −2.9, Melbourne −3.0, Leningrad −3.1, Harvard −5.6 (marge ±3). Toutes les cartes dans ±6 PV (avant : −11 à +9).

### 15 déc. — Brevets, version actuelle (cadeau gratuit, 40 graines × 37)
- Donné au départ (1950) : moyenne +9,1. Détail tests/results-disco-gift-dec15.txt
- Donné au début des années 1960 (GIFTAT=1, crochet `test.gift.at`, ignoré si les 6 emplacements sont pleins) : moyenne +7,8. Détail tests/results-disco-gift60-dec15.txt
- Combiné (écart à la moyenne, moyenne des 2 tests) : hauts Space Suit +11,4, Color TV +7,8, Telemetry +5,3, Multilayer +5,1, Rocket +5,0 ; bas Nuclear Reactor −9,9, Genetic Code −6,8, Reentry Capsule −6,2, Particle Accelerator −6,1, Prestressed Concrete −5,4, Birth Control Pill −5,3.
- 15 déc. (décision auteur) : Color Television → plus de PV en dernière case (progression gratuite gardée, +2 PV au-delà conservés) ; Automated Telephone Switchboard → +1 Influence immédiat ; Heat-Resistant Plastic → plus de bonus immédiat (+2 savoir retiré). Visuels 06/18/20 et superposition colortv mis à jour.
- 15 déc. (décision auteur) : Toronto c1 retiré (i3 + Brevet 1/3) ; Caire k3 b3 c1 i3 −3 PV.

### 15 déc. — Avantage selon la place de départ (tests/seat.js, bots expert-court)
3 j., 150 parties : N+1 combinaisons → places 1/2/3 : victoires 33/29/38 %, écart −0.8/−1.7/+2.5 (±3). N combinaisons (RULES.combosN) → 37/22/41 %, −1.0/−4.2/+5.2.
4 j., 100 parties : N+1 → 25/32/19/24 %, −1.3/+3.1/−3.0/+1.2 (±4). N → 25/25/19/31 %, +1.1/−1.2/−2.0/+2.1.
Pas d'avantage du 1er joueur chez les bots ; passer à N combinaisons favorise surtout le dernier joueur (qui choisit en premier).
- 15 déc. : stats « Victoires par place » corrigées. La place était lue dans S.order en fin de partie (ordre de la dernière décennie, fixé par la piste Média → biais vers le meilleur joueur). Désormais S.order0 (ordre de départ) ; les anciens résultats (sans drapeau s0) sont exclus de ce graphique. Contrôle sur 50 parties 3 j. : victoires selon l'ordre final 40/30/30 %, selon l'ordre de départ 34/40/26 %.
- 15 déc. (décision auteur) : Projets bruns 1, 2, 4, 5, 6 (étudiants Ouest/Est/Nord/Centre/Sud) → étudiant OU professeur dans les universités concernées (moteur, textes FR/EN/DE, Sheet, règle EN).
