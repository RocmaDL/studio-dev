---
name: realiser
description: À utiliser pour exécuter un plan ou coder une fonctionnalité de bout en bout, tâche par tâche, jusqu’à un résultat vérifié.
---

# Réaliser un plan

Va au bout sans demander « je continue ? » entre deux tâches. Le plan et les essais tiennent le cap.

## Préparer

- Lis le plan en entier. Une incohérence se tranche maintenant, avec une ligne dans le plan : ce que tu as décidé, pourquoi.
- Mets le travail sur une branche si le projet est en ligne ou partagé.
- Lance les essais existants. S’ils échouent déjà, dis-le : tu dois pouvoir distinguer tes dégâts des anciens.
- Reprise après une coupure ou un résumé : les cases cochées et `git log` disent ce qui est fait. Ne refais rien de mémoire.

## Pour chaque tâche

1. **L’essai d’abord.** Écris-le, lance-le, vois-le échouer pour la bonne raison. Un essai jamais vu en échec ne prouve rien.
2. **Le minimum de code** qui le fait passer, dans le style des fichiers voisins.
3. **Relance** l’essai, puis la suite entière.
4. **Nettoie** : doublon, nom flou, reste de débogage.
5. **Coche** la tâche et fais un commit qui dit pourquoi.

L’affichage pur, une maquette ou un script jetable se vérifient à l’œil : ouvre la page, regarde-la en petit et en grand écran, lis la console.

## Quand ça coince

- Un essai échoue sans raison évidente : lis l’erreur en entier, reproduis, compare avec un cas qui marche, puis teste **une** hypothèse à la fois.
- Deux corrections ratées de suite : l’hypothèse est fausse. Retire-les et repars des faits.
- Le plan se trompe : corrige-le et continue. Arrête-toi seulement pour l’un des cinq accords, ou si chaque suite possible change le produit demandé.

## Plusieurs agents

Deux tâches sans fichier commun peuvent partir en parallèle. Donne à chaque agent le but, les fichiers, les noms partagés et la preuve attendue. Son compte rendu n’est pas une preuve : lis le diff et relance les essais. Pour une suite de petites tâches liées, fais-les toi-même, c’est plus rapide et moins cher.

## Finir

Passe par `dev:verifier`. Puis propose une seule suite : fusionner, ouvrir une demande de fusion, ou mettre en ligne. Note ce qui reste dans `.studio-dev/suivi.md`.
