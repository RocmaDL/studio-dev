---
name: video-presentation
description: À utiliser pour réaliser une vidéo de présentation, une démo animée, un teaser, une publicité ou un tutoriel filmé à partir d’une application, d’un site, d’un jeu ou de dessins.
---

# Vidéo de présentation

Tu livres un MP4 fini, avec voix et musique. Chaque image se calcule à partir du temps, est photographiée, puis assemblée par ffmpeg : le film se corrige comme du code et ressort identique.

Il faut ffmpeg, Node, et Chrome ou Edge. `${CLAUDE_SKILL_DIR}/exemple/LISEZMOI.md` présente un film complet de vingt secondes : relis, dans ce même dossier, `film.js` et `tournage.mjs` avant d’écrire.

## Ce qui fait un bon film

- **Très peu de texte à l’écran.** La voix raconte, l’image montre. Restent le nom, et les mots vraiment dans l’interface.
- **Le temps de voir** : un chiffre clé reste immobile deux secondes ; une idée nouvelle toutes les trois secondes au plus ; des transitions de 0,8 à 1,4 seconde.
- **Du mouvement qui veut dire quelque chose** : une carte quitte le téléphone, grossit, réagit au mot prononcé. Un diaporama de captures ne suffit pas.
- **Rien d’inventé** : ni chiffre, ni avis, ni fonction absente. Vérifie chaque phrase dans l’application.
- Une transition propre au sujet, pas un fondu passe-partout.

## Quel moteur ?

| Le film | Moteur |
|---|---|
| Vrais écrans d’une application | page web photographiée par Chrome, environ 1,4 Go de mémoire |
| Dessins courts en série : règles d’un jeu, tutoriels | `kit/dessiner.mjs` : images SVG sans navigateur, bien plus rapide. Modèle : `exemple/dessin.mjs` ; même option `--planche 12` pour le regarder |

## Étapes

Travaille dans `docs/video/<film>/` du projet, jamais dans un dossier temporaire où le film se perdrait. Hors de git tant que rien n’est fini.

```bash
KIT="${CLAUDE_SKILL_DIR}/kit"
npm install playwright-core        # ou sharp, pour un film dessiné
```

1. **Regarde l’application** et lance-la. Note six à huit choses à montrer, dans l’ordre d’un usage réel.
2. **Écris les répliques**, puis lance la voix en arrière-plan : `dev-atelier:voix-off`. C’est l’étape longue ; prévois des durées de repli dans le film.
3. **Tourne les écrans** avec `kit/captures.mjs` : captures très fines, position des cartes et des boutons notée dans `ecrans/plan.json`. Mode d’emploi en tête du fichier. Avec des données de démonstration, jamais celles d’un vrai client.
4. **Écris le film**, `film.html` et `film.js`, avec les briques de `kit/scene.js` :

   | Brique | Rôle |
   |---|---|
   | `monter(scènes, durées, { bpm })` | cale chaque scène sur la voix, arrondie à la mesure |
   | `motsDe(mots, montage)` | instant où un mot est prononcé |
   | `telephone()` | `.montrer()`, `.toucher()`, `.bouger()`, défilement |
   | `sortir()`, `decoupe()` | une carte quitte le téléphone et grossit |
   | `mur()`, `vignette()` | plusieurs téléphones, mosaïque d’écrans |
   | `compteur()`, `surgir()`, `autocollant()` | nombres qui défilent, dessins qui entrent |
   | `ruban()`, `rideauFlammes()`, `brasier()` | transitions et décors |
   | `tl.repere(t, type)` | bruitage à cet instant |

   Tout dépend de `t` : pas d’animation CSS, pas de `Math.random()`, pas de `Date`.
5. **Regarde**, à chaque étape, avant tout rendu complet :
   ```bash
   node "$KIT/rendu.mjs" film.html --planche 1,4,8,12     # quatre instants sur une image : planches/film.png
   node "$KIT/rendu.mjs" film.html --extrait 10,14        # quatre secondes en vidéo
   node "$KIT/serveur.mjs" . 5300                         # aperçu jouable dans le navigateur
   ```
   Cherche l’écran vide en début de scène, les débordements, les chevauchements. Montre la planche à la personne.
6. **Monte** : repères, bande son et images, puis assemblage, pour `film.html` comme pour un film dessiné `film.mjs`. Le second mot est le style musical, `vif` ou `pose`.
   ```bash
   node "$KIT/monter.mjs" film vif                        # sortie/film.mp4
   ```
   `OUVRIERS=2` va plus vite avec deux navigateurs : regarde la mémoire avant (`dev-atelier:pc-leger`).
7. **Vérifie le MP4 fini** : durée, niveau sonore, planche tirée du fichier (`ffmpeg -i sortie/film.mp4 -vf "fps=1/3,scale=480:-1,tile=4x3" -frames:v 1 controle.png`), voix nette malgré la musique.
8. **Range** le film et ses sources dans le projet. Un MP4 lourd n’a pas sa place dans git.

## Pièges

- La police de l’iPhone n’existe ni sous Linux ni sous Windows : l’écran sort dans une autre police. Dis-le.
- Prises en mouvement réduit : les dessins qui n’apparaissent qu’en s’animant manquent. Passe `calme: false` à `vue()`.
- Deux tracés SVG d’orientation contraire dans un même `path` se percent : sépare-les.
- Dates fausses dans une démo : décale l’horloge du serveur avec `exemple/horloge.mjs`.
- Les captures et les tronçons pèsent vite des centaines de mégaoctets : regarde le disque.
