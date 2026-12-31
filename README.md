# PokerEquity — Ranges, Live & Notes

Application web (Flask + JS vanilla), pensée d'abord pour le téléphone.

## Fonctionnalités
- **Ranges** : grille 13×13 lisible, sélection du spot en un geste (Open / vs Open / vs 3bet / BvB, position, adversaire, stack). Pastille ● sur chaque spot/stack déjà enregistré, bibliothèque classée par spot.
  - Mode lecture par défaut (pas de peinture accidentelle) ; **Modifier** pour peindre au doigt ou à la souris (case entière ou moitié = stratégie mixte), enregistrement automatique.
  - Changer de stack : glisser la grille (téléphone), ← → ou molette (ordinateur).
  - « Copier vers… » plusieurs stacks d'un coup.
- **Live** (`#/live`) : vue d'ensemble « suis-je gagnant en live ? » — résultat net après frais, ROI, ITM, nombre de tournois, filtre par année et courbe du résultat cumulé, sur tous les clubs et festivals.
  - **Clubs / tournois réguliers** (ex. un club de Hong Kong) : chaque tournoi joué (date, buy-in, balles, gains, place), ajout rapide d'un tournoi déjà joué, historique par mois, bilan par tournoi (joués, ITM, ROI, net) et dépenses éventuelles.
  - **Festivals** : liste des tournois d'un festival pour choisir son programme (Prévu / Si bust / Option / Alternative / Si qualifié), programme jour par jour avec la logistique, suivi des dépenses, saisie des résultats (balles, gains, place) et **bilan** : résultat net après frais, ROI, ITM, budget (base / pire cas / tout jouer). Un festival encore en préparation (sans résultat) ne compte pas dans le total.
  - Modèle intégré : TMT 21 Taipei (Red Space, 29/01 → 01/02/2027, programme public).
  - Import d'un programme par copier-coller depuis Google Sheets / Excel.
- **Notes** : *reads* sur les adversaires (style, tags Nit / LAG / Calling station…, mains montrées) et *spots* à revoir.
  - Saisie de la main en un tap par carte : clavier 52 cartes (jeu 4 couleurs), remplissage automatique Moi → Flop → Turn → River, cartes déjà utilisées grisées ; au clavier d'ordinateur, taper `AsKd…`, Retour arrière pour corriger.
  - Positions, stack effectif, action street par street, tags, lien vers un festival ou un club, drapeau « À revoir ».
  - Filtres Spots / Reads (groupés par joueur) / À revoir, recherche (joueur, main `AKs`, tag, texte).
  - **Import de mains online** (bouton « HH ») : capture d'écran de l'historique (Natural8 / GGPoker, lue par Claude côté serveur) ou historique texte collé (PokerCraft, PokerStars). Le pseudo est un réglage, retenu sur l'appareil. Les montants sont recontrôlés (pots par street, gains) et les écarts signalés.
  - **Replayer** : table avec les sièges (toi en bas, en jaune), action par action, ⏮ ◀ ▶ ⏭, lecture auto, glisser / flèches du clavier, historique cliquable, affichage en bb ou en jetons.
  - **Partager** (toutes les notes) : message court pour WhatsApp, une ligne par street (pot, cartes, actions, % du pot), folds regroupés, option Quiz qui coupe avant ta dernière décision.
- **Fiches** : fiches techniques de la formation Kill Tilt (jeu postflop, pots 3-bet, tournois KO), classées par chapitre. Recherche plein texte, lecture confortable sur téléphone (tableaux défilants), fiche précédente / suivante, suivi « lue » (stocké sur l'appareil).
  - Sources Markdown dans `fiches/<chapitre>/NN-*.md` (+ `fiches/chapters.json`). Après un ajout ou une modification : `python3 tools/build_fiches.py` régénère `templates/static/data/fiches.json`.
- **Synchro cloud** (Réglages ⚙︎) : même phrase secrète sur chaque appareil ; ranges, live (festivals et clubs) et notes se synchronisent automatiquement (fusion par élément le plus récent si les deux appareils ont changé).
- **Sauvegarde / restauration** par code copier-coller (accepte aussi les anciens codes « ranges seules »).
- Installable sur l'écran d'accueil (manifest + icône).

## Structure
- `app.py` — page + API de synchro (`/api/sync/pull`, `/api/sync/push`, `kind` = `ranges` | `festivals` (festivals et clubs) | `notes`) + lecture des screenshots (`/api/hh/parse`)
- `templates/index.html` — squelette de la page
- `templates/static/` — `app.css`, `js/{core,ranges,festivals,hh,notes,fiches,app}.js`, `vendor/marked.min.js` (rendu Markdown, MIT), `data/` (modèles de festivals, `fiches.json`), icônes
  (sous `templates/` pour être embarqué par `includeFiles: templates/**` sur Vercel)

Les ranges gardent le même format de stockage qu'avant (`localStorage.pkr_ranges`, même table Neon `ranges`) : rien à migrer.

## Lancer en local
```bash
pip install -r requirements.txt
python app.py
```

## Déploiement (Vercel + Neon)
- **Hébergement** : Vercel (`vercel.json`).
- **Base de données** : Neon (Postgres). Tables `ranges` et `festivals` créées automatiquement.
- **Variable d'environnement requise** : `DATABASE_URL` = chaîne de connexion *pooled* Neon.

Sans `DATABASE_URL`, l'appli fonctionne quand même : seule la synchro cloud est désactivée (données en localStorage).

### Lecture des screenshots de mains (optionnel)
- `ANTHROPIC_API_KEY` : clé API Anthropic (console.anthropic.com) qui paie la lecture, quelques centimes par capture.
- `HH_IMPORT_PASSPHRASE` : la même phrase secrète que la synchro. L'appli est publique : seule une demande qui porte cette phrase peut utiliser la clé.

Le modèle utilisé exige la conservation des données sur 30 jours côté Anthropic, et un repli automatique vers un autre modèle est activé si une lecture est refusée. Sans ces deux variables, l'import par historique texte fonctionne toujours.
