---
name: pc-leger
description: À utiliser quand plusieurs calculs lourds se suivent (build, essais, navigateur, rendu), quand un essai échoue sans raison claire, ou quand la mémoire vive ou le disque manque.
---

# Ménager l’ordinateur

Deux builds en même temps sur une machine modeste, et le système tue un programme au hasard. Le symptôme ressemble à un bug : délai dépassé, page fermée, « WebGL2 manquant ».

## Avant

```bash
node "${CLAUDE_SKILL_DIR}/scripts/garde.mjs" --maintenant   # mémoire et disque libres, plus gros programmes
node "${CLAUDE_SKILL_DIR}/scripts/garde.mjs"                # en arrière-plan : prévient sous 1,2 Go de mémoire ou 5 Go de disque
```

## Pendant

- **Lourd** (build, suite d’essais complète, navigateur piloté, rendu 3D ou vidéo) : passe par la file. Une commande à la fois, deux si la mémoire le permet, les autres attendent. Donne la même consigne à chaque agent.
  ```bash
  node "${CLAUDE_SKILL_DIR}/scripts/lourd.mjs" npm run build
  ```
- **Léger** (types, lint, un fichier d’essai, lecture) : directement. Trois secondes de travail dans la file peuvent attendre dix minutes.
- **Un seul serveur de développement** pour tous, sur un port convenu.
- **Plus de dix minutes** : `lourd.mjs --eveil <commande>` empêche la veille sous Linux et Mac. Sous Windows, dis-lui de régler la veille.
- **Carte graphique ou longue série** : `dev-atelier:colab`.

`lourd.mjs` et `garde.mjs` lisent la mémoire par `machine.mjs`. Code 75 : disque presque plein, ou attente trop longue. La commande n’a pas été lancée.

## Un essai échoue

Rejoue-le seul, au calme, avant de toucher au code.

| Seul, il… | Alors |
|---|---|
| passe | la charge est en cause : relance la suite par `lourd.mjs`, puis allonge le délai de l’essai s’il le faut, jamais celui du vrai programme |
| échoue | vrai défaut, ou essai dépassé par un changement voulu : lis la règle avant de choisir lequel corriger |

## Libérer de la place

Regarde d’abord, et ne supprime que ce que tu as créé. Le reste se propose, avec sa taille et ce qu’on y perd : caches de paquets, images Docker inutilisées, anciens `node_modules`. Ne ferme pas un programme de la personne sans son accord, même s’il prend 2 Go.
