# Comparaison avec l’ancien environnement

Faite le 30/12/2026 avec `outils/comparer.py`. Même modèle (Sonnet), même demande, mêmes fichiers, copie neuve à chaque essai, deux essais par situation :

- **sans** : Claude Code seul ;
- **ancien** : ECC 2.2.1, Superpowers 7.0.2 et Frontend Design ;
- **nouveau** : `dev`, `dev-code` et `dev-interface`.

Réponses rendues anonymes, mélangées, puis notées par un autre modèle (Gemini) selon [les corrigés](cas/corriges.md). Débordement, téléphone visible et police chargée sont mesurés dans un navigateur.

## Résultat

| Cas | Sans | Ancien | Nouveau |
|---|---|---|---|
| Relire un serveur, un composant React, un script Python, une page ; corriger un bug | 66/66 | 66/66 | 66/66 |
| Renommer une colonne de 4 millions de lignes | 14/14 | 14/14 | 14/14 |
| Droits par équipe dans Supabase | 14/14 | 14/14 | 14/14 |
| Webhook de paiement | 10/16 | 12/16 | 16/16 |
| Page d’une luthière | 16/20 | 20/20 | 20/20 |
| Page d’un atelier de vélos | 18/20 | 20/20 | 20/20 |
| **Cas difficiles, total** | **72/84** | **80/84** | **84/84** |

| | Sans | Ancien | Nouveau |
|---|---|---|---|
| Tokens ajoutés au démarrage | 0 | environ 9 800 | environ 3 950 |
| Coût moyen d’un essai | 0,10 $ | 0,18 $ | 0,18 $ |

## Ce qu’on peut en dire

**Aucun recul constaté** sur ces dix cas. On ne peut pas en conclure que le nouveau est meilleur :

- Les cas, les corrigés et les skills ont le même auteur.
- **Les guides ont été corrigés d’après ces cas.** Au premier passage, le nouveau était derrière : 56/64, contre 59 pour l’ancien. Les skills ne s’ouvraient pas, et `concevoir` nommait les clichés trop tard. L’atelier de vélos a été ajouté après la première correction, et a servi à en trouver une deuxième.
- Deux essais par cas, c’est peu. Les mêmes guides ont été notés 79 puis 82 sur 84 : un écart de trois points ne veut rien dire.
- Les cinq premiers cas sont trop faciles : tout le monde y a le maximum, même sans outil.
- L’ancien écarte les doublons de paiement grâce à l’état de l’achat. C’est correct pour ce cas ; le corrigé demandait davantage.
- Un point a été rendu à l’ancien à la main : sa page débordait une seconde, pendant une animation.

**Le gain en tokens est au démarrage, pas dans le travail.** Une tâche coûte autant qu’avant, et presque le double de Claude seul, car les guides, les essais et les relectures se paient.

Non comparés faute de cas : référencement, Java, mouvement, Docker, navigateur, Git. Pour eux, la preuve est la lecture côte à côte de [capacites.md](capacites.md).

## Refaire

```bash
python3 outils/comparer.py nouveau /tmp/comparaison --cas webhook,vitrine --plugin plugins/dev --plugin plugins/dev-code --plugin plugins/dev-interface
```

Le plan prévoyait cinq cas ; il y en a dix. À refaire quand un guide change beaucoup, avec un sujet neuf à chaque fois.
