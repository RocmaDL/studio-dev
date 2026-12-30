---
name: finitions
description: À utiliser quand une interface marche mais paraît plate, brute ou mal alignée.
---

# Finitions

Passe après passe, la page ouverte à côté. Ne change pas la direction, fais-la aboutir.

## Lettres
- Interligne 1,1 à 1,3 pour les titres, 1,5 à 1,8 pour le texte. Lignes de 45 à 80 caractères.
- Grands titres légèrement resserrés (`-0.02em`), petites capitales légèrement espacées.
- `text-wrap: balance` sur un titre, `pretty` sur un paragraphe court.
- Chiffres qui changent ou s’alignent : `font-variant-numeric: tabular-nums`.
- Français : espace insécable avant « : ; ? ! », apostrophe courbe, accents sur les capitales.
- `font-display: swap`, avec une police de secours aux mêmes proportions.

## Espace
- Ce qui va ensemble est proche, ce qui diffère est loin. Un seul `gap` partout écrase la lecture.
- Aligne à l’œil : une icône ronde ou un triangle de lecture demande souvent un pixel de décalage.
- Coins emboîtés : rayon extérieur = rayon intérieur + marge entre les deux.
- Bouton avec icône : un peu moins de marge du côté de l’icône.

## Profondeur
- Une bordure ou une ombre, rarement les deux. Ombre en deux couches douces, teintée par le fond.
- Image sur fond proche : contour intérieur neutre, `outline: 1px solid rgb(0 0 0 / .1); outline-offset: -1px` (blanc à 10 % en sombre).
- Voile de couleur sur une photo avant d’y poser du texte.

## États
- Tout ce qui se clique a : repos, survol, focus visible, pressé, désactivé, en cours. Survol sous `@media (hover: hover)`.
- Pressé : `scale(.97)` environ, bref.
- Zone de touche de 44 px, même si l’icône en fait 16 ; un pseudo-élément l’agrandit. Deux zones ne se chevauchent pas.
- Bouton en cours : même largeur, texte ou témoin, second clic ignoré.
- Attente : rien sous 300 ms environ, puis un squelette à la forme du contenu.
- Action réversible : fais-la et propose « Annuler » au lieu d’une question.

## Détails oubliés
`::selection`, barre de défilement d’un panneau, couleur du curseur de saisie, icône d’onglet, page 404, bon clavier sur téléphone (`inputmode`, `autocomplete`), texte trop long coupé avec son entier accessible, impression si la page s’imprime.

`transition` nomme ses propriétés, jamais `all`. `will-change` seulement après une saccade constatée.
