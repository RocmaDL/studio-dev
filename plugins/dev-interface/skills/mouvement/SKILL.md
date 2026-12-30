---
name: mouvement
description: À utiliser pour animer une interface, en CSS ou avec Motion pour React.
---

# Mouvement

Une animation répond à une question : d’où ça vient, où c’est parti, est-ce que ça a marché ? Sinon, retire-la. Une ou deux par page suffisent à marquer ; un geste répété cent fois par jour n’en a presque pas.

## Repères

| Geste | Durée |
|---|---|
| retour au clic, survol | 100 à 150 ms |
| menu, bulle | 150 à 200 ms |
| fenêtre, panneau | 200 à 300 ms |
| page, grande surface | 300 à 500 ms |

- Entrée : ralentit à la fin, `cubic-bezier(.2, 0, 0, 1)`. Sortie : plus courte que l’entrée. Constante pour une progression seulement.
- Ressort pour ce que le doigt déplace ; il doit pouvoir être interrompu.
- Une fenêtre part de l’élément qui l’ouvre (`transform-origin`), d’une échelle proche de 1, jamais de 0.
- Série : 50 à 100 ms d’écart, et pas plus de cinq ou six éléments.
- Durées et courbes dans les jetons, pas dans chaque composant.

## Fluide

Anime `transform` et `opacity`. Pas `width`, `height`, `top` ni `margin` : la page se recalcule à chaque image. Pour une hauteur : `grid-template-rows: 0fr` vers `1fr`. Essaie avec le processeur ralenti quatre fois.

CSS suffit souvent : `@starting-style` pour une apparition, `@view-transition { navigation: auto; }` entre deux pages, avec `view-transition-name` sur l’élément commun, `animation-timeline: view()` au défilement. Vérifie la prise en charge et prévois l’état sans animation.

## Pour tout le monde

`prefers-reduced-motion: reduce` : retire déplacements, zooms et parallaxe ; un fondu de moins de 200 ms peut rester. Rien ne clignote plus de trois fois par seconde. Ce qui bouge plus de cinq secondes a un bouton pause. Aucune information ne dépend du mouvement seul.

## À éviter

Apparition par le bas de chaque section au défilement, cartes qui penchent, défilement détourné, compteur qui monte sans raison, contenu invisible tant que le script n’a pas tourné.

Avec React et la bibliothèque Motion : [motion-react.md](references/motion-react.md).
