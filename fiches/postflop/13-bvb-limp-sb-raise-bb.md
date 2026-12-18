# Fiche 13 : Blind vs Blind, la SB limpe et la BB relance (iso)
*Module I > 2 - Postflop > BvB : Limp SB / Raise BB*

**Situation** : la SB limpe, la BB **isole** (relance), la SB **limp-call**. La BB joue **en position**, la SB hors de position. Référence : **50 bb**.

## Les ranges
- **Iso BB** : value + un bloc de « trash » offsuit en bluff (Q5o, Q4o, T5o, 95o… ~16 combos, les choix exacts importent peu, la fréquence oui).
- **SB après iso** : limp-raise quelques mains (AQo, QQ/JJ, AA, K7s en bluff…), **limp-call** une range **filtrée** (pas de trash) qui ressemble à une range d'**open BTN**. Moyen mnémotechnique : « est-ce que j'open ça au bouton ? »
- Conséquence : la SB a les **Broadway, connecteurs suited, petites paires** ; la BB a des **mains offsuit déconnectées**.

## Qui a l'avantage ?
- **~85-90 % des flops sont à ~50/50** : 2 Broadway (même légèrement SB 52 %), paired secs, connectés 9-high à 6-high, A-high…
- **Avantage BB** : **flops très bas** (5-high, paired low comme 553). Rares (~1/10 des flops).
- **Monotone** : avantage de range inchangé, mais **avantage de nuts à la SB** (plus de suited).

## Stratégie BB (c-bet en position)
| Flop | C-bet | Sizing |
|---|---|---|
| **Très bas (5-high, ex. 542)** | ~⅔ des mains | **¼ pot** (les Ax ont des gutshots) |
| **Bas 7-high (ex. 742)** | ~⅔ | **~40 % pot** (plus cher : moins d'équité pour nos Ax) |
| **Paired low (553)** | quasi **range bet** | très petit |
| **Middle connecté (876 FD)** | ~40 % | **⅔ pot** (polarisé ; la SB connecte bien) |
| 9-high / 8-high | ~⅔ en théorie (moins avec la range simplifiée, peu de 9x) | ~40 % pot |
| **Q72 dry** | très haute fréquence | **très petit** (attaquer les auto-folds) |
| 1 Broadway connecté | ~40 % | cher |
| Paired middle (ex. 88x) | modéré (~⅓) | ⅓ pot (la SB a beaucoup de 8x, 9x, T) |
| 2 Broadway | 50 % | ⅓ pot |

Logique : **mains faites qui souffrent d'un check-raise → check back.** Paires + backdoor couleur = excellents bets (call facile vs check-raise, équité en bonus).

## Stratégie SB face au c-bet (hors de position)
### Vs 742 (c-bet ~40 %, ⅔ des mains)
- Check-raise ~25 %, check-call beaucoup, fold ~40 %. Sizing de check-raise **gros** (ne pas lui donner une bonne cote).
- **Check-raise value** : meilleures top pairs (beaucoup !), top pairs avec backdoors (76s, 75s), sets/2 paires.
- **Check-raise bluff** : 3x/5x + backdoor couleur, overcard + backdoors (Q5s, J5s), T8 offsuit avec bonne couleur (bloque ses backdoors).
- **Check-call** : sets/2 paires (slowplay), 4x/2x, **les As** (presque tous), 2 Broadway avec backdoor. Ne pas folder les overcards : sa range contient beaucoup d'air.
- En basses limites : **moins check-raise les top pairs faibles** (76, 75) si on n'est pas à l'aise, garder les grosses.

### Vs 553 (range bet ¼)
- **Check-raise ~⅓**, fold seulement ~20 %. Value : 5x (A5 parfois slowplay), 33, 44/66.
- Bluffs : tirages / backdoors sans showdown value (96 de carreau…), 2 overcards + backdoor quinte (Q7 de cœur).
- La population sait c-bet les textures sèches mais **se défend mal vs check-raise** → être **plus agressif que la théorie**.
- Après un check-raise qui ne passe pas, si la turn n'aide pas : **abandonner sans état d'âme** (sa range est filtrée).

### Vs 876 FD (c-bet ⅔, 40 %)
- Raise peu (~20 %), fold plus (cote moins bonne).
- **Check-raise petit** (~x2,5) avec les mains très fortes : garder sa range large, attendre une turn safe.
- Value : 8x avec équité (T8, 98), sets, quintes ; **T9 slowplay** (on a les nuts, laisser barreler). Hotspot : la population raise toujours ses quintes → leur check-call est démuni.
- Bluffs : **combo draws** uniquement (Q5 carreau, K9 carreau, A5/A9 avec l'As de la couleur).
- Fold : 7x sans backdoor (K7, Q6 sans couleur).

### Vs Q72 (range bet ¼)
- Folder seulement le bas 17 % : beaucoup de mains peu intuitives à défendre.
- Check-raise value : QJ/QT (meilleures top pairs), Q9/Q8 avec backdoor. 22 check-raise, **77 slowplay** (bloque), Q7 souvent check-raise.
- Check-raise bluff : flush draws sans showdown value, cartes autour du 7 avec backdoors (86s, 85s, 96s, 65s), Q-under avec backdoor (bloque les top pairs).
- Check-call : autres Qx, 7x, toute paire, A-high, K8+.

### Vs K J 4 (2 Broadway, c-bet 50 % ⅓)
- Range de check-raise **très sélective** et **gros** : KJ, 44, JJ (pas de slowplay à 50 bb), bluffs = **A-high avec l'As de cœur** (bloqueur clé) et petits backdoors (65s, 53s de cœur), rarement Q2/Q3.
- Check-call : toutes les paires, A-high avec backdoor, flushs draws restants.

## Profondeur
- **100 bb** : quasi identique à 50 bb ; sizings un peu plus gros, check-raise value un peu plus serré (la top pair vaut moins deep).
- **25 bb** : l'iso BB devient **polarisée** (plus de K8o, Q8o, Q9o, QT, KJo : on ne veut pas iso puis folder face à un jam).
  - **K-high connectés, 9-high, 8-high** : la BB connecte moins → **check back plus** ; la SB peut **lead (donk)** et checker ses Kx en exploit (la population sur-c-bet).
  - **Ax** : un peu moins d'As des deux côtés, même stratégie.
  - **2 Broadway** : passe à l'avantage SB (~54 %) → BB check back beaucoup, SB lead possible (sizing pas trop petit, les top pairs jouent pour le tapis).
  - **Boards bas/connectés** : encore plus à l'avantage BB → c-bet très haute fréquence ; SB peut lead plus merged.
  - ICM/KO peuvent tout changer.

## À retenir (10 $ online / live ≤ 500 $)
1. Spot proche de **BB vs BTN** : appliquer la logique de défense de BB.
2. BB : petit et fréquent sur les flops secs/bas, gros et rare sur les connectés.
3. SB : **check-raise plus que la théorie** vs la population qui c-bet trop les flops secs.
4. Après un bluff qui échoue (il paye un check-raise sur board sec) : abandonner, il ne lui reste que des mains correctes.
5. Toujours la même méthode : **texture → qui est avantagé → fréquence → sizing → mains ciblées**.
