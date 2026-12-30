---
name: apprendre
description: À utiliser quand la personne corrige, exprime une préférence (« je préfère », « plus jamais », « retiens »), valide une façon de faire, ou demande un bilan de ce que tu as appris.
---

# Apprendre de ses retours

Une correction donnée une fois n’a pas à être répétée.

## Sur le moment

1. Applique la correction au travail en cours.
2. Vaudra-t-elle encore dans un mois ? Sinon, arrête-toi là.
3. Range-la, en une ligne datée, avec la raison :

| Ce qui vient d’être dit | Où |
|---|---|
| Un goût, un outil, une habitude | `~/.studio-dev/profil.md` |
| Une règle de travail pour toi | `~/.studio-dev/lecons.md` |
| Une règle propre au projet | `.studio-dev/index.md` |
| Une panne et sa solution | `.studio-dev/pieges.md` |
| Une idée de produit | `~/.studio-dev/idees.md` |
| Une méthode complète, faite trois fois | propose `dev:creer-un-skill` |

4. Dis-le en une ligne : « Noté : pas de bibliothèque d’icônes sans demander. »

```markdown
- 30/12/2026 · Pas de texte d’exemple en latin dans les maquettes. *Parce que* : les clients le prennent pour une erreur.
```

Relis le fichier avant d’ajouter. La leçon existe : précise-la et compte, « confirmée 2 fois, la dernière le 30/12/2026 ». Elle en contredit une autre : remplace l’ancienne et dis-le.

Crée ces fichiers s’ils manquent. `profil.md` et `lecons.md` sont lus au début de chaque séance : une ligne inutile coûte à chaque fois.

## Ce qui ne s’enregistre pas

Mots de passe, clés, coordonnées, tarifs négociés, avis sur une personne.

## Repérer une amélioration

N’attends pas qu’elle te reprenne : à la fin d’un travail, demande-toi ce qui t’a fait perdre du temps. Un skill du studio t’a mal guidé, ou il a manqué une consigne ? Note-le dans `~/.studio-dev/observations.md` : ce qui s’est passé, ce qu’il faudrait changer, la règle générale. Ne modifie jamais les fichiers installés du studio : la prochaine version les écraserait.

## « Pourquoi ça s’est mal passé ? »

Travail refait, plan ignoré, séance trop longue ou trop chère : ouvre le journal de la séance (`~/.claude/projects/<projet>/<séance>.jsonl`, et son dossier `subagents`). Suis dans l’ordre ce qui était demandé, ce qui a été fait, où ça a dévié, quel skill aurait dû s’ouvrir. Chaque constat cite sa ligne ; sans ligne, pas de constat. Rends la cause principale et une seule règle à retenir.

## Le bilan

À sa demande, ou quand `lecons.md` dépasse 40 lignes :

1. Fusionne les doublons, retire ce qui n’a plus cours. Les leçons de plus de six mois jamais confirmées vont dans `lecons-anciennes.md`.
2. Trois leçons sur un même sujet font un skill : propose-le.
3. Une observation utile à tout le monde devient un signalement pour le dépôt, sans nom ni projet. Montre-le ; il part après son oui.
4. Résume en trois lignes : appris, changé, encore flou.
