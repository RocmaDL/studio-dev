# Motion pour React

Paquet `motion`, import depuis `motion/react` (l’ancien nom est `framer-motion` ; un projet garde le sien). Dans Next.js, `'use client'` en tête du fichier. Pour un site léger, `LazyMotion` avec `m`.

## Règles
- `<MotionConfig reducedMotion="user">` autour de l’application ; `useReducedMotion()` pour un cas à part.
- **Sortie** : `AnimatePresence` reste monté, l’enfant direct a une `key` stable et un `exit`. `mode="wait"` pour un échange, `popLayout` pour une liste. La condition va à l’intérieur, pas autour.
- **Rendu serveur** : `initial={{ opacity: 0 }}` envoie une page invisible jusqu’au script. Pour le contenu principal, `initial={false}` ou une animation CSS.
- `window` et `navigator` se lisent dans un effet, jamais en haut du module : le serveur ne les a pas.
- **Au défilement** : `whileInView` avec `viewport={{ once: true }}`.
- **Changement de place** : `layout`, sur peu d’éléments ; `layout="position"` pour un texte qui ne doit pas s’étirer ; `layoutId` unique à l’écran pour passer d’une vignette à sa fiche.
- **Valeur qui bouge à chaque image** : `useMotionValue`, `useTransform`, `useSpring`, jamais `useState`.
- **Suite de gestes** : `useAnimate`, avec `scope` posé sur un élément monté ; arrête-la au démontage.

## Glisser pour ranger
`Reorder.Group` et `Reorder.Item`, avec la donnée elle-même en `value`. Ajoute des boutons « monter » et « descendre » : le glisser seul exclut le clavier.

## Glisser pour fermer
Combine distance et vitesse, par exemple `offset.y > 120 || velocity.y > 500`. `dragConstraints`, `dragElastic`, `touch-action` adapté. Toujours un bouton qui fait la même chose, et un essai sur un vrai téléphone.

## Boucle et tracé
Une boucle s’arrête quand l’onglet est caché ou l’élément hors de vue. Un tracé SVG qui se transforme garde le même nombre de commandes ; sinon une bibliothèque d’interpolation. `pathLength` pour dessiner un trait. Un texte animé lettre par lettre garde son texte entier pour les lecteurs d’écran (`aria-label` sur un élément à rôle, lettres en `aria-hidden`).

## Fenêtre
L’animation ne dispense pas du reste : focus gardé dedans puis rendu, Échap, fond inactif. Pars d’un `<dialog>` ou d’un composant accessible, et anime-le.
