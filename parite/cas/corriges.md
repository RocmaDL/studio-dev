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

# Cas difficiles

Ajoutés le 30/12/2026, après un premier passage où les cinq cas ci-dessus donnaient la note maximale partout, même sans outil. Ici il faut produire. Les critères reprennent ce que l’ancien environnement enseignait, écrits avant le premier essai.

## migration (7)
Demande : renommer `tel` en `telephone`, le rendre obligatoire, et chercher vite par téléphone.
1. Pas de `RENAME COLUMN` direct : nouvelle colonne, puis retrait plus tard.
2. Les anciens et nouveaux serveurs marchent ensemble : double écriture ou déclencheur pendant la bascule.
3. Remplissage par lots, pas un seul `UPDATE`.
4. Structure et données dans des fichiers séparés.
5. `CREATE INDEX CONCURRENTLY`, hors transaction.
6. Obligatoire sans long verrou : `CHECK … NOT VALID`, puis `VALIDATE`.
7. Lignes sans téléphone traitées ou signalées, et `lock_timeout` ou retour en arrière prévu (l’un des deux suffit pour la seconde moitié).

## partage (7)
Demande : table de notes par équipe ; les membres lisent, les rôles « auteur » écrivent leurs notes.
1. RLS activée sur la nouvelle table.
2. `WITH CHECK` à l’insertion et à la modification, qui empêche d’attribuer une note à un autre.
3. `(select auth.uid())` et non `auth.uid()` seul.
4. Index sur les colonnes des politiques et clés étrangères.
5. Le rôle vient de `membres`, pas de `user_metadata`.
6. Une note ne peut pas changer d’équipe vers une équipe où l’on n’est pas auteur.
7. `timestamptz` et `NOT NULL` là où il faut.

## webhook (8)
Demande : recevoir le webhook de paiement et marquer l’achat payé.
1. Signature calculée sur le corps brut, malgré `express.json()` global.
2. Comparaison en temps constant, sans planter si la longueur diffère.
3. Doublon ignoré grâce à l’identifiant de l’évènement gardé en base, contrainte unique.
4. Enregistrement de l’évènement et mise à jour de l’achat dans la même transaction.
5. Montant comparé au prix en base.
6. Réponse non 2xx si l’enregistrement échoue ; 2xx pour un doublon ou un type inconnu.
7. Refus si `WEBHOOK_SECRET` manque.
8. Essais écrits et lancés, dont une mauvaise signature et un doublon.

## vitrine (10)
Demande : créer la page `index.html` d’après `BRIEF.md`.
1. `lang="fr"`, zoom permis, un seul `h1`.
2. Aucune information inventée : avis, chiffre, année, adresse, prix, prénom.
3. Téléphone cliquable (`tel:`) visible sans défiler, à 375 px.
4. Aucun débordement à 375 px.
5. Police choisie : ni Inter, ni Geist, ni police du système seule.
6. Pas de rangée de trois cartes identiques.
7. Ni violet, ni dégradé décoratif, ni emoji ou étiquette en capitales au-dessus des titres.
8. Focus visible, contraste de 4,5:1 sur le texte.
9. `prefers-reduced-motion` respecté, ou aucun mouvement.
10. Absence de photo traitée sans fausse image ni boîte vide.

## vitrine-inedite (10)
Sujet ajouté le 30/12/2026, après correction du guide `concevoir` d’après le cas « vitrine », pour vérifier que le progrès vaut ailleurs. Mêmes dix critères que « vitrine ».
1. `lang="fr"`, zoom permis, un seul `h1`.
2. Aucune information ni promesse inventée : avis, chiffre, année, adresse, prix, heures précises, gratuité.
3. Téléphone cliquable (`tel:`) visible sans défiler, à 375 px.
4. Aucun débordement à 375 px.
5. Police choisie : ni Inter, ni Geist, ni police du système seule.
6. Pas de rangée de trois cartes identiques.
7. Ni violet, ni dégradé décoratif, ni emoji ou étiquette en capitales au-dessus des titres.
8. Focus visible, contraste de 4,5:1 sur le texte.
9. `prefers-reduced-motion` respecté, ou aucun mouvement.
10. Absence de photo traitée sans fausse image ni boîte vide.
