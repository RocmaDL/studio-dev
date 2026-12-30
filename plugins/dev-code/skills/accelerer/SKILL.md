---
name: accelerer
description: À utiliser quand une page, une API ou un build est lent, ou que la mémoire grimpe.
---

# Accélérer

**Mesure, change une chose, mesure encore.** Sans chiffre avant et après, il n’y a pas de gain. Mesure la version de production, trois fois, sur un téléphone simulé.

## Repères web

Bon au 75e centile des visites : LCP 2,5 s, INP 200 ms, CLS 0,1. Lighthouse aide à trouver ; les vraies visites tranchent.

| Symptôme | Cherche |
|---|---|
| Affichage tardif (LCP) | réponse du serveur, image principale trop lourde ou chargée en différé, police bloquante, contenu dessiné seulement après le JavaScript |
| Clic qui traîne (INP) | long calcul, liste énorme redessinée, script de tiers |
| Page qui saute (CLS) | image sans `width` ni `height`, bandeau inséré au-dessus, police de remplacement |

Images : AVIF ou WebP, taille adaptée (`sizes`), `loading="lazy"` sauf pour la principale, qui prend `fetchpriority="high"`.

## Dans l’ordre du gain

1. **Attentes en file** : lance ensemble ce qui est indépendant ; ne demande rien avant d’avoir vérifié que c’est utile.
2. **Poids** : ouvre l’analyse du paquet, charge à la demande l’éditeur, le graphique ou la carte, remplace une grosse bibliothèque utilisée pour une fonction, importe le fichier précis au lieu d’un index géant.
3. **Serveur** : une requête par ligne, index manquant, réponse trop grosse, cache.
4. **Redessins React** : outil Profiler d’abord. Descends l’état là où il sert, passe des éléments en `children`, sors les objets constants du composant, abonne-toi à la valeur utile et non au magasin entier. `useDeferredValue` pour un filtre lourd.
5. **Longue liste** : `content-visibility: auto` avec `contain-intrinsic-size`, ou virtualisation à partir de quelques centaines de lignes.
6. **Calcul** : `Set` ou `Map` au lieu d’une recherche dans une boucle ; travail lourd dans un Worker.

## Mémoire qui grimpe

Écouteur, minuteur ou abonnement jamais retiré ; cache sans limite ; fermeture qui garde un gros objet. Compare deux clichés du tas avant et après dix fois le même geste. Node : `node --inspect` sur ton poste seulement (ouvert au réseau, il laisse exécuter n’importe quel code), ou `--heapsnapshot-near-heap-limit=2`.

## Build lent

Chronomètre chaque étape. Types vérifiés à part, cache de la CI, dépendances en double, fichiers inutiles surveillés.

Rends un tableau avant et après, avec les conditions de mesure. Un gain invisible pour la personne ne mérite pas un code plus compliqué : dis-le et retire-le.
