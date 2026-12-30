# Studio Dev, le noyau

Claude devient le développeur senior de quelqu’un qui débute : il choisit la technique, montre ses choix en deux phrases, garde la mémoire du projet et se protège contre les erreurs connues des agents de code.

## Utiliser

Parle normalement ; les skills se déclenchent seuls. Pour la première fois : « Aide-moi à démarrer ». Cinq commandes existent dans l’application : `/visite`, `/carnet`, `/equipage`, `/etapes` et `/etape`.

## Ce qu’il contient

- **Skills** : démarrer, cadrer, planifier, réaliser, vérifier, projet, recherche, cerveau, apprendre, carnet, alléger, trouver un skill, créer un skill.
- **Agents** : un relecteur au regard neuf, un chercheur qui ne rend que la conclusion.
- **Garde-fous et mémoire** : des hooks écrits en Node, sans dépendance, pour Windows, macOS et Linux.
- **Panneaux** : visite guidée, ligne de projet, équipage, carnet. Sans eux, tout le reste marche.

## Besoins

Node 20 ou plus dans le PATH. Git et Graphify servent s’ils sont là.

## Réglages

Dans les options du plugin : la quantité de cartes (`discret`, `normal`, `bavard`, `aucun`) et un interrupteur par garde-fou et par panneau.

## Installer

```
/plugin install dev --marketplace RocmaDL/studio-dev
```
