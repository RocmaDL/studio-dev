---
name: documenter
description: À utiliser pour écrire ou mettre à jour un README, une documentation d’API ou un guide.
---

# Documenter

Écris pour quelqu’un qui arrive : la personne dans six mois, ou un client. Une page courte et vraie vaut mieux qu’une grande page fausse.

## Le code est la source

Commandes depuis `package.json`, variables depuis `.env.example`, routes depuis leurs fichiers, options depuis `--help`. Lance chaque commande citée. Une partie tirée du code se place entre `<!-- AUTO-GENERATED -->` et `<!-- /AUTO-GENERATED -->`, pour la refaire sans toucher au texte écrit à la main.

## README

1. Ce que c’est, en deux phrases, avec une image si ça se voit.
2. Installer et lancer, commandes prêtes à copier.
3. Variables : nom, rôle, où l’obtenir. Jamais la valeur.
4. Essais et mise en ligne.
5. Où est quoi, en dix lignes.

## Le reste

- **Décision** : `docs/adr/`, une page par choix difficile à défaire (contexte, choix, ce qu’on perd).
- **Plan du code** : Graphify s’il est installé (`dev:cerveau`) ; sinon une page de moins de 500 lignes par grande partie, avec sa date.
- **API** : produite depuis les schémas (OpenAPI), avec un exemple d’appel et d’erreur par route.
- **Aide d’exploitation** : comment déployer, revenir en arrière, restaurer, qui prévenir.
- **Commentaire** : le pourquoi, une limite, un piège. Pas une traduction du code.

## Mettre à jour

Pars du diff : quels noms, commandes, variables et écrans ont changé ? Cherche-les dans tous les `.md`. Vérifie liens et chemins. Une page inchangée depuis longtemps à côté d’un code qui a bougé est suspecte : relis-la, ne change pas seulement sa date. Pas de nouvelle page si une existante peut accueillir l’information.
