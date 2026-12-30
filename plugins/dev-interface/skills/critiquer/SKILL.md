---
name: critiquer
description: À utiliser avant de livrer une interface ou un texte, contre l’air « site d’IA » et les boutons cassés.
---

# Critiquer avant de livrer

Regarde la page ouverte, pas seulement le code. `DESIGN.md` a le dernier mot sur cette liste. Pour une page importante, lance `dev-interface:oeil-neuf` avec l’adresse ou les captures et le but.

## À corriger avant de livrer

- Dégradé violet et bleu, halo coloré, verre dépoli sans raison
- Police laissée par défaut (Inter, Geist) sans l’avoir choisie
- Grand titre centré, deux boutons, trois cartes identiques
- shadcn/ui sorti de sa boîte
- Faux avis, faux chiffres, faux logos, faux texte
- Texte illisible, débordement sur téléphone, focus invisible, bouton sans effet

## À justifier ou changer

Petite étiquette en capitales au-dessus de chaque titre ; pastille « Nouveau » ; icône dans un carré coloré sur chaque carte ; emoji en guise d’icône ; bordure colorée à gauche ; même rayon et même ombre partout ; étapes 1, 2, 3 sans vraie suite ; rangée de statistiques ; fond crème et terre cuite par réflexe ; faux terminal à trois points ; flèche au bout de chaque lien ; apparition au défilement partout ; tout centré.

Un cliché peut se garder s’il sert le sujet. Dis alors pourquoi.

**Valeurs en dur** : cherche dans le code les couleurs, ombres et rayons absents des jetons du projet.

**Silhouette** : réduis la page à 200 px de large, en noir et blanc. Si elle pourrait vendre n’importe quoi, revois la structure, pas la couleur. Changer **un** défaut franc compte plus que dix retouches.

## Les mots

À reprendre : « libérez votre potentiel », « solution innovante », « dans un monde où », « ce n’est pas X, c’est Y » en série, triplets automatiques, phrases toutes de même longueur, tirets longs partout, enthousiasme sans fait. Remplace par ce que la personne obtient, avec un détail vrai. Lis à voix haute.

## Chaque bouton fait-il ce qu’il dit ?

Pour un écran avec un état partagé, dresse d’abord la carte : pour chaque action, ce qu’elle écrit et ce qu’elle remet à zéro. Suis ensuite chaque bouton jusqu’au bout, et cherche :

1. un second appel qui annule le premier ;
2. deux réponses qui arrivent dans le désordre ;
3. une fonction qui garde une ancienne valeur ;
4. un état d’attente, de réussite ou d’échec jamais posé ;
5. une condition toujours fausse, donc un clic sans effet ;
6. un effet qui défait ce que le clic vient de faire.

Clique-les ensuite pour de vrai, deux fois vite, puis avec le réseau coupé.

## Rendre

Chaque point : où, ce qu’on voit, pourquoi ça gêne, correction précise. D’abord ce qui empêche d’agir, puis ce qui abîme, puis le goût. Dis aussi ce qui est réussi et qu’il faut garder. Rien à dire : dis-le.

Si la personne a demandé un avis, ne change rien. Si elle a demandé une page finie, corrige les points sûrs, puis regarde encore une fois. Trois tours au plus.
