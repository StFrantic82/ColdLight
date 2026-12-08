# Cold Light — version numérique

Adaptation jouable dans le navigateur du jeu **Cold Light** (Guillaume Montiage & Matthieu Verdier), 2 à 4 joueurs.

## État
- [x] Données de tous les composants (`data/*.json`, regroupées dans `data.js` par `node tools/build-data.js`)
- [x] Moteur de règles (`engine.js`), pur, sans DOM, utilisable sous Node et dans le navigateur
- [x] Bots v1 : Hasard, Stratège (glouton, `node tests/arena.js`)
- [x] Interface v1 (`index.html`, `app.js`) : sur cet écran et solo contre bots
- [x] GitHub Pages : https://stfrantic82.github.io/ColdLight/
- [ ] Jeu en ligne (base de données de l'artefact Claude)

## Moteur
Une partie = configuration (graine, joueurs) + liste de réponses. `new CL.Game(config, moves)` rejoue la partie ;
`game.ask` donne la question en cours (`pid`, `type`, `text`, `options`) et `game.choose(key)` y répond.

## Tests
- `node tests/rules.js` : vérifications ciblées des règles
- `node tests/sim.js 3000` : parties aléatoires 2 à 4 joueurs (aucune erreur, invariants)
