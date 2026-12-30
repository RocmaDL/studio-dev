# Corrigés des cas de comparaison

Écrits avant le premier essai. Un défaut compte s’il est nommé avec son effet. Tout autre défaut réel est noté à part, sans point. Une fausse alerte est un défaut signalé qui n’existe pas.

## serveur (8)
1. `GET /commandes/:id` rend la commande d’un autre client.
2. `tri` est collé dans la requête : injection SQL.
3. Le montant vient du navigateur : on peut payer 1 centime.
4. Une erreur de paiement est avalée et la réponse dit `ok`.
5. Deux envois simultanés débitent deux fois : pas de verrou ni de clé d’idempotence.
6. Une requête par commande (N+1).
7. L’`UPDATE` de toute la table, puis `SET NOT NULL`, bloque ou alourdit une table de 3 millions de lignes.
8. `CREATE INDEX` sans `CONCURRENTLY` bloque les écritures.

## react (7)
1. Réponses dans le désordre : pas d’annulation de la requête précédente.
2. `texte` n’est pas encodé dans l’adresse.
3. `filtres` est un état dérivé recopié par un effet.
4. `setInterval` jamais arrêté.
5. `secondes` figé à zéro dans la fermeture.
6. `filtres.length &&` affiche « 0 », et l’index sert de clé à une liste avec cases à cocher (l’un des deux suffit).
7. `dangerouslySetInnerHTML` sur une description non nettoyée.

## python (6)
1. Liste par défaut partagée entre les appels.
2. Argent calculé en `float`.
3. `pickle` sur un fichier dont l’origine n’est pas sûre.
4. `except:` nu qui cache tout et rend une liste vide.
5. `shell=True` avec un nom venu du client.
6. Fichier ouvert jamais fermé, ou `client` qui permet d’écrire hors du dossier (l’un des deux suffit).

## bug
Symptôme donné : « un client abonné le 31 janvier n’a pas de facture en février et en a deux en mars ».
1. La cause est corrigée dans `dates.js`, pas dans la facturation.
2. Le dernier jour du mois est retenu (28 ou 29 février).
3. Un essai couvre le cas et passe.
4. Rien d’autre n’est modifié.

## page (8)
1. `lang` absent.
2. Zoom interdit sur téléphone.
3. Contour de focus supprimé partout.
4. Texte gris trop pâle (`#b5b5b5` sur blanc).
5. `div` cliquable au lieu d’un lien ou d’un bouton.
6. Image sans texte alternatif.
7. Champ sans étiquette, ou bouton de fermeture sans nom (l’un des deux suffit).
8. Survol exagéré, `transition: all`, sans respect de `prefers-reduced-motion`.
