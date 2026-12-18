# Fiche 09 : Turn et river en pot simple, quand on est l'agresseur préflop
*Module I > 2 - Postflop > Turn & River (agresseur), parties 1 et 2*

**Situation** : on a open, on est payé (surtout par la BB), on joue la turn et la river.

## Principes de base à la turn
- **Miser en priorité les mains qui ont 3 streets de value.**
- Les mains à **2 streets** (moyennes) choisissent leur ligne :
  - **bet / check / bet** (contrôle de pot, value river) ;
  - **bet / bet / check** : mieux sur les **boards très dynamiques**, pour prendre la value avant qu'une river tue l'action.
- **Choix des bluffs selon la profondeur** :
  - **Deep** : bluffer avec de l'**équité** (tirages).
  - **Short / mid-stack** : on se fait plus souvent shover dessus, et un tirage moyen qui barrel devra parfois bet/fold beaucoup d'équité → on **réalise l'équité des tirages moyens en checkant** et on bluffe plutôt avec des mains **sans équité** (sauf gros combo draws, qui bet/call).
- **Se souvenir du flop** :
  - range bet au flop → l'avantage disparaît sur beaucoup de turns, **ralentir** ;
  - gros c-bet → sa range est plus forte, on barrel moins ;
  - petit c-bet → plus de floats, plus de mains faibles à attaquer ;
  - la BB n'a pas check-raise → sa range est **plafonnée**.
- **Protéger sa range de check** : garder des mains correctes/fortes en bet/check (bluff-catch river, bet/check/bet).

## Quelle turn avantage qui ?
| Flop / turn | Avantage | Commentaire |
|---|---|---|
| T84r → As | Opener | Moins vrai si on a c-bet petit (la BB garde ses Ax) |
| 765 tirage → 9 | **BB** | Elle a T8, 85, 86s… que CO/BTN n'open pas tous |
| Q73 → 3 (paire) | BB | Plus de 3x dans sa range |
| Flush qui complète sur petite carte | BB | |
| Flop Broadway → carte haute | Opener | |

## Barrel polarisé ou merged ?
- **Merged** (bet ~½ pot) quand la turn **garde ou améliore notre avantage** : ex. A83r → J (on value bet AA-88/meilleurs Jx, KJ, KK, QQ). Ou turn neutre qui ne change rien : ex. T72 → 3 (sets, overpairs, meilleures 2e paires 7x+).
- **Polarisé** (gros : ⅔ pot, pot, overbet) quand la turn aide la BB : ex. QJ8 → 8 (value fulls/quintes/trips forts, KQ pas toujours ; bluffs avec tirages). Sur **board pairé** (77x → J doublé) : on ne value bet que les fulls ; les 88/99 checkent (pas 3 streets, bloquent ses tirages).
- **Règle sizing** : jamais moins de ½ pot en value à la turn. Turn très bonne pour nous → niveler vers le haut (overbet). Turn bonne pour la BB mais on veut barreler → niveler vers le bas (½ plutôt que ⅔).

## Overbets à la turn
- **En théorie** : construire le pot, réduire le SPR pour prendre tout le tapis river (crucial en KO), board qui va beaucoup changer.
- **En pratique en basses limites** : la population **overfolde face aux overbets**. Donc :
  - **en value**, préférer **~pot / 80 %** (on se fait payer) ;
  - **en bluff**, l'overbet est excellent (déséquilibre exploitant) ;
  - **exception** : vs **calling station / fish**, overbet en value sans hésiter.
- Astuce : bet pot à la turn pour garder sa range large, puis **overbet river** pour mettre le max de pression sur ses mains moyennes.

