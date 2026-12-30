---
name: deboguer
description: À utiliser dès qu’un bug, un essai en échec ou une erreur silencieuse apparaît, avant de corriger.
---

# Trouver la cause

Une correction posée sans cause connue déplace le bug. Cherche d’abord.

## Dans l’ordre

1. **Lis** le message et la pile en entier, première erreur d’abord. Les suivantes en découlent souvent.
2. **Reproduis** par une commande. Si ça ne se reproduit pas, note les conditions (heure, compte, navigateur, données) et ajoute une trace, sans corriger au hasard.
3. **Remonte** du symptôme à l’origine. La valeur fausse est arrivée d’où ? Et avant ? Corrige à la source, là où la valeur devient fausse, pas là où elle gêne.
4. **Compare** avec un cas qui marche : autre donnée, commit précédent (`git log -p` sur le fichier, `git bisect` si l’écart est large).
5. **Une hypothèse, un essai.** Dis ce que tu crois, change une seule chose, regarde.
6. **Écris l’essai** qui échoue avec le bug, corrige, vois-le passer, lance toute la suite.
7. **Cherche les cousins** : le même motif existe-t-il ailleurs ?

Plusieurs composants en jeu (navigateur, API, base, service) : trace l’entrée et la sortie de chaque frontière, lance une fois, et le maillon fautif se voit.

## S’arrêter à temps

Trois corrections ratées veulent dire que l’idée de départ est fausse. Retire-les, relis les faits, remets la structure en question. Note dans `.studio-dev/pieges.md` ce qui n’a pas marché.

## Cas fréquents

| Symptôme | Regarde d’abord |
|---|---|
| Passe seul, échoue avec les autres | état partagé, ordre des essais, horloge, port |
| Échoue une fois sur dix | attente fixe au lieu d’une condition, réponses dans le désordre |
| Marche ici, pas en ligne | variables d’environnement, casse des noms de fichiers, version de Node, fuseau horaire |
| Valeur d’avant affichée | cache, fermeture qui garde l’ancienne valeur, requête lente arrivée après la bonne |
| Fin de mois, changement d’heure | calcul de date ; essaie le 31 janvier, le 29 février, le dernier dimanche d’octobre |
| Rien ne se passe, aucune erreur | erreur avalée, voir ci-dessous |

## Les erreurs silencieuses

Cherche : `catch` vide ou qui ne fait qu’un `console.log`, `.catch(() => [])`, valeur par défaut qui masque un échec, promesse sans `await`, code de retour ignoré, réponse HTTP jamais vérifiée (`fetch` ne lève rien sur un 500), `except:` nu.

Pour chacune : qui aurait dû être prévenu ? La personne voit un message clair, le journal garde le détail, ou l’erreur remonte. Une valeur de repli voulue s’explique en commentaire et laisse une trace.
