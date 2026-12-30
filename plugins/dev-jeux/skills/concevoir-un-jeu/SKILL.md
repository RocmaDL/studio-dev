---
name: concevoir-un-jeu
description: À utiliser quand la personne a une idée de jeu, veut un prototype, hésite sur les règles ou le moteur, ou quand un projet de jeu grossit sans être amusant.
---

# Concevoir un jeu

Un jeu se juge manette en main. Tu livres vite quelque chose de jouable et laid, puis `docs/jeu.md`, une page qui tient le cap.

## La page du jeu

Écris-la toi-même à partir de ce que la personne a dit, en notant tes suppositions. Ne lui fais pas remplir un questionnaire.

| Ligne | Exemple |
|---|---|
| **La phrase** : on est qui, on fait quoi, qu’est-ce qui gêne | « Tu es un facteur, tu livres en roller, les chiens courent plus vite que toi » |
| **La boucle** : ce qu’on refait toutes les 30 secondes | repérer, foncer, livrer, souffler |
| **Le plaisir visé**, un seul en premier | la vitesse maîtrisée |
| **Une partie** : durée, fin, raison de recommencer | 3 minutes, un score, un raccourci découvert |
| **Où on joue** | navigateur, téléphone, ordinateur |
| **Ce qu’on ne fera pas** | multijoueur, histoire, niveaux créés par les joueurs |

## Choisir le moteur

Montre ton choix et sa raison en une phrase, puis avance.

| Le jeu | Moteur | Pourquoi |
|---|---|---|
| Se partage par un lien, 2D, petite équipe d’un | web : `dev-jeux:jeu-web` | rien à installer pour le joueur, mise en ligne en minutes |
| Vendu sur ordinateur, 3D, beaucoup de contenu | Godot : `dev-jeux:godot` | éditeur, physique et export compris, gratuit, sans redevance |
| Cartes, mots, puzzle sans animation lourde | une page web ordinaire | un moteur de jeu n’apporterait que du poids |

Le multijoueur en temps réel double au moins le travail : propose d’abord un jeu à plusieurs sur le même écran, ou au tour par tour.

## Le prototype

1. **Des rectangles et des cercles.** Aucun dessin, aucun menu, aucune sauvegarde.
2. **La boucle entière**, du début à la fin d’une partie, même minuscule.
3. **Les réglages au même endroit** : vitesse, gravité, délais dans un seul fichier, faciles à changer.
4. **La personne joue.** Donne-lui la commande ou le lien, et une chose à observer. Toi, tu ne peux pas dire si c’est amusant.

Puis une décision, écrite dans la page : **garder**, **changer la règle qui ennuie** ou **abandonner**. Un prototype abandonné en un jour est une bonne journée. Trois changements sans que l’envie de rejouer vienne : change d’idée.

## Ensuite

- **Une tranche finie** : une minute de jeu avec la vraie image, le vrai son, le vrai ressenti. Elle dit combien coûte le reste.
- **Le contenu après la règle.** Vingt niveaux d’un jeu ennuyeux restent ennuyeux.
- **Couper** : si la date approche, enlève du contenu, jamais le soin de la première minute.
- Ressenti et difficulté : `dev-jeux:regler-un-jeu`. Sortie : `dev-jeux:publier-un-jeu`, dont la page de magasin s’ouvre bien avant la fin.

## Images et sons

Kenney et Quaternius offrent des ressources CC0, utilisables partout, même vendues. Relis la licence de chaque paquet, et tiens `CREDITS.md` dès le premier fichier. Une image tirée d’un autre jeu, même « pour essayer », finit souvent dans la version publiée : n’en mets pas. Bruitages sans droits à payer : `dev-atelier:musique-bruitages`, si ce pack est installé.
