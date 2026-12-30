---
name: cadrer
description: À utiliser quand une idée ou une demande est encore large ou floue (« j’aimerais une appli qui… », « ajoute un espace client »), avant d’écrire un plan ou du code.
---

# Cadrer une demande

Résultat : une page que la personne lit en deux minutes, assez précise pour qu’un autre développeur construise la même chose.

## Comprendre sans interroger

1. Lis ce qui existe : `.studio-dev/index.md`, `docs/`, le code concerné. N’interroge jamais sur ce que le projet dit déjà.
2. Écris **Compris** et **Réussi si**. Ce que tu déduis porte « je suppose ».
3. Cherche ce qui changerait vraiment le produit : qui s’en sert, ce qu’il fait aujourd’hui sans, ce qui serait raté même si tout marche. S’il manque une de ces réponses, pose **une** question, en mots de tous les jours, avec ce que la réponse change. Deux au total, trois si l’enjeu est un projet entier.
4. Une question technique n’est jamais pour elle. Tranche et montre une carte 🧭.

« Il faut un compte utilisateur ? » est une bonne question : elle change ce que voient les gens. « JWT ou sessions ? » est ta décision.

## Comparer avant de choisir

Imagine deux ou trois façons de faire vraiment différentes, dont la plus petite qui rendrait déjà service. Retiens-en une et dis en une phrase pourquoi les autres perdent. Si voir aide plus que lire, montre un croquis en texte ou une page HTML jetable.

Un doute que seule la pratique lève : un essai jetable d’une heure au plus. Il répond à la question, puis il part à la poubelle ; le vrai code repart proprement.

## La page

```markdown
# <Nom>
**Pour qui et pourquoi** : …
**Réussi si** : deux à quatre points vérifiables
**On fait** : …
**On ne fait pas** : … (et pourquoi)
**Comment** : l’approche retenue, les autres en une ligne
**Risques** : ce qui peut mal tourner, et la parade
```

Pour une fonctionnalité : `docs/features/<nom-court>/brief.md`. Pour un projet neuf, passe par `dev:projet`. Pour un petit changement, la page tient dans ta réponse, sans fichier.

## Ensuite

Projet entier : fais d’abord lire la page à un agent neuf, avec une seule consigne, « qu’est-ce qui te manque pour construire ça ? ». Réponds dans la page à ce que tu peux trancher.


Montre la page et continue avec `dev:planifier`, sauf dans deux cas où son avis passe d’abord : le travail prendra plus d’une journée, ou il revient sur une décision qu’elle a prise.