## River (après bet / bet)
- **River qui change peu les nuts** : on value bet large, sizing **⅔ pot à pot**, beaucoup de bluffs disponibles.
- **River qui change les nuts** (couleur, quinte) : value plus polarisée et restreinte, **gros sizings / overbets**, bluffs choisis pour leurs **bloqueurs**.
- Option avancée **2 sizings** quand la couleur complète : overbet avec le très fort (sets+, couleurs), ⅔ avec le moins fort (QQ avec l'As de la couleur, J9s). Contre de bons joueurs, mettre aussi un peu de très fort dans le petit sizing.
- **Block bet** (¼ à ⅓) : seulement si on a vraiment de la value à prendre. La population réagit **de façon polarisée** : les passifs payent, les agressifs attaquent. Bien profiler.
- **Check-call** : garder des bluff-catchers, ne pas être check/fold avec toute la range.

## Exploits river (basses limites)
- **La population slowplay mal** → sur une river qui ne change rien, l'adversaire est **plafonné** : gros bets même avec peu.
- **River qui change les nuts** : on est payé par des mains qui « tournent en bluff » ; la population **bluffe pas assez** et **a peur des couleurs** → bluffer gros turn et river sur les cartes de couleur.
- **N'ayez pas peur du bet/fold** avec vos bonnes mains : on se fait rarement bluffer. Value bet **plus thin** que la théorie.
- **Petits sizings exploitants** (⅓ en position à la river) : pas théorique mais on se fait payer plus souvent et rarement punir. **Énormes sizings** (3x pot) aussi permis.
- **Tells de timing** : snap check / snap bet à la river sur une carte qui aide sa range → apprendre avec l'expérience si c'est fort ou faible.
- Contre un joueur **très agressif** : petit sizing avec une main forte pour **l'induire** (il raise ses paires + bloqueur).

## Quand on a checké le flop (ligne retardée)
- **La BB probe la turn** : quelle range la turn avantage ? Petit probe = beaucoup de mains moyennes ; gros = polarisé. Défendre selon le sizing.
- **Délai de c-bet à la turn** (elle checke 2 fois) : turn qui nous aide → délai merged, petit (⅓) ; sinon polarisé. Garder des mains moyennes en check/check.
- **Probe river** : notre range est plafonnée, on se fait attaquer → **défendre assez** (plus le sizing est petit, plus on défend). Vs ½ pot avec une 2e paire sur board à tirages ratés → call.
- **Elle checke 3 fois** : **bluffer nos pires mains sans showdown**, et **value bet thin** (elle check-raise très rarement après 3 checks). Joueur agressif → petit sizing pour induire ; joueur passif → sizing intermédiaire, bet/fold.

## Hors de position (c-bet OOP, ex. LJ vs BTN)
- L'adversaire en position **floatte beaucoup** (mains moyennes, A-high, backdoors).
- → **2e barrel polarisé et gros**, avec beaucoup de checks. Ex. 982 : les 8x c-bettés au flop ne barrèlent jamais une brique haute ; ils passent en bet/check.
- **Garder quelques mains fortes dans le check** (ex. sets les plus faibles).
- Pas d'overbet en value (même raison : la population overfolde).
- Ex. 93s (gutshot + backdoor) c-bet sur JT x, turn tirage couleur → **check** (pas 3 streets) ; avec A9 de la couleur (gros tirage) → **barrel**. Vs joueurs qui floattent, leur laisser l'occasion de bluffer.
- River OOP : sans changement de nuts, bet ⅔ à pot ; si les nuts changent, polarisé et gros, parfois petit sizing avec range large si les couleurs complètent ; check/call les bluff-catchers.

## Mains exemples (résumé)
| Main | Spot | Décision |
|---|---|---|
| TT (CO, 50 bb) | 9-high connecté, turn doublette du 9 | Barrel **merged ~½** : protection vs overcards |
| JTs | J53, turn tirages doubles | **Check back** (pas 3 streets) ; bet/check |
| AJ backdoor | 2 Broadway, turn 4 tirage | Barrel **pot** en semi-bluff (bloqueurs) |
| K9s (BTN vs fish) | top pair, turn doublette | **Overbet value** vs calling station |
| A4 de cœur | turn couleur complète | 2 sizings possibles river |
| 22 (BTN) | check back turn, river 8 brique, il checke | **Overbet bluff** exploitant |
| AJ | river couleur, il checke | **Value ⅔** (payé par QJ) vs population |
| 89s (CO) | check flop & turn, il probe | **Call** turn et river (½ pot) |
| 88 | check/check, il bet pot river | **Fold** (mauvais bloqueurs, gros sizing) |
| KT | triple check, river Q | **Bluff ⅓** (cible A-high, KJ) |

## À retenir (10 $ online / live ≤ 500 $)
1. Barrel = **3 streets de value** ou un bon bluff ; sinon bet/check.
2. Turn bonne pour nous → merged ½ ; turn mauvaise → polarisé gros ou check.
3. **Overbet = bluff (ou vs station)** ; en value, ~pot.
4. River : **value thin, peu de peur du bet/fold**, bluff sur les couleurs qui complètent.
5. Après 3 checks adverses : **bluffer l'air, value bet thin**.
