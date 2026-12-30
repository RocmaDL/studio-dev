# TypeScript et JavaScript

## Types
- `strict` activé, et `noUncheckedIndexedAccess` sur un projet neuf. `unknown` à l’entrée, resserré ensuite ; un `any` s’explique.
- `as` et `!` font taire l’erreur sans la corriger. Préfère une garde, ou `satisfies`.
- États exclusifs : une union discriminée (`{ etat: 'charge' } | { etat: 'pret', donnees }`) plutôt que quatre booléens. Termine le `switch` par un cas `never`.
- `JSON.parse` et `response.json()` rendent n’importe quoi : passe par un schéma.

## Asynchrone
- `tableau.forEach(async …)` n’attend rien. `for…of` si l’ordre compte, `Promise.all` sinon, avec une limite si la liste vient de la personne.
- Une promesse lancée sans `await` perd son erreur. Active `no-floating-promises`.
- `Promise.all` s’arrête au premier échec mais les autres continuent ; `allSettled` si chacune compte.
- `fetch` ne lève rien sur un 404 ou un 500 : teste `ok`. Ajoute `signal: AbortSignal.timeout(10_000)`.

## Pièges
- `||` remplace aussi `0` et `''` : prends `??`.
- `sort()` trie comme du texte et modifie le tableau : `toSorted((a, b) => a - b)`.
- Mois de `Date` à partir de zéro ; ajouter un mois au 31 déborde sur le suivant.
- `throw` toujours une `Error`, avec `cause` pour garder l’origine.
- Fusionner un objet venu de dehors permet d’écrire `__proto__` : schéma d’abord.
- Pas de lecture synchrone (`readFileSync`) pendant une requête.

## Contrôles
`npx --no-install tsc --noEmit`, avec le `tsconfig` qui couvre les fichiers changés ; `npx eslint .` ; les essais. Prends d’abord les scripts du projet.
