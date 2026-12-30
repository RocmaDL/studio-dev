---
name: styler
description: À utiliser pour du CSS, du Tailwind, du shadcn/ui, un thème sombre ou une mise en page souple.
---

# Styler

Lis d’abord la version : `tailwindcss` dans `package.json`, et `components.json` pour shadcn/ui.

## Tailwind

- **Version 4** : `@import "tailwindcss";` et les jetons dans le CSS, `@theme { --color-encre: oklch(…); }`. Greffon `@tailwindcss/vite` ou `@tailwindcss/postcss`. **Version 3** : `tailwind.config.js` et les trois `@tailwind`. Les deux ne se mélangent pas ; `npx @tailwindcss/upgrade` fait le passage.
- Une classe fabriquée (`bg-${couleur}-500`) n’existe pas dans le résultat : écris les noms entiers dans une table.
- `cn()` (clsx et tailwind-merge) pour réunir des classes, `cva` pour les variantes d’un composant.
- Une valeur entre crochets répétée trois fois devient un jeton.
- Nomme par rôle (`fond`, `texte-doux`, `accent`) et non par teinte.

## shadcn/ui

- `npx shadcn@latest init`, puis `add bouton-voulu`. Le code est à toi : change-le.
- **Ne le livre pas tel quel.** Couleurs, rayon, ombres, police et densité suivent la direction choisie ; sinon tous les sites se ressemblent.
- Couleurs par paires (`--primary` et `--primary-foreground`). Selon l’âge du projet elles sont en HSL sans `hsl()` ou en `oklch()` : garde le format présent.
- Les composants viennent avec clavier et focus. Garde leur structure : un `DialogTitle` par fenêtre, `asChild` pour un lien qui a l’air d’un bouton.
- Formulaire : étiquette, aide et erreur reliées au champ ; le même schéma vérifie sur le serveur.

## Mise en page

- `grid` pour deux dimensions, `flex` pour une. `gap` plutôt que des marges.
- `minmax(0, 1fr)` et `min-width: 0` contre un contenu qui pousse la grille.
- `repeat(auto-fit, minmax(min(100%, 18rem), 1fr))` évite bien des points de rupture. Requête de conteneur pour un composant réutilisé.
- `clamp()` avec une part en `rem`, pour que le zoom marche encore.
- `100dvh` plutôt que `100vh` sur téléphone, `env(safe-area-inset-bottom)` pour une barre du bas.
- Propriétés logiques (`margin-inline`) si une langue de droite à gauche est possible.
- Tableau sur téléphone : défile dans son cadre, ou devient une liste. La page, elle, ne défile jamais de côté : trouve l’élément qui dépasse ; `overflow-x: hidden` sur un parent casse `position: sticky`, `clip` non.

## Clair et sombre

Seulement si c’est utile au projet. Sombre n’est pas l’inverse de clair : fond gris très foncé, surfaces plus claires quand elles montent, couleurs moins vives, contrastes revérifiés. `color-scheme` posé, choix gardé, et appliqué avant l’affichage pour éviter l’éclair blanc.

## Visuels dessinés par le code

Affiche ou carte de partage : dimensions fixes, police embarquée et attendue (`document.fonts.ready`), rendu au double de la taille, marges de sécurité, texte contrôlé à taille réelle.
