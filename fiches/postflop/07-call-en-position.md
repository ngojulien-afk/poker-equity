# Fiche 07 : Jouer après avoir payé en position
*Module I > 2 - Postflop > B - Stratégie quand on défend*

**Situation** : un joueur open, on **flat en position** (ex. CO open, BTN call). Pas de BB, donc un pot heads-up où **on a la position**.

## Le cadre
- CO open vs BTN call = **~50/50 d'équité** : notre range de flat est serré (pas de déchets), l'opener n'a plus son avantage habituel.
- Sur certains flops (ex. K92r), l'opener garde un léger avantage (~55 %) et peut c-bet petit (⅓ pot) une partie de son range.
- Deux cas à maîtriser : **il c-bet** et **il checke** (le plus fréquent en théorie hors de position).

## Cas 1 : il c-bet ⅓ pot (ex. K92r, CO vs BTN)
**On folde très peu.** Petite mise = cote énorme.
- **Call** : toute paire (Kx, 9x, 2x, pocket pairs), gutshots, A-high/K-high avec backdoor, AQ/AJ offsuit.
- **Raise value** : K9, 22, et les meilleurs top pairs (**AK, KQ**).
- **Raise bluff** : gutshots + backdoors (**JTs, QTs**), petits **Axs**, **8x suited** avec backdoors.
- **Fold** : seulement l'air pur sans backdoor.

**Exploit basses limites** : la population c-bet **trop** hors de position (elle ne connaît pas le check range).
- Ne folder quasiment rien (~4 %), **raise ~15 %**.
- Si l'adversaire ne 3-bet jamais vs raise : **raise encore plus**.

**Vs open early (UTG)** : même % de fold à peu près, mais **moins de raises** (value : KQ seulement ; son range est plus fort). AT9o-type → fold.

## Cas 2 : il checke
La théorie checke ~70-80 % hors de position. Son range de check est souvent **moyen et plafonné**. On mise **~50 % de nos mains**, sizing **~½ pot**.

### Exemple Q84 avec tirage couleur (il checke ~80 %)
- **Value** : top pairs AQ/KQ/QJ, meilleurs 8x. **Pas de slowplay.**
- **Bluffs** : tirages couleur (en garder quelques-uns en check avec showdown value, ex. AJ/AT de la couleur), tirages quinte, meilleurs backdoors couleur K-high/A-high, un peu d'air offsuit et d'underpairs.
- **Vs check-raise** : call paires et tirages couleur, fold gutshots faibles. Pas besoin de range de 3-bet (la population check-raise polarisé).

### Exemple J62r (il checke ~70 %)
- **Value** : AJ/KJ/QJ, meilleures 2e paires avec backdoor (65s), 77/88.
- **Bluffs** : gutshot (45s), backdoors K5s/A5s/A3s, un peu d'air offsuit.
- **Vs check-raise** : call paires, gutshots, 2 overcards.

### Exploit vs population qui c-bet trop (donc check = mains moyennes plafonnées)
- **Pas de bluff à 1 street** : il paye le flop avec ses mains moyennes, il faut **multi-barreler**.
- **Grosses tailles / overbets sur les overcards** à la turn (sauf l'As, qui l'aide).
- **Thin value avec petites tailles** sur ses mains moyennes.
- À 30-50 bb, on peut barreler la turn avec un range **non polarisé**.

## Mains exemples
| Main | Spot | Décision | Pourquoi |
|---|---|---|---|
| K7s | CO c-bet sur Q64 (tirage) | **Call** flop, turn 3 checkée → **bet** (taille réduite possible) | 2 overcards + backdoors ; prendre l'initiative quand il abandonne |
| J8 | J73, il checke | **Check behind** ; turn 2e tirage couleur, il mise ¾ → **call** (pas de raise) ; river 4, ⅔ → **call** (bat TT) | Top pair faible = pas 3 streets de value, mais assez pour bluff-catcher |
| AJ (backdoor cœur) | Q7x, HJ checke | **Erreur de miser ⅓** ; il fallait checker (sinon miser ~½ sur cette texture). Vs check-raise → **fold** | Pas d'équité ni de value suffisante pour une petite mise |

## À retenir (10 $ online / live ≤ 500 $)
1. Vs c-bet ⅓ en position : **folder presque rien, raiser plus que la théorie** (la population sur-c-bet).
2. Vs check : **miser ~½ pot la moitié de ses mains**, value sans slowplay + tirages.
3. Son check = range moyen plafonné → **barreler sur plusieurs streets**, overbet sur les overcards.
4. Top pair faible en position : **contrôle de pot**, bluff-catch plutôt que 3 streets de value.
