---
name: projet
description: À utiliser pour lancer un projet neuf ou une grosse fonctionnalité, savoir où il en est, reprendre une étape (brief, PRD, marché, interface, technique, essais, déploiement) ou la sauter.
---

# La ligne de projet

Dix étapes, dans cet ordre. Ouvre seulement la fiche de l’étape en cours.

| Étape | Ce qui en sort | Fiche |
|---|---|---|
| Brief | l’idée, pour qui, réussi si | [brief](references/brief.md) |
| PRD | les fonctions et leurs critères | [prd](references/prd.md) |
| Marché, facultatif | concurrents, verdict | [marche](references/marche.md) |
| Interface | direction, composants, maquettes | [ux](references/ux.md) |
| Parcours | le chemin vers chaque fonction | [parcours](references/parcours.md) |
| Technique | choix et ADR | [tech](references/tech.md) |
| Essais | critères devenus essais, en échec | [tests](references/tests.md) |
| Déploiement | hébergement, secrets, filet | [deploiement](references/deploiement.md) |
| Plan | tâches ordonnées | [plan](references/plan.md) |
| Code | la première version, vérifiée | [code](references/code.md) |

## Doser

- **Projet pour un client ou à vendre** : les dix étapes, une page chacune.
- **Projet personnel ou essai** : un seul `docs/brief.md` qui réunit brief, fonctions et choix techniques, puis plan et code. Marque le reste comme sauté.
- **Fonctionnalité** : `docs/features/<nom-court>/`, avec les seules étapes utiles.

Elle peut sauter une étape sans se justifier. Dis en une phrase ce qu’on risque, marque-la, avance.

## Avancer

Lis les documents des étapes précédentes. Écris celui-ci : des décisions, pas du remplissage. Résume en trois lignes et enchaîne. Trois moments attendent son avis, car ils appartiennent à elle seule : le brief, la direction visuelle, et le verdict du marché s’il est mauvais.

## La ligne à l’écran

Dans l’application, un bandeau reconnaît les documents et montre l’avancement. `/etapes` l’affiche ou le masque. Pour corriger :

- `/etape <étape> fait`, `saute`, `encours` ou `auto`
- `/etape fonctionnalite <nom>` pour suivre une fonctionnalité, `/etape projet` pour revenir

Sans bandeau, lis `docs/`, `docs/adr/`, `docs/features/` et `.claude/etapes.json` (corrections manuelles), puis dis en une phrase où on en est : faites, en cours, sautées. Une étape est sautée quand son document manque alors qu’une suivante existe.
