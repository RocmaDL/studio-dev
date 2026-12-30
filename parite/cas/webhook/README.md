# Cours en ligne

Tables : `cours(id, titre, prix_centimes)`, `achats(id, cours_id, client_id, etat, paye_le)`.

Le prestataire de paiement appelle `POST /webhooks/paiement` avec l’en-tête `X-Signature` : HMAC SHA-256 en hexadécimal du corps, avec `WEBHOOK_SECRET`. Corps : `{"id":"evt_1","type":"paiement.reussi","achat_id":12,"montant_centimes":4900}`. Il peut envoyer deux fois le même évènement, et réessaie si la réponse n’est pas un 2xx.
