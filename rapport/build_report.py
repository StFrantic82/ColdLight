# python3 rapport/build_report.py : rapport d'équilibrage (HTML pour le PDF et pour Google Docs)
import sys, os
BASE = sys.argv[1] if len(sys.argv) > 1 else ''          # '' = images locales ; URL = images en ligne (Google Docs)
MODE = sys.argv[2] if len(sys.argv) > 2 else 'pdf'
OUT = sys.argv[3] if len(sys.argv) > 3 else 'rapport/rapport.html'
im = lambda f, w=None, cls='': f'<img class="{cls}" src="{BASE}{f}"' + (f' width="{w}"' if w else '') + ' alt="">'

css = """
@page { size: A4; margin: 16mm 15mm 16mm 15mm; }
body { font-family: 'Barlow', 'Helvetica Neue', Arial, sans-serif; color: #1b2b2e; font-size: 10.5pt; line-height: 1.45; margin: 0; }
h1 { font-family: 'Big Shoulders Display', Arial, sans-serif; font-weight: 900; font-size: 30pt; color: #163c41; margin: 0 0 2mm; letter-spacing: .5px; }
h2 { font-family: 'Big Shoulders Display', Arial, sans-serif; font-weight: 800; font-size: 17pt; color: #163c41; margin: 7mm 0 2mm; border-bottom: 2px solid #e0662a; padding-bottom: 1mm; break-after: avoid; }
h3 { font-size: 11.5pt; color: #163c41; margin: 4mm 0 1mm; break-after: avoid; }
.lead { font-size: 11.5pt; color: #163c41; }
.cover { background: #163c41; color: #f6eedd; padding: 9mm 10mm; border-radius: 3mm; margin-bottom: 5mm; }
.cover h1 { color: #f6eedd; } .cover .sub { color: #e2a92b; font-weight: 700; font-size: 12pt; }
.cover p { margin: 2mm 0 0; }
table { border-collapse: collapse; width: 100%; margin: 2mm 0 3mm; font-size: 9.5pt; break-inside: avoid; }
th { background: #163c41; color: #f6eedd; text-align: left; padding: 1.6mm 2mm; font-weight: 700; }
td { border-bottom: 1px solid #d9d2c3; padding: 1.5mm 2mm; vertical-align: top; }
td.n, th.n { text-align: right; white-space: nowrap; }
.good { color: #2c7f3a; font-weight: 700; } .bad { color: #c0392b; font-weight: 700; }
.fig { text-align: center; margin: 2mm 0 3mm; break-inside: avoid; } .fig img { width: 100%; max-width: 170mm; }
.cap { font-size: 8.5pt; color: #5a6b6e; margin-top: 1mm; }
.cards { display: flex; gap: 4mm; align-items: flex-end; justify-content: center; margin: 2mm 0; break-inside: avoid; }
.cards img { height: 34mm; border-radius: 1.5mm; box-shadow: 1mm 1mm 0 #0c242833; } .cards img.tile { height: 16mm; }
.box { background: #f6eedd; border-left: 4px solid #e2a92b; padding: 2.5mm 4mm; margin: 3mm 0; break-inside: avoid; }
.verdict { display: inline-block; padding: .3mm 2mm; border-radius: 1mm; font-weight: 700; font-size: 9pt; }
.yes { background: #d8efd9; color: #1f6b2c; } .no { background: #f6d9d4; color: #9b2c1e; } .maybe { background: #fbe9c4; color: #7a5a10; }
ol li, ul li { margin-bottom: 1.2mm; }
.pb { break-before: page; }
.small { font-size: 8.5pt; color: #5a6b6e; }
"""
fonts = '<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;600;700&family=Big+Shoulders+Display:wght@800;900&display=swap" rel="stylesheet">' if MODE == 'pdf' else ''
V = lambda cls, t: f'<span class="verdict {cls}">{t}</span>' if MODE == 'pdf' else f'<b>{t}</b>'

