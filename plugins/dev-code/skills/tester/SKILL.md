---
name: tester
description: À utiliser pour écrire des essais, mesurer la couverture, automatiser un parcours ou juger des essais existants.
---

# Des essais qui prouvent

## L’essai d’abord

1. Un essai, un comportement, un nom qui le dit en clair.
2. Lance-le. Il doit échouer **parce que la fonction manque**, pas pour une faute de frappe.
3. Le minimum de code pour qu’il passe. Puis nettoie, essais au vert.
4. La suite entière avant de conclure. Un échec ancien se signale aussi.

Du code déjà écrit sans essai : casse-le exprès une fois, pour voir l’essai échouer.

## Ce qui rend un essai utile

- La valeur attendue est écrite à la main. Calculée avec le code testé, elle ne prouve rien.
- Vérifie ce que la personne obtient, pas l’appel d’une fonction interne ni la présence d’un faux objet.
- Ne remplace par un faux que le lent ou l’extérieur : réseau, horloge, paiement. Pour HTTP, intercepte au niveau du réseau (MSW) et fais échouer toute requête imprévue.
- N’ajoute pas de méthode au vrai code pour arranger un essai.
- Pose-toi la question : si j’inverse cette condition, si j’oublie cette écriture, un essai tombe-t-il ? Sinon il en manque un.

## Quoi couvrir, dans l’ordre

Le chemin normal, les erreurs, les bords (`0`, négatif, vide, absent, très long, accents, fin de mois, double envoi), puis les branches restantes. Argent, droits et suppression passent avant tout le reste. Vise 80 % sur le code qui décide quelque chose, si le projet n’a pas son propre seuil ; un pourcentage gonflé par des essais creux ne vaut rien.

Commandes : `npx vitest run --coverage`, `npx jest --coverage`, `pytest --cov --cov-report=term-missing`, `node --test --experimental-test-coverage`.

## Quel niveau

| Ce que tu vérifies | Outil |
|---|---|
| calcul, règle métier | essai unitaire |
| composant | Testing Library, `getByRole` puis `getByLabelText` ; `data-testid` en dernier |
| route avec base | vraie base de test, transaction annulée à la fin |
| parcours qui rapporte (inscription, achat) | Playwright, une poignée seulement |

Le détail par langage est dans `dev-code:coder`.

## De bout en bout

- Attends une condition, jamais une durée : `await expect(page.getByRole('status')).toHaveText('Payé')`. Pas de `waitForTimeout`, pas de `networkidle`.
- Un parcours neuf passe dix fois de suite (`--repeat-each=10`) avant d’être gardé. Instable : trouve la cause ; en attendant, `test.fixme` avec la raison.
- Garde la trace au premier échec (`trace: 'on-first-retry'`).
- Chaque essai crée ses données et ne dépend d’aucun autre.
- Jamais d’achat, d’envoi ou de suppression sur le vrai site.

## Regarder au navigateur

375, 768 et 1 440 px. Console et réseau sans erreur, parcours au clavier, formulaire vide puis faux puis juste. Masque les données personnelles avant une capture. Sans image de référence, une comparaison visuelle est « sans conclusion », pas « réussie ».
