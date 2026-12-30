---
name: planifier
description: À utiliser quand un travail touche plusieurs fichiers ou demande plusieurs étapes, une fois le but clair et avant d’écrire le code. Aussi pour « fais un plan ».
---

# Écrire un plan court

Un bon plan contient les décisions qu’on ne peut pas deviner. S’il est plus long que le code, il l’a déjà écrit : raccourcis.

## Avant d’écrire

- Lis les fichiers concernés jusqu’à pouvoir expliquer comment ça marche aujourd’hui.
- Cherche ce qui existe déjà : une fonction du projet, une dépendance installée, une bibliothèque répandue. Note ce que tu réutilises.
- Si le travail contient plusieurs produits indépendants, fais un plan par produit.

## Le plan

```markdown
# Plan : <nom>
**But** : une phrase. **Fini quand** : les points vérifiables du cadrage.
**On réutilise** : …
**Contraintes** : versions, limites, règles du projet

## Tâches
- [ ] 1. <Résultat visible> · fichiers : `src/…` · essai : ce qui échoue avant et passe après
- [ ] 2. …

## Cas à ne pas oublier
Les trois à cinq situations qui casseront en premier : liste vide, double clic, réseau coupé, texte très long, droits insuffisants. Chacune a son essai dans une tâche.
```

- Une tâche se termine par quelque chose qui marche et se vérifie seul. Compte cinq à dix tâches ; au-delà, découpe en lots livrables.
- Commence par une tranche fine qui traverse tout : un écran, une route, une donnée réelle. Elle révèle les mauvaises surprises tôt.
- Donne les noms exacts partagés entre deux tâches (fonction, table, champ), pas le corps des fonctions.
- Une ligne qui ne décide rien (« gérer les erreurs ») se précise ou s’efface.

## Où

`docs/plan.md` pour le projet, `docs/features/<nom-court>/plan.md` pour une fonctionnalité. Un travail de moins d’une heure garde son plan dans la conversation.

Relis-le une fois contre le but : chaque point de « Fini quand » a une tâche. Puis enchaîne avec `dev:realiser`, sans redemander un accord déjà donné.
