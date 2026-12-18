# Fiche KO 01 : Calculer un bounty et le convertir en jetons et en BB
*Module I > Tournois KO > Fondamentaux & méthode de calcul des KO (+ exercices corrigés)*

## Pourquoi c'est indispensable
- En PKO, le prize pool est coupé en deux : **prize pool classique** (places payées) + **prize pool bounties** (≈ la moitié du total). Ne pas se battre pour les bounties, c'est plafonner son ROI.
- Le bounty **change les cotes** : un call perdant en jetons purs (EV−) peut devenir gagnant (EV+) grâce au bounty. Dans ton tracker, une EV en jetons négative en début de tournoi n'est pas forcément une erreur.
- Il faut donc savoir **convertir le bounty en jetons, puis en BB**, pour savoir si on ajuste un peu (bounty qui vaut 1-2 BB) ou beaucoup (bounty qui vaut 10-25 BB).
- Corollaires : **éviter le late reg** (moins de bounties à jouer, tapis plus courts qui couvrent moins de joueurs ; idéalement pas après ~50 bb), **couvrir un maximum de joueurs**, pression ICM plus faible.
- Grosse source d'edge en basses limites : les uns ignorent les bounties (trop serrés), les autres jouent pour le montant en $ sans le convertir (trop larges pour des bounties qui ne valent rien en BB).

## Étape 1 : le bounty en jetons
> **Bounty en jetons = Stack de départ × (bounty encaissé / buy-in hors rake)**

