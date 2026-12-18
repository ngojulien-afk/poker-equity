# Fiche 02 : Réagir face à un check-raise (en position)
*Module I > 2 - Postflop > A - Stratégie au flop quand on a open*

**Situation** : on open (BTN ou LJ), la BB paye, on c-bet, la BB check-raise. Référence de travail : **50 bb** (la profondeur la plus fréquente en MTT), puis ajustements.

## Les 3 principes
1. **En position on défend beaucoup** : meilleure réalisation d'équité, et notre petit c-bet nous donne une bonne cote (ex. c-bet 1,5 dans 6, raise à 6 : 4,5 à payer pour un pot de ~13).
2. **Ne jamais folder une paire** sur un board sec à 50 bb (sauf contre un nit).
3. **Les « re-raises » (3-bets) sont rares** : on joue surtout en call/fold. Les mains fortes servent aussi de slowplay pour protéger notre range de call.

## Board très dry : A92r (c-bet ~25-33 %, BB raise ~x4)
On continue ~60 % des mains.
**Call :**
- Toute paire (Ax, 9x, 2x, pocket pairs).
- **Deux overcards sur la 2e paire + backdoor flush** (KJ, KT, QJ, JT avec la couleur).
- Tout **K-high + backdoor flush**.
- Tout **gutshot** (43, 53, 54, avec ou sans backdoor).
- **Double backdoor** (BDFD + BDSD avec une overcard) : 87s, 74s, Q3s de la bonne couleur.

**Fold :** toutes les Broadway offsuit sans paire, les Q-high + backdoor (sauf double backdoor), les mains sans équité.

**Ajustements :**
| Contexte | Ajustement |
|---|---|
| BB raise **trop petit** (x3) | Call **beaucoup plus** : tous les K + backdoor, les J/T + backdoor. Pense à la cote, pas au « x3 ». Si l'adversaire barrel toujours la turn, réduis un peu |
| BB **nit** (raise surtout pour la value) | Fold les Ax faibles sans backdoor (A6) ! Call Ax + backdoor, **9x + backdoor**, gutshots. Re-raise davantage les deux paires et les sets |
| **100 bb** (BB raise ~x5,7) | Un peu plus de folds (K + backdoor seul fold, certains 9x offsuit deviennent indifférents) |
| **Moins de 30 bb** | La BB check-raise très peu. Vs x4 : **3-bet bluff ~x2,5** (ex. à 10 quand on a misé 4), très rentable en basses limites car les joueurs ne raisent pas leurs Ax en value. **Pas contre un nit** |
| **Open LJ** (range plus fort) | La BB raise moins et de façon plus polarisée. On défend ~60 % : toutes les paires, les 2 overcards + backdoor, les meilleurs double backdoors (T9s, 87s). Fold K + backdoor |

## Board intermédiaire : K64 two-tone (c-bet ~33 %, BB raise ~x3)
On fold seulement ~1/3, on **re-raise ~x2** (à 50 bb, ça engage déjà ¼ du stack).
**Call :** toute paire (Kx, 6x, 4x, 22, 33), tous les tirages couleur et quinte, **A-high + backdoor flush** (A9 avec la couleur : call ; A9 sans : fold), **deux overcards sur le 6 + backdoor** (98s, T9s, J9s).
**Fold :** une seule overcard + backdoor (Q3s sans la couleur), A-high sans backdoor.
**Re-raise value :** **KQ plutôt que AK** (même force, mais KQ craint les As turn) ; AA aime raise (bloque moins de Kx adverses) ; sets du bas (44), deux paires. Avec KK/66 → call (bloquent la value adverse).
**Re-raise bluff :** QJ, QT, JT + backdoor (en prendre 2 sur 3) ; bottom pair + backdoor (J4, T4 : bloque la value adverse).
**Adaptation** : contre une barre de fer, fold les backdoors ; contre un agressif, re-raise tous les QJ/QT/JT.

| Profondeur | Ajustement sur K64 |
|---|---|
| 100 bb | BB raise ~x3,5 avec un range plus polarisé (moins de top pairs). On fold ~45 % (fold A + backdoor, 2 overcards + backdoor sans tirage couleur). Re-raise ~x2 avec les combo draws et les **6x en bluff** (bloquent deux paires et sets). Contre un passif : call les 2e paires. Contre un agressif : re-raise-les |
| 30 bb et moins | BB raise ~x2,5, plus de top pairs. On fold seulement ~30 %. Call toute paire, tirages, A/2 overcards + backdoor. Re-raise (ex. à 12) les meilleures top pairs + **combo draws** (A5 avec As : bloqueur de la couleur) |
| Open LJ | Quasi identique : un peu plus de folds sur les 2 overcards + backdoor |

## Board drawy : 764 two-tone (c-bet ~50 %, BB raise ~x2,75)
Le range de check-raise de la BB est polarisé (sets, deux paires, quintes, gros tirages). Pas de petits re-raises : **call ou all-in**.
**Call :** toute paire du board, **grosses overpairs (JJ+)**, 8x + backdoor flush, tout 5x (OESD).
**All-in :** **petites overpairs (88-TT)**, car la BB n'a pas KK/QQ/JJ et beaucoup de turns te nuisent. Combo draws (A3, Q3, A5 de la couleur), quelques paires + tirage couleur.
**Fold :** 2 overcards + backdoor (J9 sans la couleur), A-high + backdoor (ces mains-là auraient dû checker au flop).

| Contexte | Ajustement sur 764 |
|---|---|
| **Nit** | Même 99-JJ perdent de l'argent ! Call les paires + tirages, tirages, sets/deux paires. All-in seulement les combo draws |
| 100 bb (raise x3) | 5-10 % de folds en plus. Re-raise rare : 5x **avec** backdoor (pas K5 sans), combo draws, quintes, petits sets. Fold les paires du board avec kicker A/K bloqueur de bluffs |
| 30 bb | **All-in** avec 88 à QQ, combo draws, top pairs moyennes (K7). Call AA/KK (slowplay), grosses top pairs, flush draws, gutshot + bon backdoor (J8 avec le J de la couleur), 5x, sets |
| Open LJ | All-in ~13 %, call 56 %, fold ~30 %. Overpairs all-in jusqu'à JJ |

## Exemples de mains (vidéo d'exemples)
- **54s vs x5 sur A-high** : call (gutshot vers les nuts + backdoor). Turn check → mise pour faire folder.
- **86s sur K83, 90 bb** : jamais fold une paire. Call OK, ou **re-raise bluff rare** avec ce combo (bloque 8x/K8, couleur sans valeur).
- **JTs gutshot nuts + backdoor sur Q-high** : call clair (3 pour 1). Fold sur la grosse mise turn sans amélioration.
- **KTs avec 2 overcards + backdoors, open LJ** : call (trop d'équité). Turn check de la BB → bluff ½ à ⅔ pot.
- **Nuts sur K-high drawy** : **slowplay** (call), sinon ton range de call est trop faible. River : payer all-in.
- **Top pair moyenne à 27 bb sur board drawy** : **all-in** (protection + value contre les 8x).
- **A3s overcards + backdoor flush, open LJ, check-raise** : call obligatoire. Mauvaise turn + mise → fold, ne pas s'acharner.

## Application à tes formats
- **Online 10 $** : les tailles de check-raise sont souvent mal calibrées. **Calcule toujours ta cote** et défends davantage contre les petits raises.
- **Live jusqu'à 500 $** : beaucoup de joueurs ne check-raisent qu'en value. Contre eux, adopte la ligne « nit » : fold les Ax faibles, même les overpairs moyennes sur boards drawy.
