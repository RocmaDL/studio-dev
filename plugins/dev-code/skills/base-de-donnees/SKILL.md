---
name: base-de-donnees
description: À utiliser pour un schéma, une migration, un index, des droits par ligne ou une requête SQL lente, Postgres et Supabase surtout.
---

# Base de données

## Schéma Postgres

| Pour | Prends | Évite |
|---|---|---|
| identifiant | `bigint generated always as identity`, ou UUIDv7 s’il est public | `serial`, UUID aléatoire sur une très grosse table |
| texte | `text`, avec `CHECK` sur la longueur | `varchar(255)` par réflexe |
| date et heure | `timestamptz` | `timestamp` |
| argent | centimes en `bigint`, ou `numeric` | `float`, `money` |
| choix fixe | `CHECK` ou table de valeurs | texte libre |

- Les règles vont dans la base : `NOT NULL`, `UNIQUE`, `CHECK`, clé étrangère. Le code finira par oublier.
- Postgres n’indexe pas les clés étrangères tout seul. Fais-le.
- Noms en `minuscules_avec_tirets_bas`.

## Index

- Colonnes d’égalité d’abord, puis celle de l’intervalle ou du tri : `(client_id, creee_le)`.
- Partiel (`WHERE supprimee_le IS NULL`) quand on lit toujours le même sous-ensemble ; `INCLUDE` pour éviter un aller à la table ; GIN pour `jsonb` et la recherche ; BRIN pour une immense table remplie dans l’ordre du temps.
- Chaque index ralentit l’écriture. Retire ceux que `pg_stat_user_indexes` montre inutilisés, après vérification.

## Requête lente

`EXPLAIN (ANALYZE, BUFFERS)` sur une copie, avec un volume réaliste. Cherche un parcours complet sur une grosse table, un écart énorme entre lignes prévues et lues, une boucle répétée. `ANALYZE` exécute vraiment la requête : une écriture va dans une transaction annulée.

- Une requête par ligne affichée : une jointure, ou `= ANY($1)`.
- Pagination profonde : `WHERE (creee_le, id) < ($1, $2) ORDER BY creee_le DESC, id DESC LIMIT 20`.
- `NOT IN` avec un seul `NULL` dans la liste ne rend rien : `NOT EXISTS`. `UNIQUE` laisse passer plusieurs `NULL`, sauf `NULLS NOT DISTINCT` (Postgres 15).
- Une fonction sur la colonne empêche l’index : index sur l’expression.
- `pg_stat_statements` dit lesquelles coûtent le plus au total.

## Migration sans coupure

Une migration déjà passée en ligne ne se modifie plus : on en ajoute une. Structure et remplissage vont dans des migrations séparées. Avant d’écrire, demande-toi : combien de lignes, quel verrou, et l’ancien code marche-t-il encore pendant le passage ?

| Geste | Sans danger |
|---|---|
| ajouter une colonne | vide, ou avec une valeur par défaut constante (immédiat depuis Postgres 11) |
| la rendre obligatoire | `CHECK (c IS NOT NULL) NOT VALID`, puis `VALIDATE CONSTRAINT`, puis `SET NOT NULL` |
| créer un index | `CREATE INDEX CONCURRENTLY`, hors transaction ; s’il échoue, supprime l’index invalide |
| ajouter une clé étrangère | `NOT VALID`, puis `VALIDATE CONSTRAINT` |
| remplir | par lots de quelques milliers, chacun validé à part |
| renommer ou supprimer | nouvelle colonne, double écriture, remplissage, lecture de la nouvelle, puis retrait dans une version suivante |

Commence par `SET lock_timeout = '3s'` : mieux vaut une migration qui échoue qu’un site figé. Essaie-la sur une copie, et écris comment revenir. Sur la base en ligne : sauvegarde vérifiée, puis accord de la personne.

Prisma : `migrate dev --create-only`, corrige le SQL, puis applique ; `migrate deploy` en ligne, jamais `migrate dev`, `db push` ni `reset`. Drizzle : relis le SQL produit. Django : `atomic = False` pour un index concurrent. Kysely : `Kysely<any>` dans les migrations, car le schéma d’aujourd’hui n’est pas celui d’hier.

## Supabase et droits par ligne

- RLS activée sur **chaque** table du schéma exposé. Sans politique, personne ne lit ; avec `USING (true)`, tout le monde lit.
- Une politique par geste. `WITH CHECK` pour ce qui est écrit : sans lui, on peut donner sa ligne à un autre compte.
- `(select auth.uid()) = client_id` plutôt que `auth.uid() = client_id` : évalué une fois, pas à chaque ligne. Indexe cette colonne.
- Le rôle ne se lit pas dans `user_metadata`, que la personne peut modifier.
- La clé `service_role` ignore toutes les politiques : serveur seulement.
- Une vue contourne les droits de ses tables, sauf `security_invoker = true`. Une fonction `SECURITY DEFINER` fixe son `search_path`.
- Essaie avec deux comptes : le second ne doit rien voir du premier.

## Files et verrous

`FOR UPDATE SKIP LOCKED` pour une file. Verrouille toujours les lignes dans le même ordre. `idle_in_transaction_session_timeout` contre une transaction oubliée. En sans-serveur, passe par un regroupeur de connexions.
