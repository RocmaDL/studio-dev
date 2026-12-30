---
name: systeme-visuel
description: À utiliser pour un DESIGN.md, des jetons de style, ou quand chaque écran a son style.
---

# Un système visuel court

Il sert à ce que le dixième écran ressemble au premier. Il décrit ce qui **existe**, pas un idéal.

## Relever

Lis le code et la page rendue. Compte les couleurs, tailles, rayons, ombres, espacements et durées réellement utilisés, et les composants en double. Regroupe les presque pareils. Un défaut trouvé (contraste trop faible, focus absent) se note comme défaut à corriger, jamais comme règle.

## Jetons

Deux niveaux : la valeur (`--vert-700`), puis le rôle (`--fond`, `--texte`, `--texte-doux`, `--accent`, `--bord`, `--danger`). Les composants n’utilisent que les rôles. Un seul fichier.

- Texte : cinq à sept tailles, avec un vrai saut entre titre et texte.
- Espace : une échelle courte. Une exception visuelle est permise si elle est voulue.
- Neutres teintés légèrement vers la dominante. Chaque paire texte et fond a son contraste vérifié.
- Rayons, ombres, durées : deux ou trois de chaque.

## `DESIGN.md`

À la racine, 150 lignes au plus :

1. **Idée** : la phrase de direction, et ce que le projet refuse.
2. **Couleurs, lettres, espace, mouvement** : jeton, valeur, usage.
3. **Composants** : lesquels existent, où, quand les prendre, quand non.
4. **Images et icônes** : sources, style, licence.
5. **Voix** : trois mots, deux exemples de phrase, les mots interdits.
6. **Exceptions voulues**, avec leur raison.
7. **À corriger** : défauts connus.

Ajoute une ligne qui y renvoie dans `CLAUDE.md`.

## Mettre de l’ordre

Un composant ou un jeton à la fois. Capture avant, remplacement, capture après : l’écran ne bouge pas, sauf si c’est voulu. Crée un composant quand il sert trois fois, avec peu d’options. Une page de démonstration montre chaque composant dans tous ses états, en clair et en sombre s’il y a lieu.
