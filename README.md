# PokerEquity — Ranges, Festivals & Notes

Application web (Flask + JS vanilla), pensée d'abord pour le téléphone.

## Fonctionnalités
- **Ranges** : grille 13×13 lisible, sélection du spot en un geste (Open / vs Open / vs 3bet / BvB, position, adversaire, stack). Pastille ● sur chaque spot/stack déjà enregistré, bibliothèque classée par spot.
  - Mode lecture par défaut (pas de peinture accidentelle) ; **Modifier** pour peindre au doigt ou à la souris (case entière ou moitié = stratégie mixte), enregistrement automatique.
  - Changer de stack : glisser la grille (téléphone), ← → ou molette (ordinateur).
  - « Copier vers… » plusieurs stacks d'un coup.
- **Festivals** : liste des tournois d'un festival pour choisir son programme (Prévu / Si bust / Option / Alternative / Si qualifié), programme jour par jour avec la logistique, suivi des dépenses, saisie des résultats (balles, gains, place) et **bilan** : résultat net après frais, ROI, ITM, budget (base / pire cas / tout jouer). Totaux cumulés sur tous les festivals.
  - Modèle intégré : TMT 21 Taipei (Red Space, 29/01 → 01/02/2027, programme public).
  - Import d'un programme par copier-coller depuis Google Sheets / Excel.
- **Notes** : *reads* sur les adversaires (style, tags Nit / LAG / Calling station…, mains montrées) et *spots* à revoir.
  - Saisie de la main en un tap par carte : clavier 52 cartes (jeu 4 couleurs), remplissage automatique Moi → Flop → Turn → River, cartes déjà utilisées grisées ; au clavier d'ordinateur, taper `AsKd…`, Retour arrière pour corriger.
  - Positions, stack effectif, action street par street, tags, lien vers un festival, drapeau « À revoir ».
  - Filtres Spots / Reads (groupés par joueur) / À revoir, recherche (joueur, main `AKs`, tag, texte).
- **Synchro cloud** (Réglages ⚙︎) : même phrase secrète sur chaque appareil ; ranges, festivals et notes se synchronisent automatiquement (fusion par élément le plus récent si les deux appareils ont changé).
- **Sauvegarde / restauration** par code copier-coller (accepte aussi les anciens codes « ranges seules »).
- Installable sur l'écran d'accueil (manifest + icône).

## Structure
- `app.py` — page + API de synchro (`/api/sync/pull`, `/api/sync/push`, `kind` = `ranges` | `festivals` | `notes`)
- `templates/index.html` — squelette de la page
- `templates/static/` — `app.css`, `js/{core,ranges,festivals,notes,app}.js`, `data/` (modèles de festivals), icônes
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
