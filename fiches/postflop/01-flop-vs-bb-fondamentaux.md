# Fiche 01 : Les fondamentaux du jeu au flop vs Big Blind
*Module I > 2 - Le jeu postflop > A - Stratégie au flop quand on a open (coach : Flavien)*

## L'idée clé
Le c-bet n'est pas automatique (héritage « Harrington » : « l'adversaire rate 2 flops sur 3 »). Tout dépend de **l'avantage de range** sur la texture.
- Exemple : BTN vs défense BB (~900 combos, sans les mains fortes qui 3-bet, avec beaucoup de mains faibles et suitées).
  - Sur **A92r** : ~60 % des mains de la BB foldent directement (auto-folds).
  - Sur **764 two-tone** : seulement ~15-20 % d'auto-folds.
- Préflop, le range d'open BTN a ~55,3 % d'équité contre le range de défense BB. C'est la base de notre envie de c-bet.

## Règle d'or : une seule taille de mise pour tout le range
Au flop, on mise **la même taille avec la value et les bluffs**. Même un joueur faible repère « gros = main, petit = bluff », car il n'y a qu'une street à analyser.

## Étape 1 : classer la texture (BTN/CO vs BB)
| Catégorie | Équité du BTN | Exemples |
|---|---|---|
| **Très dry (extra dry)** | ≥ 55 % | A/K high secs (A92r, K72r, A82r) ; Q/J/T/9 high secs (QJ8r, Q72r, T82r, 952r) ; boards pairés hauts (88x, 99x, TTx, JJx et plus) |
| **Intermédiaire** | 52-55 % | A/K high avec 2 low cards (A42r) ou 1 low card + tirage (A84 two-tone) ; Q/J/T/9 high avec tirages/low cards ; boards pairés très bas (22x, 33x) |
| **Drawy / dangereux** | < 52 % | Tous les flops **7-high et moins** (avec ou sans tirage) ; boards pairés moyens (44x, 55x, 66x, 77x) |

Recette : A ou K high avec **une seule low card et pas de tirage** = très dry. **Deux low cards, ou une low card + un tirage** = on bascule d'un cran.
Le **8-high** est ambigu : souvent intermédiaire/drawy car presque toujours connecté.

## Étape 2 : fréquence de c-bet
| Texture | Fréquence |
|---|---|
| Très dry | **Range bet** (100 % des mains) |
| Intermédiaire | **~75 %** des mains |
| Drawy | **~50 %** des mains |

Ce n'est pas aléatoire : on choisit quelles mains misent (« split de range »).

### Exemple de split sur 764 two-tone (~50/50)
**On mise :**
- Mains fortes : sets, quintes, deux paires, top pair, **bonnes** deuxièmes paires (ex. A6, pas 96).
- Tirages : couleur, OESD (5x), la plupart des 8x (gutshot + overcards).
- Backdoors (ex. J9 avec une carte de la couleur).
- Quelques « airs » qui font folder mieux qu'eux (J9, Q9 : ils font folder KQ, KJ, KT).

**On checke :**
- Value thin / middle pair faible (96, T6, J6), troisièmes paires (4x).
- Mains à showdown value qui n'ont pas besoin de bluffer (A3, AQ, AJ).
- Mains trop faibles qui détesteraient folder sur un check-raise (K3).
- **Air pur** (Q2, K9 sans backdoor) : sur un board où la BB a souvent touché, on ne peut pas bluffer tout son air.

Pourquoi ne pas miser 96 ? C'est du **mauvais value bet** : on se fait payer surtout par des mains meilleures (T6, J6, K6, A6, 7x).

## Étape 3 : taille du c-bet (% du pot)
| Profondeur | Très dry | Intermédiaire | Drawy |
|---|---|---|---|
| **70 bb et plus** (début de tournoi) | 33 % | 50 % | 66 % |
| **30-70 bb** (milieu de tournoi) | 25 % | 33 % | 50 % |
| **Moins de 30 bb** | 20-25 % (20 % sous 20 bb) | 33 % | 50 % |

À retenir : seulement 4 tailles (¼, ⅓, ½, ⅔). On descend d'un cran quand on est moins profond.
Logique : **gros avantage → on mise tout, petit** (bon risk/reward pour les bluffs). **Petit avantage → on mise moins souvent, plus gros** (range plus fort, on grossit le pot).

