# Fiche 3-bet 01 : Le jeu au flop dans les pots 3-bet
*Module I > Pots 3-bet > Stratégie au flop dans les pots 3-bet*

**Situation** : on a 3-bet et on a été payé (ex. **SB 3-bet vs BTN**, **BTN 3-bet vs CO**), ou on défend contre un 3-bet. Référence : ~60 bb préflop, ~50 bb effectifs au flop.

## Les mécaniques à connaître
- **SPR beaucoup plus faible** qu'en pot simple (≈2,3 en SB vs BTN : pot ~22 bb, 50 bb derrière ; ≈3 en BTN vs CO : pot ~17,5 bb).
  - Une **top pair gagne énormément de valeur**, surtout dans les spots à ranges larges (BTN vs SB). On peut parfois **shover directement** une top pair qui a besoin de protection.
  - On joue ses **tirages plus agressivement** : le pot est gros, il faut moins de fold equity pour qu'un semi-bluff soit rentable.
- **Fréquence de c-bet** = dictée par l'avantage de range au flop.
- **Sizing de c-bet** = dicté par les streets suivantes : textures dynamiques (nuts qui peuvent changer) → **plus gros**, pour jouer le tapis en 2 streets (c-bet puis shove turn), surtout hors de position.
- Rappel : gros avantage de range → **haute fréquence, linéaire, petit sizing**. Avantage réduit → **fréquence basse/moyenne, polarisé, ½ à ⅔ pot**.
- **Exploit** : la population se défend mal en pot 3-bet (ne floatte pas assez, même en position vs petits sizings ; ne raise pas assez) → on peut c-bet **un peu plus que la théorie**. Mais **pas de c-bet ⅓ automatique** partout : ça coûte cher.

## SB 3-bet vs BTN (60 bb, SPR ≈2,3)
**Ranges** : SB 3-bet 88+ en value + beaucoup de bluffs offsuit qui attaquent le bas de range du BTN (K8o-like, Q9o, QTo, Broadway offsuit) + quelques connecteurs suited. Le BTN **slowplay ses premiums** (AA/KK flat parfois) pour garder nos bluffs.

