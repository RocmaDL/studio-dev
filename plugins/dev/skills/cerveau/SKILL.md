---
name: cerveau
description: À utiliser pour toute question sur l’architecture ou les liens d’un code existant, pour reprendre un projet, noter une décision ou un piège, ou créer sa carte avec Graphify.
---

# Le cerveau du projet

## Trouver

| Question | Où regarder d’abord |
|---|---|
| Où en est-on ? | `.studio-dev/suivi.md`, puis `git log -10` |
| Pourquoi ce choix ? | `.studio-dev/decisions.md`, `docs/adr/` |
| Ça a déjà raté ? | `.studio-dev/pieges.md` |
| Qui utilise X ? Que casse un changement ? | la carte Graphify, si `graphify-out/graph.json` existe |
| Un mot précis dans le code | une recherche de texte, plus directe |

## La carte du code

```bash
graphify query "auth session token"
graphify path "LoginForm" "createSession"
graphify explain "createSession"
```

- Un nom exact : `def`, `callers`, `callees`, `importers`, `tests`, `affected` (ce qu’un changement touche), `chain A B` (chemin d’appel), `outline fichier`.
- `query` cherche les mots **du code**, sans synonyme ni traduction. Transforme la question en trois à huit noms probables, en anglais si le code l’est. Aucun résultat : essaie d’autres noms avant de conclure.
- `--budget 1500` limite la réponse, `--dfs` suit une chaîne, `--no-tests` retire les essais.
- La carte montre où regarder. Ouvre le fichier cité avant d’affirmer quelque chose.
- Après de gros changements : `graphify update .`. Cette commande relit le code sans modèle ni tokens.

**Pas encore de carte.** Elle devient utile vers 150 fichiers de code. Propose-la une seule fois. Si `graphify` manque, l’installer demande un accord : `uv tool install graphifyy` (paquet à deux « y », licence Apache 2.0). Puis `graphify update .` depuis la racine. L’analyse des documents et des images passe par un modèle et consomme des tokens : seulement si elle la demande. Pas de clé d’API à lui réclamer pour ça. `graphify export html` (ou `wiki`, `obsidian`) donne une version à parcourir.

## Suivre une fonctionnalité

Du geste à la base et retour : l’écran, l’appel, la route, la règle, la requête, la réponse, avec `fichier:ligne` à chaque pas. Finis par les cinq fichiers à lire pour la comprendre et l’endroit le plus fragile.

## Noter

Crée `.studio-dev/` au premier besoin. Git l’ignore automatiquement ; un fichier vide `.studio-dev/partage` le rend visible, si elle veut le partager.

- **`index.md`**, 60 lignes au plus, lu à chaque séance : ce que fait le produit, la pile technique, les commandes (lancer, essayer, construire), les dossiers qui comptent, les règles que le code ne montre pas.
- **`decisions.md`** : les cartes 🧭 y arrivent seules. Une décision coûteuse à changer mérite aussi un ADR.
- **`pieges.md`** : `- 30/12/2026 · Symptôme. *Cause* : … *Solution* : … *Raté avant* : …`
- **`suivi.md`**, dix lignes : fait, en attente, prochaine étape.

Écris ce qu’un développeur arrivant demain ne pourrait pas deviner. Ce que le code montre déjà n’y va pas. Aucun mot de passe, aucune donnée de client.

## Reprendre un projet inconnu

Lis le README, le manifeste, l’arborescence sur deux niveaux, le point d’entrée et un parcours complet. Lance le projet. Écris `index.md`, puis explique-le en cinq lignes, avec ce qui t’a surpris.

- Sépare d’abord le code du projet du code copié de tiers et des fichiers générés : seul le premier s’étudie.
- Un nouveau venu arrive ? Ajoute `docs/arriver.md` : lancer le projet, le trajet d’une demande, et un tableau « Je veux changer… / Regarde dans… ».
