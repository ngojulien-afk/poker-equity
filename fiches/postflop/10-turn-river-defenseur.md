# Fiche 10 : Turn et river en pot simple, quand on a payé (défenseur)
*Module I > 2 - Postflop > Turn & River (défenseur), parties 1 et 2*

**Situation** : on a défendu préflop (surtout en BB, parfois flat en position), on a payé le c-bet. Que faire à la turn et à la river ?

## Turn : les questions à se poser face à un 2e barrel
1. **Range large ou serrée ?** BTN (beaucoup de bluffs naturels) vs LJ/UTG (peu de bluffs).
2. **A-t-il range bet au flop** (il a 100 % de sa range à la turn, donc risque de trop de bluffs) **ou splitté** (range plus forte) ?
3. **Nature de la turn** : qui gagne en équité et en nuts ?
4. **Quel est le bas de sa range de value ?** Value bet-il des 2e paires, ou seulement 2 paires+ ? Quels bluffs naturels a-t-il ?
5. **Sizing tells** : en basses limites, ⅓ ou ½ pot à la turn = souvent une main moyenne qui veut bet/bet/check → **à attaquer**.
- Concept clé : **MDF** (fréquence minimale de défense), sinon ses bluffs gagnent automatiquement.

## Exploits selon le profil
- **Nit** (peu de barrels light) : folder beaucoup à la turn, même certaines top pairs faibles vs gros sizing ; folder beaucoup de 2e paires.
- **Joueur qui barrel la turn mais n'ose pas bluffer la river** : être **sticky à la turn** (on verra le showdown plus souvent), puis folder river.
- **Joueurs passifs** : **reprendre le lead** nous-mêmes avec les mains fortes (ils ne mettront pas l'argent au milieu).

## Exemples turn (BB)
- **A75r vs LJ (30 bb), turn carte haute, il bet ¾** : nos 7x sans tirage → **fold** (vs LJ, surtout vs population). Vs BTN : défendre quelques 7x, en priorité ceux qui **ne bloquent pas ses bluffs** (K7, 74s, 73s), folder 87o/A7o/97o. Puis **ligne check/call, check/fold river** avec la 3e paire : bon exploit (la population ne triple barrel pas assez en bluff).
- **J93 vs CO, turn 7 (connecte)** : turn **très bonne pour la BB** (quintes, 2 paires). Le CO devrait checker beaucoup, mais la population **barrel trop merged** → **check-raise semi-bluff** : combo draws (Q6 trèfle…), même flush draws simples (Q4 de trèfle) si l'adversaire barrel trop. Sizing ~x2,5-3 (20 bb), même taille pour la value (T8, sets, 2 paires).

## Le lead (donk) à la turn
**Quand** : la turn nous donne un gros avantage → **doublette d'une carte basse** (pas de la top pair), **carte qui connecte** le board.
**Pourquoi** : l'adversaire devrait checker beaucoup → on ne veut pas lui donner un check gratuit avec nos mains fortes.
- **Exploit** : vs récréatifs qui barrèlent tout (« ne pas montrer de faiblesse ») → plutôt **check-raise** que lead.
- **T52 vs LJ, turn 5** : **lead ¼ pot avec toute la range** (pas polarisé) : trips, mais aussi A-high, 2x, 4x… protection + pression sur ses overcards. La population joue trop passivement face au lead. Vs joueur agressif qui raise nos leads : inclure des flush draws.
- **K64r vs LJ, turn qui nous aide** : lead ~⅓ merged avec mains fortes **et** moyennes qui veulent de la protection (76s, 74s, 65s).
- **Lead river** aussi : quand la river change les nuts en notre faveur (couleur après check/call check/call, quinte à une carte type 4567).

## Turn en position (BTN vs HJ)
- **Délai de c-bet** : check/check flop J62, turn T, il bet pot (turn qui l'aide, 59 %) : défendre ~50 %. **Call** : open-enders, 98s, KQ, Q9s, toute paire du board (Jx, Tx, 6x). **Fold** : pocket pairs (88, 99) : mauvais bloqueurs, 2 outs seulement vs ses meilleures mains.
- **Vs 2e barrel ¾ sur JT4** : sa range est polarisée. **Jam** les sets/2 paires (board dynamique) + quelques combo draws de cœur. **Fold** les 2e paires, surtout celles qui bloquent ses bluffs (KT avec le K de cœur). AA-like / A-high gutshot (AK, AQ) : **fold** vs cette range trop forte.

## River : les fondamentaux mathématiques
| Sizing adverse | Équité requise pour call | MDF (défense mini) | Ratio value/bluff |
|---|---|---|---|
| ¼ pot | 17 % | 80 % | |
| ⅓ pot | 20 % | 75 % | 80/20 |
| ½ pot | 25 % | 67 % | |
| Pot | 33 % | 50 % | 2 pour 1 |
| 1,5x pot | ~38 % | | |
| 2x pot | 40 % | 33 % | |

**Mais** : en basses limites, l'adversaire ne joue pas parfaitement. **Le profil passe avant les bloqueurs.**

## Checklist face à un triple barrel
1. **Le profil et la ligne paraissent-ils forts ?** (notes, nit qui triple barrel = value)
2. **Quel est le bas de sa range de value ?** Si on bat de la value, call facile.
3. **Y a-t-il beaucoup de tirages ratés naturels ?**
4. **Notre range est-elle plafonnée ?** Si oui (low board check/call, overcard turn, river brique), il faut **hero call plus**. Si non (river qui change les nuts en notre faveur), il bluffe moins → folder plus.
5. **Tendance population** : triple barrel = **orienté value**, et plus le sizing est gros, plus c'est value. Les sizings ⅓ / ½ / ⅔ contiennent plus de bluffs.

## Exemples river
| Main | Spot | Décision | Pourquoi |
|---|---|---|---|
| Q4s (BB vs LJ) | 3 Broadway, trips à la turn, river complète la backdoor, il bet pot | **Fold** | Range LJ serrée, notre range pas plafonnée, peu de bluffs |
| 96 (BB vs BTN) | top pair mauvais kicker 95x, il triple barrel pot | **Hero call** | BTN = beaucoup de tirages ratés, il ne value bet pas tous ses Kx |
| JT (BB vs BTN) | 3 Broadway, open-ender raté, river brique, pot | **Hero call** | Bloqueurs sur sa value, notre range plafonnée, ne bloque pas ses flushs ratées |
| J3s (BTN vs HJ) | c-bet ⅓, turn As, il bet ⅔, river 9, ½ pot | **Call** | Sizing intermédiaire = beaucoup de bluffs, très bonne cote |
| 85s (BB vs CO) | bottom pair + gutshot, river 3 complète nos quintes | **Lead bluff ¾** | Énorme avantage de nuts, sa top pair est en difficulté |

## À retenir (10 $ online / live ≤ 500 $)
1. **Gros triple barrel en basses limites = value** : folder sans complexe quand notre range n'est pas plafonnée.
2. **Petits/moyens sizings river = bluffs fréquents** : payer large.
3. **Turn qui nous aide** : lead petit et merged, ou check-raise vs ceux qui barrèlent tout.
4. Vs population qui barrel trop merged : **check-raise semi-bluff à la turn**.
5. **Hero call** = range plafonnée + bloqueurs sur sa value + adversaire à range large (BTN).
