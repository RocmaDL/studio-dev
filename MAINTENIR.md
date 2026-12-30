# Entretenir Studio Dev

## Avant d’envoyer

```bash
python3 outils/controler.py
node --test plugins/dev/essais/*.test.mjs
claude plugin test plugins/dev
claude plugin validate --strict plugins/dev
```

Une espace insécable manque ? `python3 outils/typographie.py --corriger`.

## Où est quoi

- `plugins/dev/hooks/entree.mjs` : seule porte d’entrée des hooks. Chaque protection est un module de `hooks/lib/`, avec ses essais dans `essais/`.
- `plugins/dev/hooks/*.tsx` : l’affichage. Aucune protection ne doit en dépendre. Un évènement partagé s’écoute dans `register.tsx`, une seule fois.
- `plugins/dev/hooks/methode.md` : lu à chaque séance. 1 200 tokens au plus avec les cartes ; un essai mesure sa longueur.
- `parite/parite.json` : ce que l’ancien environnement savait faire et où c’est passé.

## Règles

- Un comportement obligatoire est un hook ; un jugement est un skill.
- Un garde-fou qui se trompe agace, puis se fait couper. Chaque fausse alerte devient un cas dans `essais/gardes.test.mjs`.
- Une panne laisse passer en le disant, sauf pour les secrets et les commandes destructrices, qui demandent.
- Augmenter `version` dans `plugin.json` à chaque envoi : sans cela, personne ne reçoit la mise à jour.
- Un chiffre ou un incident n’entre dans un texte qu’après lecture de sa page d’origine.

## Parité

```bash
node outils/inventaire.mjs --prive mot1,mot2
```

Relève les noms et les tailles de `~/.claude`. Les nouveautés arrivent sans destination et le contrôle échoue jusqu’à ce qu’on en choisisse une. `livrees` est le numéro de la dernière étape livrée. `preuve` cite l’essai, ou la comparaison entre l’ancien outil et le nouveau.