**Boards monocolores** : on classe la texture comme si elle n'était pas monocolore (même fréquence), puis on **baisse la taille d'un cran** (ex. A92 monocolore en début de tournoi = 25 %). La BB a beaucoup de suitées de la mauvaise couleur qui ne peuvent rien faire.

## Subtilités (bonus, après avoir maîtrisé la base)
**Open en early position (UTG à HJ) vs BB** : notre range est beaucoup plus fort.
- Flops **Q-high et J-high** (secs ou drawy) : **range bet à 33 %**, quelle que soit la phase du tournoi.
- Flops **T-high et 9-high** : range bet à **50 %** (cas atypique, les value hands veulent de la protection).
- Flops **8-high et moins** : drawy, **50 % des mains, ⅔ pot**. On bascule dès le 8-high, car on n'a pas de 8x dépareillés.

**Short stack (moins de 25-30 bb)** : les flops **T-high et 9-high** passent en drawy (50 % pot). Les flops **A-high** ne sont plus range bet (beaucoup de Ax sont joués en open shove), donc moins de mises mais plus grosses. Version simplifiée acceptable en basses limites : garder la grille 3 catégories et la décaler d'un cran.

## Application à tes formats
- **MTT online 10 $** : beaucoup de joueurs « calling stations » en BB. Applique strictement la grille ; sur les boards drawy, **ne bluffe pas ton air pur**, il y a trop de mains qui continuent.
- **Live jusqu'à 500 $** : les stacks sont souvent profonds en début de tournoi (70 bb et plus), donc utilise les tailles du haut de la grille (33/50/66).

## Ordre de travail recommandé par le coach
1. Savoir classer n'importe quel flop (très dry / intermédiaire / drawy).
2. Connaître les fréquences (100 / 75 / 50 %).
3. Connaître les tailles selon la profondeur.

## Exemples de mains (vidéo « Exemples de mains : fondamentaux du flop vs BB »)
| Spot | Texture | Bonne décision | Pourquoi |
|---|---|---|---|
| K4s CO vs BB, 50 bb, A T 5r | Très dry | **C-bet 25 %** | Range bet petit en milieu de tournoi |
| A5 BTN vs BB, Q82 two-tone | Intermédiaire (Q + low + tirage) | **Check back** (mise acceptable aussi) | A-high = showdown value, déteste un check-raise. A9o serait le check type |
| ↳ Turn : BB mise ½ pot | | **Call** | Pas de bloqueur des tirages, bonne cote. Fold seulement contre un profil très tight |
| QQ BTN vs BB, K86 | Intermédiaire | **Check back** | Pas 3 streets de value, n'aime pas le check-raise. Laisse bluffer l'air, contrôle le pot |
| T5s BTN vs BB, J86 | Intermédiaire | **C-bet ⅓ pot** | Zéro showdown value + backdoors : bluff idéal. Turn 2 avec tirage couleur → 2e barrel ~⅔ |
| A6 BTN vs BB, 763 FD | Drawy | **C-bet ½ pot** (50 bb) | 2e paire top kicker : dans la moitié qui mise (96, J6 checkent) |
| KT BTN vs BB, Q66 | Pairé intermédiaire | **Check back** | Showdown value sans backdoor. Sur les boards pairés moyens, la BB a l'avantage de nuts |
| Range BTN, J75 monocolore | Q/J high mono | **Mise fréquente et très petite** | Checker seulement A5, 66, TT. Bluffer presque tout l'air (A sans la couleur) |
| A5s LJ vs BB, Q62 FD | Intermédiaire (mais open early) | Check back ou c-bet | Exception early position : Q-high = range bet ⅓ |
| T8s (OESD) vs BB, 976, moins de 25 bb | 9-high | Check back ou c-bet | Main qui déteste le check-raise all-in. JT serait le check back type |

**Messages clés du coach :**
- « Arrête de penser aux tirages, pense aux mains faites. » Miser « pour protéger » contre un tirage qui a la cote n'est pas un argument.
- **Exploit en basses limites** : sur les boards pairés intermédiaires, les joueurs ne check-raisent pas assez. Tu peux c-bet un peu plus que la théorie.
