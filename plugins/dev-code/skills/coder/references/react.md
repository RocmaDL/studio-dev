# React

## Un effet sert à parler au dehors
Réseau, abonnement, minuteur, DOM. Pour le reste :

| Tu veux | Fais |
|---|---|
| calculer depuis les props ou l’état | un calcul pendant le rendu, jamais un effet qui recopie |
| repartir à zéro quand l’élément change | `key={id}` sur le composant |
| réagir à un clic | la fonction du clic |
| charger des données | le cadre du projet, ou TanStack Query |

Un effet qui charge à la main annule la requête précédente (`AbortController`) : sinon une réponse lente écrase la bonne. Chaque minuteur, écouteur ou abonnement se défait dans la fonction rendue.

## Rendu
- `{liste.length && <X />}` affiche `0`. Écris `liste.length > 0 &&`.
- L’index comme `key` mélange les cases cochées et les champs dès que la liste bouge. Prends un identifiant.
- Un composant défini dans un autre est recréé à chaque rendu et perd son état.
- Dans un minuteur ou un écouteur, `setN(n => n + 1)` : `n` seul reste figé.
- Ne modifie ni l’état, ni les props, ni `ref.current` pendant le rendu.
- `Date.now()`, `Math.random()`, `localStorage` pendant le rendu font diverger serveur et navigateur.

## État
Local d’abord, puis remonté au parent commun, puis contexte pour ce qui change peu (thème, session), puis un magasin. Ce qui se partage par lien (filtre, onglet, page) va dans l’URL. Les données du serveur ne se recopient pas dans un magasin.

## Relire
Hooks sous condition, dépendances tues par un commentaire eslint, `dangerouslySetInnerHTML` sans nettoyage juste avant, URL de la personne dans `href` (`javascript:`), jeton dans `localStorage`, `div` cliquable, paramètre d’URL non encodé, erreur et attente non affichées.

`useMemo`, `useCallback` et `memo` : après mesure seulement, et inutiles si le projet a React Compiler.

## Essais
- `userEvent.setup()`, requêtes par rôle ou étiquette, `findBy…` pour ce qui arrive plus tard. Pas de `container.querySelector`, pas de copie d’écran du composant entier.
- MSW avec `onUnhandledRequest: 'error'`. Un `QueryClient` neuf par essai, `retry: false`, créé hors de la fonction `wrapper`.
- Vérifie les quatre états : attente, vide, erreur, plein.

## Build
`Invalid hook call` : souvent deux copies de React. `npm ls react`, puis `npm dedupe`. `react` et `react-dom` montent ensemble.
