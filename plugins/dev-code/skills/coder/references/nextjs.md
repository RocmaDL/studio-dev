# Next.js

Lis la version dans `package.json` : les règles de cache ont changé d’une version majeure à l’autre. En cas de doute, ouvre la documentation de cette version.

## Frontière serveur et navigateur
- Tout est serveur par défaut. `'use client'` va le plus bas possible : il entraîne tout ce que le fichier importe.
- Un composant serveur entre dans un composant client par `children`, pas par `import`.
- Ce qui passe en props au client est visible dans la page : choisis les champs, n’envoie pas la ligne entière.
- `import 'server-only'` protège un module qui lit un secret. `NEXT_PUBLIC_` met la valeur dans le navigateur.
- Pas de variable modifiable au niveau du module côté serveur : elle est partagée entre tous les visiteurs.

## Actions et routes
- Une fonction `'use server'` est une adresse publique. Vérifie la session, le droit sur **cet** objet et les données, à l’intérieur, à chaque fois.
- Le fichier intermédiaire s’appelle `proxy.ts` à partir de Next.js 16 (`middleware.ts` avant). Il redirige ; il ne remplace pas la vérification au plus près des données.
- Après une écriture, `revalidatePath` ou `revalidateTag`.
- `redirect()` lève une exception : pas dans un `try` qui l’avalerait.

## Vitesse
- Lance les lectures indépendantes ensemble (`Promise.all`), ou laisse des composants frères charger chacun la leur sous `Suspense`.
- `cache()` de React évite de relire deux fois la même chose dans une requête ; `after()` fait partir le travail secondaire après la réponse.
- `next/image` avec `sizes`, et `priority` ou son équivalent pour la seule image principale ; `next/font` pour les polices.

## Contrôles
`next build` vérifie ce que `next dev` laisse passer. Lis la liste des routes : une page devenue dynamique sans raison se voit là. Turbopack est l’outil par défaut des versions récentes ; `--webpack` si un greffon l’exige.
