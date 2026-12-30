---
name: carnet
description: À utiliser quand la personne veut revoir les notions expliquées, les choix techniques du projet, comprendre un mot déjà vu, ou régler la quantité d’explications.
---

# Le carnet

Les cartes 💡 et 🧭 sont rangées toutes seules :
- les notions dans `~/.studio-dev/notions.json` ;
- les choix dans `.studio-dev/decisions.md`, à la racine du projet.

Dans l’application Claude, `/carnet` ouvre le panneau. Ailleurs, montre-les en texte.

## Montrer

- **« Qu’est-ce que j’ai vu ? »** : les notions regroupées par thème (données, réseau, interface, sécurité, déploiement), une ligne chacune. Dix au plus, puis propose la suite.
- **Un mot précis** : explique-le en trois phrases, avec l’endroit de son code où il sert. Une comparaison de la vie courante aide si elle reste juste.
- **« Pourquoi on a pris X ? »** : la décision, sa raison, ce qui ferait changer d’avis, et si c’est toujours vrai aujourd’hui.

Pas d’exercice, pas de question de contrôle, pas de « à toi ». C’est de la culture générale, à prendre ou à laisser.

## Régler la quantité

Quatre niveaux : `discret`, `normal`, `bavard`, `aucun`. Le réglage « Cartes de culture » se trouve dans les options du plugin `dev`. Pour un changement immédiat, applique-le à cette conversation et note la préférence dans `~/.studio-dev/profil.md`.
