# Fiche 12 : Blind vs Blind, la SB limpe et la BB checke
*Module I > 2 - Postflop > BvB : Limp SB / Check BB*

**Situation** : la SB **limpe**, la BB **checke** derrière. Pot limpé (~2,5 à 3 bb), **SPR énorme** (16 à 20 à 50 bb). Référence : **50 bb** (la profondeur la plus fréquente en tournoi).

## Le cadre
- Les deux ranges sont **presque symétriques** (larges, peu de premiums : la SB a relancé une partie de ses fortes, la BB a isolé les siennes).
- → Pas d'avantage de range global, **on se concentre sur l'avantage de nuts**.
- SPR élevé → pour construire le pot il faut une range plus forte → **la SB checke beaucoup** hors de position.
- Exceptions : **flops A-high** (avantage SB), **flops très bas / connectés** (avantage BB : plus de connecteurs et de petites cartes).

## Stratégie SB (hors de position, 50 bb)
| Flop | Bet | Sizing | 25 bb |
|---|---|---|---|
| **Connectés / monotones** (désavantage de nuts) | ~25 % (simplifiable en **check range**, sauf monotone avec 2 Broadway) | petit | idem |
| **Déconnectés** (neutre, ex. Q72r) | **50 %** | **~40 % pot** | idem |
| **Paired low** (ex. 443) | **check range** | | idem |
| **Paired middle** | ~33 % | petit | check range |
| **Paired high** (ex. JJ7) | ~50 % | petit | idem |
| **A-high, 2 Broadway** (meilleurs flops SB) | **50 %** (pas plus !) | ~40 % pot | 40 % |

**Erreur fréquente** : range bet les flops A-high en pot limpé. La BB a encore beaucoup de mains qui défendent.

### Split Q72r (50 %, ~40 % pot)
- **Bet** : sets (77, 22 : pas de slowplay, la BB continue beaucoup sur board rainbow : K-high, backdoors), Q7/Q2 (77 peut check-raise vs joueur **passif** qui ne raise jamais ses Qx), **top pairs Q8+**, Qx faibles **avec backdoor** (Q4 de carreau), **bottom pairs 7x T7+**, A9/A8/A3 (value contre A-high inférieurs + équité), bluffs **avec backdoors** et 2 overcards (98o, 65s, 85s).
- **Check** : QQ/AA-like qui bloquent (Q bloque), AK/KK (check-raise ou mixé), 2e paires faibles (76, 96), A5-A2 (showdown value), K-high showdown value (K9…), air sans équité.
- **Règle** : la plus petite top pair qu'on bet au flop est souvent celle qui **check la turn** (bet/check/bet) → garder des Qx dans toutes ses lignes de check.

### Split JJ7 (50 %)
- **Bet** : trips **moyens/faibles** (J8, J9, JT), 77, overpairs moyennes (TT, 99, 88), A-high (A7+) en value/protection, flush/backdoors, gutshots (T9, 98), Q9 avec trèfle.
- **Check** : **meilleurs trips** (AJ, KJ, QJ : check-raise, ils bloquent les overcards qu'on veut voir continuer), AA/KK (invulnérables, laisser bluffer), 66 et moins (pas de value, 6 outs de protection seulement), A5-A2 de trèfle (showdown value).

### Split K-T-6 (2 Broadway, 50 %)
- **Bet** : sets/2 paires (TT, 66, KT, K6), top pairs **K7+** et Kx avec backdoor, 2e et 3e paires (T8+, 6x qui veulent protection, A6), A7 (value vs A-high inférieurs), **gutshots** (98, 87, Q9, QJ), backdoors.
- **Check** : KK (bloque), 88/77, A5-, backdoors faibles (J5, Q5…), air.
- Si on n'est pas assez merged (pas assez de 2e/3e paires), on arrive à 50 % avec trop de bluffs → exploitable sur les turns qui pairent.

## Stratégie BB face à un bet de la SB (en position)
- **On paye énormément** : en position, on réalise très bien son équité. Même des mains médiocres (K-high/Q-high avec backdoors) sont des calls.
- **Raise avec parcimonie** : vérifier qu'on a vraiment des mains de value cohérentes dans sa range (la BB a isolé ses Jx forts, ses 2 paires…). Pas de value → **très peu de raises bluff**.
- Ex. J-7-3 rainbow, A-5-2 rainbow : peu de 2 paires ou de sets pour nous → **peu de raises**.

## Stratégie BB quand la SB checke (en position)
| Flop | Bet | Sizing |
|---|---|---|
| **Connectés / monotones** (avantage BB) | ~50 % | **~⅔ pot** (plus gros si connecté) |
| Déconnectés | ~40 % | ½ à ⅓ pot |
| **Paired low/middle** (avantage BB) | 50 % | **½ pot** (attaquer les 2 overcards) |
| Paired high | ~40 % | ⅓ pot (petit suffit à faire folder les overcards) |
| A-high / 2 Broadway | ~40 % | ⅓ pot |
| 25 bb | idem | sizing un peu plus petit sur connectés/monotones |

**Hotspot d'exploitation** : flops **A-high en pot limpé** quand la SB checke. La population **mise toutes ses mains correctes**, donc son check est **très plafonné** → la BB peut miser **beaucoup de déchets avec backdoors**.

### Logique des splits en position
- **Bet** : mains à **3 streets de value** et qui ne craignent pas le check-raise (ex. 98 sur 976), bluffs qui ne craignent pas non plus le check-raise.
- **Check** : mains moyennes sans 3 streets (Q9, 2 paires du bas ex. 76 sur 678 : très vulnérables), slowplays occasionnels.
- **Déconnecté (ex. Q72)** : ne pas miser A-high en « protection » (« il a checké, donc il n'a rien » = mauvais réflexe). Bottom pairs plutôt que 2e paires ; air avec les meilleurs backdoors.
- **Pire réflexe** : check flop, il re-checke la turn, et là on mise une main sans value « pour protéger » alors qu'il a deux fois moins d'équité. Amenez vos A-high au showdown, et payez les rivers.
- **Paired low (ex. 664)** : bet sets/fulls (garder quelques 6x en check), 33/22 (protection), 4x, A7+, backdoors sans showdown value (98 de carreau), quelques déchets avec backdoor (J5o, 95o). Check : A5-A2, Kx/Qx avec showdown value, overcards sans backdoor.
- **Paired high (ex. JJ7)** : bet Jx (pas de slowplay), 7x T7+, A-high avec la couleur, backdoors (86, Q8 de cœur), déchets avec la couleur. Check : 7x faibles, A-high sans la couleur, K-high, Q-high.
- **K-T-6** : bet 2 paires/sets, top pairs **K3+** (mais check quelques Kx), 2e/3e paires, **gutshots** (beaucoup), A7. Check : KK parfois, petites paires, backdoors faibles, air.
- **Bluffer les rivers** (après check/check) sur les **cartes qui améliorent notre range** (As, Dames), pas sur les doublettes.

## À retenir (10 $ online / live ≤ 500 $)
1. Pot limpé = **SPR énorme**, il faut une range forte pour grossir le pot : **la SB checke beaucoup**.
2. **Jamais de range bet**, même sur A-high : 50 % max.
3. En BB en position : **payer beaucoup, raiser peu**.
4. Quand la SB checke un flop A-high : **attaquer**, son check est plafonné.
5. Toujours se demander : je mise **en value ou en bluff** ? Si ni l'un ni l'autre, je checke.
