# Étape 5 : plan de réalisation

**But :** quelqu’un qui débute installe le studio en une ligne, comprend quoi en faire en cinq minutes et trouve les extensions utiles sans risque.
**Conception :** [2026-12-30-studio-dev.md](2026-12-30-studio-dev.md), sections 4 et 11.

## Choix
- **Deux installeurs courts, un seul réglage partagé.** `installer.sh` et `installer.ps1` vérifient Git, Node et Claude Code, ajoutent le dépôt, installent `dev-complet`. La modification de `settings.json` est écrite une seule fois, en Node, dans `regler.mjs`.
- **L’installeur ne change pas le mode de permission.** Il active seulement les mises à jour. Le mode Auto se propose dans la visite, avec son explication, et la personne le choisit.
- **La visite est un panneau**, ouvert une fois au premier démarrage, puis par `/visite`. Sans panneaux (terminal, T3 Code), le skill `demarrer` joue le même rôle.
- **Le catalogue est court.** Source unique en JSON, version pour Claude et version publique fabriquées. Il indique comment installer, ce que ça demande et ce qui a été vérifié ; aucune extension n’y est dite sûre sans lecture.
- **T3 Code** : un script relie les skills dans `~/.agents/skills`, sans rien écraser.

## Tâches
- [x] 1. `regler.mjs`, `installer.sh`, `installer.ps1`, avec leurs essais
- [x] 2. Visite guidée, avec ses essais
- [x] 3. Catalogue, outil de fabrication, relevé GitHub, surveillance du lundi
- [x] 4. Liaison des skills pour T3 Code et les autres agents
- [x] 5. Guides : installer, premières demandes, sécurité ; README
- [x] 6. Installation dans un dossier neuf sur les trois systèmes, parité, bilan

## Bilan du 30/12/2026
- **Installeurs** : essayés sous Linux dans des dossiers vierges, dont un avec une espace dans son nom. Environ 1,3 s depuis le dossier local. Relancer met vraiment à jour : le premier jet ne le faisait pas, `install` laissant en place un plugin déjà présent.
- **Retrait** : la commande du guide enlève la source et tous les packs, essayée.
- `installer.ps1` n’a pas pu tourner ici, faute de Windows. Le contrôle GitHub le lance avec les deux versions de PowerShell, et `installer.sh` sous Mac et Linux.
- **Visite** : six étapes, ouverte dans un vrai terminal à côté de l’équipage. Le bouton « Suivant » y était coupé : il est passé en tête du panneau. Pas encore regardée dans l’application.
- **Catalogue** : 38 extensions, relevées sur GitHub. Aucune n’a été lue en entier, et le catalogue le dit.
- **Parité** : les 191 éléments de l’ancien environnement ont une destination et une preuve. Le plugin Gemini personnel n’est pas publié et reste installé à part.
- 55 essais Node et 12 essais de panneaux. Relecture par Gemini : quatre remarques reprises.
- Pas encore vu : T3 Code avec le studio, l’installeur depuis GitHub (il faut d’abord publier), un vrai débutant devant la visite.