| Flop | Simplification | Sizing |
|---|---|---|
| **Paired** | **Range bet** | ⅓ pot (jamais plus) |
| **A-high** | **Range bet** (sur A-Q-x, une stratégie polarisée serait possible, mais la simple marche) | ⅓ pot |
| **K-high déconnecté** (connecté KJ9, Q8x → range bet possible) | Pas de range bet, **polarisé** | **½ pot** (moins de floats que sur Q-high) |
| **Q-high déconnecté** | Pas de range bet | **plus cher** (il a tous ses K-high/A-high backdoor qui floattent) |
| **2 Broadway** (~55 %) | Polarisé : les 88/99 et 2e paires checkent | **⅔ pot** (varie selon connexion : KQ6 ≠ JQ6) |
| **J-high** (~50 %) | Polarisé, pas de range bet | gros |
| **T-high** (~60 %, on 3-bet tous les T6o+) | **Range bet** | **½ pot** (pas petit : il garde beaucoup d'overcards) |
| **Low déconnecté** | Range bet (gros avantage d'overpairs) | **~½ pot** |
| **Low connecté** (654, 876 FD) | **Pas de range bet**, polarisé | gros |

→ Beaucoup de sizings autour de **½ pot**. Ceux qui c-bet ¼-⅓ sans réfléchir sont loin de l'optimal.

### Défense BTN vs c-bet ½ sur T84 avec tirage (SB a range bet)
- Fold ~⅓, **shove ~20 %** (pot ~32 bb, 50 derrière).
- **Shove** : meilleures top pairs (A-T), mais aussi **T9s/ATs** (non linéaire : protection), **flush draws sans 2 overcards** (K6 de pique : on veut la fold equity ; KQ de pique, lui, call), combo draws (97s, 76s de la couleur), **KK sans pique** (fast-play ; AA avec un pique slowplay).
- **Call** : KT/QT (garder ses Ax dominés), 8x/4x trop faibles pour shover, toutes les pocket pairs avec la couleur, tirages, QJo avec pique (on pourrait raise), **floats** : KQ/AJ/AQ avec backdoor couleur.
- **Fold** : le reste (66 sans pique, air sans backdoor).

## BTN 3-bet vs CO (60 bb, SPR ≈3, en position)
**Ranges** : BTN 3-bet **polarisé** (TT+ en value ; KJs/AJs/ATs flattés car ne veulent pas 3-bet/fold face au shove ; bluffs Broadway offsuit, quelques suited, connecteurs). CO défend : verts indispensables + jaunes vs joueurs agressifs.

| Flop | Simplification | Sizing |
|---|---|---|
| **Paired** | Range bet | **¼ pot** (en position, il défend moins) |
| **A-Broadway** (AKx, AQx) | **Pas** de range bet : KK/QQ/2e paires checkent, **slowplay AA/KK** | ~½ pot |
| A-x déconnecté (A62r) | Range bet | ¼ pot |
| A-x connecté (AT9, A87) | Polarisé, plus de checks | plus gros |
| **K-high / Q-high déconnectés** | **Range bet** | ¼ pot |
| **2 Broadway** | Haute fréquence si déconnecté ; plus de checks si dynamique (JQ6) | ⅓ pot (plus gros si on polarise) |
| **J-high** | Polarisé (~50 %) | gros |
| **T-high** | Range bet | ½ pot |
| **Low déconnecté** | Range bet | ⅓ pot |
| **Low connecté** (876) | Pas de range bet | polarisé |

### Défense CO vs c-bet ¼ sur A96 avec tirage (hors de position)
- Fold seulement ~25 %, beaucoup de check-raises.
- **Check-raise value** : sets, 2 paires, meilleures top pairs (AK, AQ). Pas de slowplay sur board dynamique.
- **Check-raise semi-bluff** : combo draws, **quelques flush draws** (surtout si l'adversaire sur-c-bet), **6x** (bottom pair qui veut protection : pression sur JJ/QQ/KK, bluff de pique à la turn possible), quelques 9x.
- **Call** : autres top pairs, pocket pairs avec backdoor couleur, K-high avec backdoor (KQ/KJ de cœur), Kx avec le K de la couleur.
- **Fold** : petites paires sans pique (55, 44), air.
- **Vs c-bet ½** : sa range est plus forte → folder plus de floats (KQ avec le K de pique), plus de pocket pairs, plus serré avec les mains faites.

## Position et profondeur
- **Range de 3-bet plus serrée = plus d'avantage** : ex. HJ 3-bet vs LJ (60 bb) → c-bet global **~90 %** (vs ~78 % BTN vs CO). En 8-max/9-max, dès que ta range de 3-bet est forte, **c-bet presque tous les flops** (sauf bas connectés, certains monotones).
- **100 bb** : on 3-bet plus de suited (jouabilité) → c-bet ~68 % en SB vs BTN, **beaucoup de gros sizings (¾ pot)** pour réduire le SPR et protéger.
- **60 bb** : c-bet un peu plus fréquent, moins de ¾.
- **30 bb** : 3-bet polarisé avec **bloqueurs** (moins de suited), le défenseur a shové ses fortes → **c-bet encore plus fréquent**, mais **les gros sizings disparaissent** : rarement plus de ⅓ pot (on met le tapis en 2 streets de toute façon).
- BTN vs CO à 100 bb ≈ 60 bb (78 %, beaucoup de ½ pot) ; à 30 bb un peu plus de c-bet, plus de gros sizings.

## À retenir (10 $ online / live ≤ 500 $)
1. **Pas de ⅓ pot automatique** : ½ pot est le sizing le plus fréquent en SB vs BTN.
2. **Range bet** : boards paired, A-high (souvent), T-high, low déconnectés. **Check beaucoup** : low connectés, J-high, 2 Broadway dynamiques.
3. SPR faible : **top pair = main pour le tapis**, shover les tirages qui n'ont pas de showdown value.
4. Range de 3-bet serrée (live, EP vs EP) = **c-bet presque toujours**.
5. Plus on est court, **plus petit** on c-bet.
