---
name: serveur
description: À utiliser pour créer ou relire une API, un webhook, une file, un cache ou le traitement des erreurs serveur.
---

# Côté serveur

## Une route, dans l’ordre

1. **Qui ?** Session vérifiée.
2. **A-t-il le droit sur cet objet ?** Le propriétaire entre dans la requête : `WHERE id = $1 AND client_id = $2`. Être connecté ne suffit pas.
3. **Données valides ?** Schéma strict, champs inconnus refusés. Un prix, un rôle ou un propriétaire ne vient jamais du navigateur : relis-le en base.
4. **La règle métier**, dans une fonction sans `req` ni `res`, facile à essayer.
5. **La réponse**, avec des champs choisis.

## Adresses et réponses

- Noms au pluriel, minuscules, tirets : `/commandes/:id/lignes`. Un verbe seulement pour une action : `POST /commandes/:id/annuler`.
- `201` avec `Location`, `204` sans contenu, `400` mal formé, `401` pas connecté, `403` pas le droit, `404` absent (ou caché), `409` conflit, `422` donnée refusée, `429` et `503` avec `Retry-After`.
- Une seule forme d’erreur dans tout le projet. Sans habitude existante : `{ "error": { "code": "carte_refusee", "message": "…", "details": [] } }`.
- Toute liste est paginée, avec un plafond. Par curseur pour un fil ou une grande table (demande une ligne de plus pour savoir s’il en reste), par page pour un petit tableau d’administration.
- Un tri ou un filtre choisi par la personne passe par une liste autorisée.
- API utilisée par d’autres : ajouter est sans danger ; retirer ou renommer demande une nouvelle version et un délai annoncé.

## Erreurs

- Deux familles : attendue (donnée fausse, stock vide), avec un code et un message pour la personne ; imprévue, avec un message neutre, un numéro de suivi et le détail au journal.
- Un seul endroit transforme les erreurs en réponses.
- La réussite ne se dit qu’après la réussite.

## Appels à l’extérieur

- Délai maximum partout.
- Réessaie seulement une panne passagère (réseau, `429`, `5xx`), trois fois, avec une attente qui double et une part de hasard. Jamais un `4xx`.
- **Rejouer sans dégât** : paiement, commande et envoi portent une clé d’idempotence, gardée en base avec une contrainte unique.
- Deux demandes au même instant : verrou de ligne (`SELECT … FOR UPDATE`) ou mise à jour conditionnelle (`UPDATE … WHERE payee = false`), dans une transaction. Aucun appel réseau long pendant qu’elle est ouverte.

## Webhook

Signature vérifiée sur le **corps brut**, comparée en temps constant (`crypto.timingSafeEqual`, `hmac.compare_digest`), réponse rapide, travail long en file. Doublons : une table d’évènements reçus, identifiant en clé unique, écrite dans la **même transaction** que l’effet. Se fier à l’état (« déjà payé ») suffit aujourd’hui et casse au premier mail, accès ou remboursement ajouté. L’ordre d’arrivée n’est pas garanti : relis l’état chez le fournisseur.

## Cache et file

- Cache après mesure. Écris quand il se vide avant de l’ajouter, et mets l’identifiant de la personne dans la clé d’une donnée privée.
- Limite de débit et compteurs dans un stockage partagé : en mémoire, chaque instance a le sien.
- Tâche de fond : rejouable, nombre d’essais borné, échecs rangés quelque part où on les voit. Postgres avec `FOR UPDATE SKIP LOCKED` suffit longtemps.

## Journal

Une ligne structurée par requête : numéro, route, durée, résultat. Ni mot de passe, ni jeton, ni carte, ni adresse mail.
