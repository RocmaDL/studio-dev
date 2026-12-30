---
name: reparer-build
description: À utiliser quand le build, les types, l’installation ou la CI échoue, quel que soit le langage.
---

# Réparer un build

But : revenir au vert avec le plus petit changement. Pas de grand ménage en chemin.

1. **Repère l’outil** par ses fichiers, puis prends le script du projet : `package.json`, `pyproject.toml`, `pom.xml`, `build.gradle*`, `Cargo.toml`, `go.mod`. Le fichier de verrou dit le gestionnaire (`pnpm-lock.yaml`, `yarn.lock`, `bun.lock` ou `bun.lockb`, `package-lock.json`).
2. **Relance et lis la première erreur.** Commence par ce dont les autres dépendent : installation, configuration, imports, types, puis logique.
3. **Une erreur, une correction, un nouveau build.** N’empile pas.
4. **Finis** par le build entier et les essais.

Arrête et change d’approche si la même erreur résiste trois fois, si tu en crées plus que tu n’en retires, ou si la réparation demande de revoir la structure.

Interdits, car ils cachent : `any`, `@ts-ignore`, `eslint-disable`, `skipLibCheck` ajouté pour l’occasion, `--force`, `--legacy-peer-deps`, règle coupée, essai sauté.

| Message | Cause fréquente |
|---|---|
| Module introuvable | paquet absent, alias non déclaré dans le bundler, casse du nom de fichier (échoue sous Linux seulement) |
| `ERESOLVE`, dépendances incompatibles | une version trop récente ; `npm ls nom`, `npm explain nom` |
| Marche ici, pas en CI | verrou non commité, version de Node, variable absente, fichier généré ignoré par Git |
| `Invalid hook call` | deux copies de React |
| `Hydration failed` | date, hasard ou `window` pendant le rendu ; `<div>` dans un `<p>` |
| `window is not defined` | code du navigateur lancé côté serveur |
| `ERR_REQUIRE_ESM`, `Cannot use import statement` | mélange de formats de module ; `type` et `module` |
| Styles Tailwind absents | version 3 et version 4 mélangées, dossier non surveillé |
| Mémoire épuisée | cartes de source, ou trop de travail en parallèle, avant d’augmenter la limite |

Java, Spring ou Quarkus : pièges de Lombok, de MapStruct et de l’image native dans dev-code:coder, fichier `references/java.md`.

Vider un cache (`.next`, `node_modules/.vite`) aide à trancher ; si ça suffit, dis-le, la cause reste à comprendre. Réinstaller sans toucher au verrou : `npm ci`.

Longue série d’erreurs : confie-la à l’agent `dev-code:reparateur`.