- « Bounty encaissé » = l'argent que **tu touches tout de suite** en éliminant le joueur. En PKO classique, c'est **la moitié de la prime affichée sur sa tête** (l'autre moitié va sur ta tête).
- Exemple du cours : tournoi 10 € (hors rake), stack de départ 20 000, prime affichée 5 € → tu encaisses 2,50 € → 20 000 × 2,5 / 10 = **5 000 jetons**.

**Repère à retenir : un bounty de départ vaut ≈ ¼ du stack de départ** (25 %), quel que soit le tournoi.

## Étape 2 : ajuster selon le moment du tournoi
Plus le prize pool restant diminue, plus chaque jeton vaut moins d'argent, donc **le même bounty vaut plus de jetons** :

| Moment | Joueurs restants | Bounty de départ en % du stack de départ |
|---|---|---|
| Début | 100 % | **~25 %** |
| Bulle | ~15 % | **~35 %** |
| Fin de tournoi | quelques % | **~50 %** |

⚠ En jetons il augmente, mais **en BB il diminue** (les blinds montent beaucoup plus vite).

## Étape 3 : convertir en BB
> **Bounty en BB = bounty en jetons / grosse blind**

- 5 000 jetons à 100/200 → **25 BB** (énorme : jouer pour les bounties)
- 5 000 jetons à 1 000/2 000 → **2,5 BB** (petit ajustement)
- 7 000 jetons (bulle, 35 %) à 2 000/4 000 → **1,75 BB** (on joue presque comme un tournoi classique)

## Étape 4 : l'équité requise pour payer
> **Équité requise = montant à payer / (pot final après ton call + bounty en jetons)**

Exemple du cours (on couvre l'adversaire) : il shove 20 000, pot final 40 500.
- Sans bounty : 20 000 / 40 500 = **49 %**
- Avec bounty de départ (5 000) : 20 000 / 45 500 = **44 %** (−5 points)
- S'il a doublé son bounty (10 000) : 20 000 / 50 500 = **40 %**

**Condition** : il faut **couvrir** l'adversaire, sinon on ne gagne pas son bounty.

## Méthode rapide à la table : le Bounty Power
> **Bounty Power = (nombre de bounties de départ sur sa tête) / (nombre de stacks de départ dans son tapis)**

| Bounty Power | Baisse d'équité requise (equity drop) |
|---|---|
| 0,5 | ~3 % |
| 1 | ~5 % |
| 2 | ~9 % |
| 3 | ~11 % |

- Le bounty power est **stable dans le temps** : pratique en multi-table.
- Moyen : entre 1 et 2. Au-dessus de 2 : énorme, il faut chercher à jouer ce joueur. Supérieur à 3 : rare (face à un très court).
- Ex. : 40 000 jetons et le bounty de départ (stack de départ 20 000) → 1 / 2 = **0,5** → −3 %.
- Ex. : 6 500 jetons et le bounty de départ → 1 / 0,33 ≈ **3** → −11 %.

## Le « stack effectif » corrigé (raccourci du cours)
Quand le bounty pèse lourd, **un tapis joue comme s'il était plus court** : 18 BB avec un bounty qui vaut 10 BB (bounty power ≈ 2, drop ≈ 9-10 %) ≈ **jouer comme à 13-14 BB** en tournoi classique. Même idée face à un adversaire : un BTN à 33 BB avec un bounty de ~6 BB se défend comme s'il avait ~25 BB.

## Exemples du cours : la range de call change énormément
- **BTN shove 15 BB (40 000 jetons), BB 2 500, bounty de départ 5 000 (2 BB), BP 0,5** : équité requise 48 % → ~45 %. On paye un peu plus large (toutes les paires, Ax, quelques Broadway), sans folie.
- **BTN shove 13 BB (6 500 jetons), BB 500, bounty de départ 5 000 (10 BB), BP ≈ 3** : équité requise ~**31 %** → on paye jusqu'à Q5o, 75s… Ça paraît « fish », c'est mathématiquement juste.
- Évolution pour un shove à 15 BB (même range) : BP 1 → ~42 % ; BP 2 → ~35 % ; BP 3 → ~31 %.
- **Mental** : tu vas payer T6 contre AT et perdre. Ne sois pas orienté résultat : vérifie sur Equilab après la session.

## L'impact sur l'ICM
- Les bounties **réduisent la pression ICM** (risk premiums plus faibles, parfois **négatifs** quand on couvre).
- Ex. bulle, 1 000 joueurs, SB 23 BB shove, BB 11 BB : en tournoi classique la BB paye ~24 % des mains (risk premium 15 %). En PKO (bounty BB = 1,6 BB), elle paye **~32 %** (risk premium 11 %) ; celui de la SB passe de +3 % à **négatif**.
- Pourquoi : le min-cash vaut moins (une partie est partie dans les bounties), et **doubler permet de couvrir des joueurs** pour jouer leurs bounties ensuite.
- Le gros tapis peut mettre **encore plus de pression** qu'en tournoi classique.

---

## Exercices corrigés (formats que tu joues)
**Exercice 1 : PKO online 10 $ (hors rake), stack de départ 20 000, prime affichée sur la tête de l'adversaire 5 $ (bounty de départ). Niveau 100/200.**
- Tu encaisses 2,50 $ → 20 000 × 2,5 / 10 = **5 000 jetons** → 5 000 / 200 = **25 BB**.
- Au niveau 1 000/2 000 (toujours en début de tournoi) : **2,5 BB**.

**Exercice 2 : même tournoi, l'adversaire a 10 $ sur la tête (il a déjà sorti 2 joueurs).**
- Tu encaisses 5 $ → 20 000 × 5 / 10 = **10 000 jetons** (le double).

**Exercice 3 : le call en BB. Blinds 500/1 000, ante BB 1 000. Il shove 12 000 (12 BB) du BTN, tu es BB et tu le couvres. Bounty de départ sur sa tête (5 000 jetons).**
- Pot avant ton call : 12 000 + 500 (SB) + 1 000 (ta BB) + 1 000 (ante) = 14 500. Tu dois payer 11 000. Pot final : 25 500.
- Sans bounty : 11 000 / 25 500 = **43 %**.
- Avec bounty : 11 000 / (25 500 + 5 000) = **36 %** (−7 points).
- Vérification bounty power : 1 bounty / (12 000 / 20 000 = 0,6 stack) ≈ 1,7 → drop attendu ~8 %. Cohérent.

**Exercice 4 : bulle, même tournoi, blinds 2 000/4 000. Un joueur avec le bounty de départ.**
- Bounty ≈ 35 % de 20 000 = **7 000 jetons** = **1,75 BB**. Petit ajustement seulement.

**Exercice 5 : live KO à bounty FIXE (adapte au tournoi réel).** Ex. 300 € hors rake dont 100 € de bounty fixe, stack de départ 30 000.
- Tu encaisses 100 € → 30 000 × 100 / 300 = **10 000 jetons** (33 % du stack de départ). À 200/400 → 25 BB.
- En KO fixe, la prime sur la tête ne grossit pas : le bounty power baisse quand le joueur accumule des jetons. (Le cours traite les PKO ; la formule reste la même.)

## À retenir
1. **Jetons = stack de départ × encaissé / buy-in** (≈ ¼ du stack de départ au début, ~⅓ à la bulle, ~½ à la fin).
2. **BB = jetons / BB du niveau.** C'est ce chiffre qui dit à quel point tu ajustes.
3. **Équité requise = à payer / (pot final + bounty).** Seulement si tu couvres.
4. Raccourci : **bounty power 1 ≈ −5 %, 2 ≈ −9 %, 3 ≈ −11 %**.