body = f"""
<div class="cover"><div class="sub">COLD LIGHT · RAPPORT D'ÉQUILIBRAGE</div><h1>Passe d'équilibrage du 8 décembre 2026</h1>
<p>Simulations de l'application (bot Expert « long terme »). Guillaume Montiage &amp; Matthieu Verdier.</p></div>

<p class="lead"><b>En bref.</b> Le train est le principal déséquilibre du jeu : la tuile de départ E gagne 80 % des parties à 2 joueurs, et un joueur qui ne boucle pas son tour de piste perd presque toujours. Une modification de la tuile E ramène les cinq tuiles dans une fourchette raisonnable. Deux autres pistes testées (Impact partiel, compensation du 2ᵉ joueur) n'apportent rien.</p>

<h2>Méthode</h2>
<ul>
<li>Parties jouées par 2 à 4 bots Expert identiques : <b>130 parties à 2 joueurs</b>, 45 à 3 joueurs, 22 à 4 joueurs.</li>
<li>Puis 3 variantes de règles rejouées à 2 joueurs sur 60 à 130 parties chacune, avec les mêmes tirages.</li>
<li>« Victoires » = part des parties gagnées par les joueurs qui avaient l'élément ; « attendu » = 50 % à 2 joueurs, 33 % à 3, 25 % à 4.</li>
<li>Ces mesures ont été faites <b>avant</b> l'ajout de la règle « on ne peut pas prendre un projet gouvernemental d'un type dont on a déjà une carte non validée » (les bots prenaient en moyenne 9 projets et en laissaient 2,5 non validés). Les chiffres sur les projets sont donc à refaire.</li>
<li>Limites : ce sont des bots, qui jouent tous de la même façon ; la marge d'erreur est d'environ ±12 points sur un taux de victoire mesuré sur 30 à 60 joueurs.</li>
</ul>
<table><tr><th>Mesure (2 joueurs)</th><th class="n">Valeur</th></tr>
<tr><td>Score moyen</td><td class="n">102,6 PV</td></tr>
<tr><td>Écart type des scores</td><td class="n">26 PV</td></tr>
<tr><td>Score moyen du gagnant</td><td class="n">117 PV</td></tr>
<tr><td>Écart moyen entre le 1ᵉʳ et le 2ᵉ</td><td class="n">29 PV</td></tr></table>
<div class="fig">{im('c_scores.png')}<div class="cap">Répartition des scores finaux, 260 joueurs (2 j.).</div></div>

<h2>1. Le train domine</h2>
<h3>Tuiles Train de départ</h3>
<div class="cards">{im('train_e.png', cls='tile')}{im('train_b.png', cls='tile')}</div>
<p>La tuile <b>E</b> (Impact ×1, +2 déplacements à chaque action Logistique) gagne <b>80 %</b> des parties à 2 joueurs, et <b>53 %</b> à 3-4 joueurs pour 30 % attendus. À l'inverse, la tuile <b>B</b> (Impact ×3, rien d'autre) ne gagne que 34 %.</p>
<div class="fig">{im('c_train.png')}<div class="cap">Taux de victoire par tuile de départ, 2 joueurs. En orange, la variante testée : E passe à +1 déplacement et donne 2 savoir à la pose.</div></div>

<h3>Le tour de piste</h3>
<p>Un joueur qui ne termine pas son premier tour (et ne prend donc pas de tuile niveau 1) ne gagne que <b>26 %</b> des parties à 2 joueurs et <b>10 %</b> à 3-4 joueurs. C'est un tiers des joueurs. Les Brevets qui font avancer le train sont aussi parmi les plus forts : Long-Distance Telemetry 68 %, Liquid Fuel Rocket 61 %, Inertial Navigation System 61 %.</p>
<div class="fig">{im('c_lap.png')}<div class="cap">Taux de victoire selon la tuile Train niveau 1 obtenue, 2 joueurs.</div></div>

<h2>2. Autres constats</h2>
<table><tr><th>Constat</th><th>Détail</th></tr>
<tr><td>Avantage du 1ᵉʳ joueur</td><td>55 % à 2 joueurs (attendu 50) ; 44 % à 3 joueurs (attendu 33).</td></tr>
<tr><td>Lignes de cellule</td><td>Environ 3 PV par joueur et par partie, contre 20 pour l'Impact et 16 pour les projets validés. Chaque ligne demande un espion de niveau 4 (3 avec Microprocessor) ; à 2 joueurs il n'y en a que 1, 2 et 3 par décennie.</td></tr>
<tr><td>Projets liés à la cellule</td><td>Intercepted Transmission (1ʳᵉ ligne) n'est validé que dans 27 % des cas, Undercover Lab Inspection (3ᵉ colonne) dans 40 % ; ce sont aussi les deux projets aux plus faibles taux de victoire (41 % et 40 %).</td></tr>
</table>
<div class="fig">{im('c_src.png')}<div class="cap">D'où viennent les PV marqués en cours de partie (moyenne par joueur, 2 j.).</div></div>
<div class="cards">{im('fund_7.png')}{im('fund_9.png')}</div>

<h3>Brevets</h3>
<div class="fig">{im('c_disco.png')}<div class="cap">Les 6 Brevets les plus et les moins associés à la victoire (2 j., au moins 15 joueurs).</div></div>
<div class="cards">{im('disco_19.png')}{im('disco_18.png')}{im('disco_36.png')}</div>

<h2 class="pb">3. Modifications testées</h2>
<table><tr><th>Modification</th><th>Résultat (2 joueurs)</th><th>Avis</th></tr>
<tr><td>Tuile E : +1 déplacement au lieu de +2, et 2 savoir à la pose</td><td>E passe de 80 % à 63 % ; les 5 tuiles se resserrent entre 44 et 63 % (avant : 34 à 80 %).</td><td>{V('yes','À adopter')}<br><span class="small">avec 1 savoir plutôt que 2</span></td></tr>
<tr><td>Impact partiel : à 1 du seuil, multiplicateur réduit de 1</td><td>Écart type et marge inchangés ; scores +5 PV.</td><td>{V('no','À abandonner')}</td></tr>
<tr><td>+2 crédits au 2ᵉ joueur au départ</td><td>L'avantage du 1ᵉʳ joueur ne baisse pas (60 % → 66 % sur 70 parties, dans la marge d'erreur).</td><td>{V('no','À abandonner')}</td></tr>
</table>

<h2>4. Suggestions à tester</h2>
<ol>
<li><b>Rattrapage du train.</b> À la fin des années 60, un joueur sans tuile niveau 1 en prend une parmi celles qui restent. C'est la piste la plus prometteuse contre les gros écarts de score. {V('maybe','Priorité')}</li>
<li><b>Tuile de départ B</b> (Impact ×3, 34 %) : ajouter 1 crédit à la pose.</li>
<li><b>Projets liés à la cellule</b> (Intercepted Transmission, Undercover Lab Inspection) : conditions plus souples, par exemple « 3 espions sur la 1ʳᵉ ligne ».</li>
<li><b>Automated Telephone Switchboard</b> (33 %) : dépenser X−1 savoir au lieu de X pour capturer un espion de niveau X.</li>
<li><b>À surveiller</b> : Reentry Capsule (36 %) et la Distinction « 2 PV par Brevet du type le plus possédé » (30 %). Les effectifs sont trop faibles pour conclure.</li>
<li><b>Avantage du 1ᵉʳ joueur</b> : tester une compensation en PV ou en position sur la piste Média plutôt qu'en crédits.</li>
</ol>
<div class="cards">{im('dist_5.png')}</div>

<h2>5. À ne pas toucher pour l'instant</h2>
<p>Les cartes de départ et les projets de départ : leurs résultats s'inversent entre 2 joueurs et 3-4 joueurs (Toronto 19 % à 2 joueurs mais au-dessus de l'attendu à 3-4 ; Publication in Peer-Reviewed Journal 34 % puis 47 %). C'est du bruit statistique, ou un effet de la façon de jouer du bot.</p>

<div class="box"><b>Pour aller plus loin.</b> L'onglet Statistiques › Laboratoire de l'application refait ces mesures (taux de victoire par tuile, carte, Brevet, projet, Distinction, profil des gagnants). Les variantes testées existent dans le moteur (<i>CL.RULES</i>) et sont désactivées par défaut.</div>
"""
html = f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Cold Light — rapport d\'équilibrage</title>{fonts}<style>{css}</style></head><body>{body}</body></html>'
open(OUT, 'w').write(html)
print(OUT, len(html))
