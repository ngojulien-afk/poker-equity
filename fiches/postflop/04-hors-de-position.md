# Fiche 04 : Jouer hors de position après avoir open
*Module I > 2 - Postflop > A - Stratégie au flop quand on a open*

**Situation** : on open, un joueur **en position** paye (ex. CO open, BTN call). Ce n'est plus la BB.

## Pourquoi tout change
- Le **range de flat en position** est beaucoup plus serré qu'une défense BB (pas de cote, menace de squeeze) : pas de petites cartes ni de mains faibles, et les mains très fortes ont été 3-bet.
- Résultat : **CO open vs BTN call = ~50/50 d'équité** (contre ~57 % pour CO vs BB). Plus d'avantage de range, et ça persiste sur presque tous les flops.
- Ex. K92r, CO vs BTN : la théorie checke ~60 %, et même les mains qui misent sont presque indifférentes.

## Règle de base : CHECK RANGE hors de position
On checke **100 %** de ses mains (simplification très proche de la théorie). Ce n'est pas pour piéger : **c-bet est mauvais** car l'adversaire a trop souvent touché.
> « Si tu c-bets A5s hors de position parce que c'est plus simple, tu brûles de l'argent. »

### Après le check, 3 scénarios
1. **Il checke derrière** → on passe au jeu turn/river (voir fiche turn & river).
2. **Il mise gros** (rare en théorie, donc souvent la partie forte de son range ou une erreur) → défense **serrée** : peu de calls, quasiment pas de check-raise bluff.
3. **Il mise petit (~⅓ pot, le cas le plus fréquent)** → check-call / check-raise / check-fold.

### Exemple K92r, il mise ⅓ pot (50 bb) : check-raise ~x3,5-4
- **Check-raise value** : AK, KQ, KJ (une partie). Slowplay des sets (99) et de K9 pour garder du fort dans le check-call.
- **Check-call** : Kx moyens et faibles, 9x, A-high et mains avec 2 overcards sur le 9 (avec ou sans backdoor), bottom pair (call ou raise).
- **Check-raise bluff** : **QJ, QT, JT** (backdoors, gutshot, bloquent KQ/KJ) ; **A5s, A4s, A3s** (l'As est toujours un out, car l'adversaire n'a presque jamais d'As quand il paye) ; parfois 87s, T8s.
- **Check-fold** : l'air sans équité (A5o sans backdoor, J6…).

**Exploit majeur en basses limites** : les adversaires misent trop après ton check (ils lisent « il n'a rien »), avec beaucoup de mains moyennes qui ne supportent pas un raise. **Check-raise beaucoup**, même plus que la théorie.

## Exceptions : quand on c-bet quand même hors de position
On mise alors **~50 % de nos mains, entre ⅓ pot (peu profond) et ½ pot (profond)**.

**Exceptions de texture** (on a un avantage de nuts) :
- Flops où on a quintes/sets qu'il n'a pas : **J87**, **A99**…
- **9-high quand on est CO vs BTN** : on a K9o, Q9o, J9o, T9o, qu'il ne flat pas. (HJ vs BTN : c'est plutôt les flops **T-high**.)
- Flops avec **deux Broadway** : on a toutes les Broadway offsuit, lui non.
- Flops **A-high**, surtout si l'adversaire 3-bet beaucoup de Ax en value et en bluff (il en a donc peu quand il flat).
- **Boards pairés** (surtout bas ou moyens) : plus d'overpairs, parfois plus de trips.

**Exceptions de situation** :
- **Open early vs call en late position** (au moins 2 sièges entre vous, ex. LJ vs BTN) : avantage de range retrouvé (~53 %). C-bet ~50 % des mains. Plus l'écart est grand, plus tu c-bets : **UTG vs BTN : 75 à 100 %** (ex. ~90 % sur K92r).
- **Exploit début de tournoi vs joueur faible qui flat trop large** : ton range est plus serré, le sien plus faible (et sans ses mains fortes qu'il 3-bet). Tu retrouves l'avantage (~54/46), donc tu peux **c-bet beaucoup** (jusqu'à range bet sur K92r).

> Apprends d'abord la règle (check range), ensuite seulement les exceptions. L'exception ne doit pas devenir la norme.

## Exemples de mains
- **AJ, LJ vs HJ call, flop KQx de la mauvaise couleur, il mise ⅓** : **check-fold** sans hésiter (son range touche énormément). CO vs BTN avec des ranges plus larges : A-high avec 2 overcards sur la 2e paire serait un check-call.
- **QQ sur J75, LJ vs HJ, il mise ⅓** : **check-raise value x3,5** (protection). Turn brique → mise ~⅔ pot (taille géométrique) → all-in river. Sur un As ou un K river, check pour laisser bluffer.
- **KTs sur A-high sec (ou K-high), il mise ⅓** : check-call ou **check-raise bluff** avec le bon combo (bloque la top pair, beaucoup d'outs pour barrel). QTs serait le bluff type.
- **Ace-high sur 955, CO vs BTN** : **c-bet** (exception de texture). ~50 % des mains à ½ pot (la théorie va jusqu'à ⅔ des mains).
- **UTG vs BTN, 8-max live, K92r** : **c-bet ~½ pot** avec presque tout le range (75 % et plus).
- **CO vs BTN fish, début de tournoi, flop sec** : c-bet ~½ des mains à ½ pot. Barrel 5, 6, carreaux, K ; As selon le timing.

## Pour tes formats
- **Live jusqu'à 500 $** : beaucoup de flats en position par des joueurs récréatifs en début de tournoi. C'est l'exception « joueur faible » : remets des c-bets.
- **Online 10 $** : applique le check range + **check-raise bluff** agressif, c'est l'un des meilleurs exploits du chapitre.
