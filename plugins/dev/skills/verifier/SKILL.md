---
name: verifier
description: À utiliser avant de dire qu’un travail est fini, de fusionner ou de livrer, et quand la personne demande « ça marche vraiment ? » ou une relecture.
---

# Prouver que c’est fini

## La preuve va avec ce que tu affirmes

| Tu veux dire | Il faut |
|---|---|
| Les essais passent | la suite entière lancée après le dernier changement, avec son total |
| Ça compile | le build terminé sans erreur ; le lint ne suffit pas |
| Le bug est corrigé | le geste qui le provoquait, refait, plus un essai qui échoue sans la correction |
| La page est bonne | la page ouverte, petite et grande largeur, console lue |
| Un agent a fini | son diff lu et ses essais relancés par toi |
| C’est ce qu’elle voulait | chaque point de « Réussi si », un par un |

« Ça devrait marcher » veut dire que ce n’est pas vérifié. Lance le contrôle, ou écris ce qui n’a pas pu l’être et comment elle peut le voir.

## Essayer comme quelqu’un de pressé

Champ vide, double clic, retour en arrière, réseau coupé, texte interminable, accents et emoji, compte sans droits, deuxième visite. Pour une API : l’appel sans être connecté, et avec l’identifiant d’un autre.

## Relecture par un agent neuf

Pour une connexion, un paiement, des données personnelles, une migration, ou plus de dix fichiers : lance `dev:relecteur` avec le but, le diff et les points de réussite. Ne lui donne pas ta conclusion, il la confirmerait.

Trie ses remarques en les vérifiant dans le code :
- **fondée et grave** : corrige, avec un essai ;
- **fondée et mineure** : corrige si c’est rapide, sinon une ligne dans la réponse ;
- **infondée** : écarte, avec la raison.

Un deuxième tour seulement si tu as corrigé quelque chose de grave. Pas de troisième : un relecteur trouve toujours quelque chose.

## Rendre

Trois à six lignes : ce qui a changé pour elle, la preuve (« 42 essais passent, page vue sur mobile »), où regarder, ce qui n’est pas vérifié, et la suite proposée.
