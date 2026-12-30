---
name: jeu-web
description: À utiliser pour créer ou corriger un jeu qui se joue dans le navigateur, en 2D ou en 3D, choisir entre Phaser, PixiJS, Three.js ou canvas, ou le rendre fluide au téléphone.
---

# Jeu dans le navigateur

Un lien, et on joue : c’est la force du web. La première partie doit commencer en quelques secondes, au pouce comme au clavier.

## Choisir

| Le jeu | Outil |
|---|---|
| Plateforme, tir, arcade 2D | **Phaser** : physique, scènes, sons, manette compris |
| Très petit jeu 2D, une seule idée | **canvas** sans bibliothèque |
| 2D très chargée, règles faites maison | **PixiJS** : dessine vite, ne fait que dessiner |
| 3D | **Three.js** |
| Cartes, mots, puzzle | HTML et CSS, avec le framework déjà en place |

Lis la documentation de la version installée : Phaser 4 et 3 diffèrent, et ta mémoire connaît surtout la 3. Démarre avec Vite et TypeScript.

## La boucle

Les écrans vont à 60, 90 ou 120 images par seconde. Un jeu qui avance « d’un pas par image » va deux fois plus vite chez certains joueurs.

```ts
const PAS = 1 / 60
let reste = 0, avant = performance.now()
function image(maintenant: number) {
  reste += Math.min((maintenant - avant) / 1000, 0.25) // un onglet resté caché ne rattrape pas une minute d’un coup
  avant = maintenant
  while (reste >= PAS) { avancer(PAS); reste -= PAS }
  dessiner(reste / PAS)
  requestAnimationFrame(image)
}
requestAnimationFrame(image)
```

Phaser a sa propre boucle : un déplacement fait à la main se multiplie par `delta / 1000` (`delta` est en millisecondes), une vitesse donnée par `setVelocity` ne se multiplie pas. Sépare **les règles** (sans rien du navigateur, donc faciles à tester) et **le dessin**. Un hasard à graine rend une partie rejouable à l’identique : précieux pour corriger un défaut.

## Ne pas oublier

- **Le son attend un geste** : débloque-le au premier clic ou au premier toucher.
- **Téléphone** : zones de toucher d’au moins 44 points, `touch-action: none` sur la zone de jeu, encoches, rotation, pouce qui cache l’action.
- **Onglet caché** : pause automatique, et musique coupée.
- **Netteté** : taille du canvas multipliée par `devicePixelRatio`, plafonné à 2.
- **Rien à créer pendant l’action** : réutilise balles et particules, sinon le ramasse-miettes fait sauter des images.
- **Quitter une scène** retire écouteurs, minuteries, textures et géométries.
- **Clavier** : `event.code` et non `event.key`, pour que les touches gardent leur place sur un clavier AZERTY.
- **Meilleur score en ligne** : le navigateur peut mentir. Le serveur vérifie, ou le classement reste amical.
- Pause, volume, `prefers-reduced-motion` et couleurs distinctes sans dépendre du rouge et du vert.

## Contrôler

1. Essais automatiques sur les règles.
2. Un vrai navigateur : console sans erreur, touches envoyées, captures regardées au début, en jeu et à la fin, en format téléphone et ordinateur. Expose l’état (`window.__jeu`, en développement seulement) pour savoir où en est la partie.
3. Fluidité mesurée avec un processeur ralenti quatre fois dans les outils de Chrome, puis sur un vrai téléphone.
4. Poids du premier chargement : vise moins de 5 Mo, charge le reste pendant qu’on joue.
5. La personne joue. Toi, tu ne peux pas dire si c’est amusant : `dev-jeux:regler-un-jeu`.

Mise en ligne : `dev-jeux:publier-un-jeu`.
