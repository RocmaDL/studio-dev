---
name: nettoyer
description: À utiliser pour simplifier du code, retirer code mort, doublons ou dépendances, sans changer le comportement.
---

# Nettoyer sans rien casser

Le comportement ne change pas. Il faut donc des essais au vert **avant** de commencer ; s’il n’y en a pas sur la zone, écris-en deux ou trois. Reste sur ce qui vient de changer, sauf demande plus large.

## Code mort

Cherche avec `npx knip` (JavaScript et TypeScript) ou `vulture` et `ruff check --select F` (Python). Puis, dans cet ordre, un lot à la fois, essais entre chaque : dépendances, exports, fichiers, doublons.

Un outil ne voit pas tout. Avant de retirer, cherche le nom **en texte** dans tout le projet : import dynamique, nom construit, route par nom de fichier, configuration, script de CI, tâche planifiée, API utilisée par d’autres. Un doute : garde, et note-le.

Essai rouge : annule ce lot seulement, et garde l’élément.

## Simplifier

- Sors tôt de la fonction au lieu d’imbriquer.
- Un nom clair remplace un commentaire qui répète le code. Garde les commentaires qui disent **pourquoi**.
- Retire la couche qui ne sert qu’une fois, l’option jamais passée, le cas impossible.
- Deux passages semblables peuvent rester ; au troisième, réunis-les s’ils changent pour la même raison.
- Pas de ternaires en cascade ni de ligne trop maligne. Moins de lignes n’est pas le but, plus facile à lire l’est.
- Le style du projet passe avant le tien.

Rends : ce qui est parti, ce que tu as gardé par prudence, le total des essais. Un commit par lot, sans mélanger avec une nouveauté.
