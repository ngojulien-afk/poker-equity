# Fiche 08 : Fondamentaux du jeu en multiway
*Module I > 2 - Postflop > Multiway*

**Situation** : on open, un joueur en position paye **et** la BB paye aussi (ex. CO open, BTN call, BB call). 3 joueurs (ou plus) au flop.

## Pourquoi c'est différent du heads-up
Deux forces opposées qui s'équilibrent :
1. **La force relative de nos mains baisse** (plus de ranges contre nous) → il faudrait une range plus forte pour construire le pot.
2. **L'équité est partagée** → **faire folder l'équité** (*deny equity*) d'au moins un joueur a énormément de valeur. Protéger sa main compte ici, presque jamais en heads-up.

**Résultat** : on c-bet **plus souvent** qu'en heads-up, avec des **petits sizings (~⅓ pot)** et une range plus **merged** (top pairs faibles, 2e paires qui veulent de la protection).

**Le joueur en sandwich** (au milieu, ex. BTN quand la BB reste derrière) subit beaucoup plus de pression avec ses mains faibles/moyennes, même face à un petit bet.

## Ce qu'il faut savoir sur la population
- **Plus il y a de callers, plus il y a de récréatifs** dans le coup → stratégie **fortement exploitante**.
- **Les gens jouent honnêtement en multiway** : peu de gros raises bluff, peu de triple barrels bluff. Ils jouent la force de leur main.
- Ils se défendent moins (« ce n'est pas moi qui ai foldé, c'est nous »).

## Texture 1 : Q84 avec tirage couleur (CO vs BTN + BB)
- Heads-up : check range. Multiway : check ~70 %, bet ~30-40 % (simplification : **un seul sizing ⅓ pot**).
- **Bet** : 88, 44 (pas de slowplay, board dynamique ; on peut checker 44 parfois), meilleures top pairs avec backdoor, les **meilleurs tirages** (combos, ceux qui ont aussi de la value), meilleures 2e paires (A8s, 98, 87s qui veulent protection).
- **Check** : QQ (slowplay possible, bloque les Qx), une partie des top pairs (ex. KQo), tirages moyens (check-call), certains tirages couleur sans rien d'autre.
- **Pas de bluff avec l'air total** (pas d'équité, mauvais bloqueurs).

### Après check : BTN mise, BB paye → on réagit
**Autant de check-raises que de calls.** C'est la grosse leak des joueurs : trop passifs.
- **Raise** : sets (pas de slowplay sur board à tirages), top pairs (pas forcément pour stacker : surtout pour **faire folder l'équité**), combo draws (2e paire + tirage couleur, ex. T9 de la couleur), **backdoor + bloqueurs** (ex. A5 de cœur avec backdoor quinte et couleur).
- **Call** : gutshots, tirages moyens.
- **Fold** : les 2e paires « sales » (ex. T8 sur Q84 : ses outs pour deux paires améliorent aussi l'adversaire). Sur un flop plus sec (A84, K84), les 2e paires sont meilleures. Face à un bet + call plus gros (½ pot+), les 2e paires n'ont plus leur place.
- Moins de 50 bb : encore plus de raises (mains avec lesquelles on part à tapis). En KO, encore plus d'intérêt à grossir le pot.

## Texture 2 : T52 rainbow
- Heads-up : check 75 %. Multiway : check ~64 %, **bet ~⅓ des mains en petit**.
- **Bet** : JJ, QQ (protection ; KK/AA checkent plus), 55/22 et un peu de TT (TT slowplay plus logique, bloque les Tx), **top pairs non-linéaires** : les Tx faibles (T9s-T6s) misent plus (protection) ; AT/KT checkent plus (pas 3 streets, peuvent trap). 2e paires avec backdoor (54s oui, 65s non), 66/77/99/88, **gutshots** (A3s, 43s), **overcards avec backdoors** (QJ, J9s, K6s, A4s).
- Le BTN devrait payer large (toutes les paires) mais la population **folde trop** → nos bets ⅓ avec QJ/AK font folder K-high/A-high.
- Simplification proposée : AK/AQ/KQ check, QJ/QJo/JTo bet.

## Texture 3 : QJT rainbow
- Heads-up CO vs BTN : avantage de range, on mise ~50 % gros. Multiway : **bet ~60 %, petit (⅓)**.
- La BB a peu de mains fortes ici (elle les a 3-bet). Moins de besoin de protection (peu de tirages).
- **Bet merged** : Kx, Ax (préférer ne pas avoir la couleur que l'adversaire peut avoir), JTo, T9, 2e paires… La plus petite paire peut barreler en bluff.
- **Check** : JJ, TT (difficile d'extraire 3 streets, protège notre range de check), une partie des AK/K9.

## Les hotspots d'exploitation
1. **La population c-bet trop**, même avec zéro équité → **attaquer les c-bets en position** (call ou raise). Raise en position met la BB **en sandwich**, elle folde énormément.
2. **Les sizings disent la force** (ou la confiance) : **gros bet en multiway = range forte → fold tranquillement**. Petit bet = mains fatiguées → punir.
3. **Le joueur en sandwich défend trop peu** vs petits sizings → miser beaucoup.
4. **Quand l'opener checke** (il c-bet trop, donc son check est faible) et que tu es BTN → **miser beaucoup**.
5. **En BB**, si l'opener c-bet et le joueur en position flat : **check-raise beaucoup de bluffs** (range de c-bet trop faible, le flatteur flat n'importe quoi).
6. **Pas assez de slowplay de leur part** : check-check au flop + couleur qui rentre à la turn = ils sont plafonnés → **gros sizings turn/river, overbets**.
7. Ils pensent turn/river **comme en heads-up** et oublient que les ranges ont été filtrées à 3.
8. Une top pair faible misée au flop (pour protection) **n'a pas à barreler la turn** : checker beaucoup de turns permet de garder du fort dans la ligne check.

## Sizings exploitants (vs récréatifs, live surtout)
- En live contre de mauvais joueurs, on peut **polariser par sizing** : ¼ pot avec mains de protection/intermédiaires, **beaucoup plus gros avec les mains très fortes** (sets, quintes).
- **Attention** : « très fort » en multiway = **quinte, set**, pas une overpair. JJ sur T52 à 4 n'est pas une main pour miser très gros. Sur 678 ou J97, une paire n'est pas une main de value épaisse.
- S'il y a des bons joueurs dans le coup, rester sur des petits sizings standards.

## À retenir (10 $ online / live ≤ 500 $)
1. Multiway = **c-bet plus souvent, plus petit (⅓), plus merged** : on veut faire folder l'équité.
2. Vs bet + call : **check-raise autant que call**, pas seulement nuts + bluffs.
3. Folder les 2e paires sales ; ne pas bluffer l'air pur.
4. **Gros bet adverse en multiway = fold sans regret.**
5. En live vs fish : grosses mises avec les vraies nuts, petites avec le reste.
