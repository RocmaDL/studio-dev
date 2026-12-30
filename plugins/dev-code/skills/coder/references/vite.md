# Vite

- `vite build` ne vérifie pas les types. Script de build : `tsc --noEmit && vite build`, ou `tsc -b` avec des références de projet.
- `VITE_` met la valeur en clair dans le navigateur. Ne mets jamais `envPrefix: ''`. `loadEnv(mode, cwd, '')` lit aussi les secrets : n’en recopie rien dans `define`.
- `vite preview` sert à regarder le résultat, pas à servir le site.
- Depuis un conteneur ou un téléphone : `server.host: true`. Dans un monodépôt : `server.fs.allow`.
- Un `import()` dont le chemin est calculé doit garder un dossier et une extension fixes ; sinon `import.meta.glob`.
- Ne découpe pas chaque dépendance en morceau. Laisse faire l’outil, puis regarde le résultat avant d’agir.
- Bibliothèque : `react`, `react-dom` et `react/jsx-runtime` restent à l’extérieur du paquet, et les fichiers `.d.ts` se génèrent à part.
- Les options du moteur changent avec les versions majeures (`rollupOptions` puis `rolldownOptions`) : lis la version installée.
- Démarrage lent : `vite --profile`, et regarde d’abord les fichiers `index.ts` qui réexportent tout.
- Erreur étrange après une mise à jour : `vite --force` refait les dépendances préparées.
