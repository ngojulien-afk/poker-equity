# Fiche 11 : Blind vs Blind, la SB relance et la BB paye
*Module I > 2 - Postflop > BvB : Raise SB / Call BB*

**Situation** : tout le monde folde jusqu'à la SB, qui **relance** (stratégie mixte raise/limp), la BB **paye**. On est **SB, hors de position**, pot heads-up avec des ranges larges.

## Pourquoi c'est particulier
- Spot très peu étudié, « la fiesta » en basses limites (beaucoup de c-bet ⅓ automatique).
- **Ranges très asymétriques** : la SB relance une range **polarisée/forte** (les mains moyennes sont limpées), la BB a une range large **sans son top** (elle 3-bet AJs, A5s… ).
- Tout découle de la **stratégie préflop** et du **SPR** (rapport tapis effectif / pot).
- On est hors de position : même avec 55 % d'équité, on ne range bet pas comme le BTN vs BB.

## Les 3 catégories de flops (100 bb)
| Catégorie | Exemples | Équité SB | C-bet |
|---|---|---|---|
| **Gros avantage** : 2-3 Broadway, A-high, paire haute | QJT, KT6, A74 FD, JJ9 | 55-57 % | **60-75 %** |
| **Avantage moyen** : 1 Broadway (dry ou connecté), paire basse/moyenne, low déconnecté | Q72r, K76 FD, 886, 842 FD | 52-54 % | **~50 %** |
| **Avantage faible / désavantage de nuts** : middle connectés, monotone, très bas | 876 FD, 964 mono, 543 | ~50-52 % | **0-50 %** |

**Nuances de sizing** :
- QJT (3 Broadway, nuts pour nous) : bet ½ pot ; simplification range bet ⅓ possible.
- K-T-x (2 Broadway) : bet beaucoup, **⅓ pot**, merged (2e paires, tirages).
- 2 Broadway connectés : **¼ pot** (beaucoup d'auto-folds chez la BB : A4o sans backdoor…).
- **Q72 rainbow : NE PAS miser trop petit** → ~½ pot. Paradoxe : un board rainbow donne 3 backdoors couleur à la BB, qui floatte bien vs ¼. Sur boards secs, quand l'adversaire a beaucoup de backdoors, **size up**.
- Board connecté 1 Broadway : 50 % des mains, ½ pot.
- Paire moyenne (886) : 50 %, ¼ pot. Low déconnecté (842) : 50 %, ½ pot.
- 876 FD : ~25 %, petit. Check range acceptable, surtout vs joueur agressif qui attaque nos checks.
- **Monotone** : 50 %, ¼ pot (beaucoup d'auto-folds). Miser aussi des bluffs **sans la couleur** pour avoir des bluffs quand la 4e carte de couleur arrive.
- **Très bas (543)** : **check range** ; check-call beaucoup, check-raise les mains fortes. La population mise trop vs notre check.

## Tableau simplifié à retenir
| 100 bb | Fréquence | Sizing |
|---|---|---|
| Flops hauts avec avantage de nuts (2-3 Broadway) | 75 % | ½ pot |
| 1 Broadway dry, ou 2 Broadway | ~70 % | ⅓ pot |
| 1 Broadway connecté, low déconnecté (système bonus/malus) | 50 % | ½ pot |
| Paired, monotone | 50 % | ¼ pot |
| Low connectés | 0-25 % | petit / check |

| 50 bb (changements) | Fréquence | Sizing |
|---|---|---|
| Flops hauts avantage de nuts | 75 % | ½ |
| 1 Broadway dry / 2 Broadway | 70 % | ⅓ |
| 1 Broadway connecté / low déconnecté | 50 % | ½ |
| **Paired** ⚠ | **75 %** | ¼ (plus de trips et d'overpairs, SPR plus faible) |
| **Monotone** ⚠ | **33 %** | ¼ (plus de combos offsuit) |
| **Low/middle connectés** ⚠ | **~30 %** | **⅔** (polarisé, nos top pairs valent plus avec SPR bas) |

## Splits de range (exemples)
**QJT (75 %, ½ pot)** : bet sets, quintes, 2 paires, top pairs, **2e paires + tirage** (AJ, AT), gutshots + backdoor, A9 (bloqueurs), connecteurs suited avec backdoor. Check : 99/88 (showdown value, check-call), quelques mains fortes vs joueurs agressifs (QTs, JTs), air sans backdoor (54 de pique).

**K-Q? connecté (50 %, ½)** : bet top pairs QJ+, meilleure 2e paire, open-enders/double gutshots, la plupart des flushs draws (pas ceux avec showdown value), **JJ/TT/99 avec la couleur** (non intuitif : quand la couleur arrive, on peut continuer). Check : sets parfois (check-raise), top pairs moyennes, pocket pairs sans backdoor, tirages faibles (74 trèfle), air (A3o).

**842 FD (50 %, ½)** : bet overpairs qui veulent protection (TT, JJ… ), Ax avec l'As de la couleur, A-high/K-high avec bons backdoors (JT, T9 de trèfle). **Check-call** AA/KK (invulnérables, la BB floatte beaucoup) et paires moyennes, check les overcards sans backdoor.

**Paired (50 %, ¼)** : bet overpairs, trips avec backdoors, **Broadway basses** plutôt que hautes en bluff (on fait folder mieux), AJ+ (en value contre A plus faibles et K-high), backdoors couleur + quinte. Check : AA/A8 (check-raise ou check-call), 6x, 77, overcards sans backdoor, KQ (showdown value).

## Ajustements 50 bb et 25 bb
- **50 bb** : on limpe plus (AA/KK parfois), on relance QQ/JJ pour faciliter le get-in → middle connectés : bet ⅔ avec overpairs TT-QQ, meilleures top pairs, gutshots (sans showdown value), Broadway avec la couleur ou backdoors. Check AA/KK (check-call), sets (check-raise), straights.
- **25 bb** : pas de tableau fixe. **ICM, KO, couverture des tapis** changent énormément les ranges préflop. Visualiser **ce qu'on a et ce qu'on n'a pas** dans sa range. SPR faible : on peut mettre son tapis avec une paire même sur board bas.

## À retenir (10 $ online / live ≤ 500 $)
1. Spot sous-étudié : **arrêter le c-bet ⅓ automatique**, penser texture + range.
2. **Boards hauts = on mise beaucoup ; boards bas/connectés = on checke beaucoup.**
3. Board sec rainbow avec 1 Broadway : **sizing ½**, pas ¼ (les backdoors adverses).
4. Monotone : petit, et bluffer aussi sans la couleur.
5. Comprendre la logique plutôt qu'apprendre par cœur : en tournoi, l'ICM et les KO changent les ranges.
