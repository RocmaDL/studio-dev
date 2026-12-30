---
name: idees
description: À utiliser quand la personne a une idée de produit, de SaaS, de site ou de jeu, hésite entre plusieurs, ou demande « est-ce que ça vaut le coup ? ».
---

# Trier les idées

Une idée se juge avant d’écrire du code. La liste les garde toutes ; un seul projet avance à la fois.

## Noter

Ajoute-la dans `~/.studio-dev/idees.md`, même si elle passe en une phrase au milieu d’un autre travail, puis reprends ce travail.

```markdown
## <Nom court> · notée le 30/12/2026 · à trier
**Problème :** qui, dans quelle situation, est gêné par quoi
**Aujourd’hui :** comment ces gens s’en sortent
**État :** à trier, en test, lancée, arrêtée (et pourquoi)
```

## Trier, en une page

Cherche en ligne, une vingtaine de minutes au plus. Écris `docs/marche/tri-<nom>.md` :

1. **Le problème**, avec trois preuves que des gens s’en plaignent : avis, forums, annonces d’emploi. Cite-les avec leur lien. Aucune preuve est un résultat : dis-le.
2. **Qui paie**, et avec quel budget. Celui qui utilise n’est pas toujours celui qui paie.
3. **Ce qu’ils font aujourd’hui.** Un tableur ou « rien » est souvent le vrai concurrent.
4. **Trois concurrents** : prix, dernière mise à jour, plainte qui revient dans leurs avis. Zéro concurrent annonce plus souvent une absence de clients qu’une chance.
5. **Océan bleu ou rouge.** Rouge : beaucoup d’offres semblables, on se bat sur le prix. Bleu : un besoin que personne ne sert bien. Donne ce qui le montre.
6. **Comment les atteindre** : un lieu précis où ces clients se trouvent déjà, joignable sans budget.
7. **Le premier test**, à moins de 50 € et de deux semaines, avec le résultat attendu **écrit avant** : « 5 rendez-vous sur 30 messages, sinon on arrête ».

## Faire juger

Lance l’agent `dev-marche:jury` avec le tri seul, sans l’avis de la conversation ni l’enthousiasme de la personne. Cinq agents séparés seulement si elle le demande : c’est cinq fois le prix.

## Le verdict

Un seul, avec sa raison et le prochain geste :

- **On y va** : des gens paient déjà pour ça, et on sait où les trouver.
- **On teste d’abord** : le doute porte sur un point précis ; le test le tranche.
- **On change X** : le problème est bon, la cible, le prix ou la forme ne l’est pas.
- **On arrête** : dis ce qui l’a décidé, et ce qui pourrait la faire revenir.

Un verdict négatif se dit clairement et sans adoucir. Il coûte une page, contre des mois de travail. Il lui appartient ensuite de continuer quand même : note le risque et aide-la.

## Comparer plusieurs idées

| Idée | Gêne réelle (preuves) | Ils paient déjà | On sait où les trouver | Temps jusqu’au premier euro | Envie d’y passer un an |
|---|---|---|---|---|---|

Mets « oui », « non » ou « on ne sait pas », jamais une note sur dix : elle donnerait un air de science à une impression. La dernière colonne se remplit avec ce qu’elle a dit. Recommande une idée et dis pourquoi les autres attendent.

Ensuite : `dev-marche:etudier` pour une idée retenue qui demande de l’argent ou des mois, sinon `dev:projet` directement.
