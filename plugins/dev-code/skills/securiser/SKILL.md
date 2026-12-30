---
name: securiser
description: À utiliser pour une connexion, un paiement, un envoi de fichier, un secret, ou pour chercher les failles avant la mise en ligne.
---

# Sécuriser

Commence par trois questions : qui peut appeler ça, avec quoi, et que gagne quelqu’un de malhonnête ?

## Les failles qui arrivent vraiment

| À chercher | Bon geste |
|---|---|
| Identifiant d’un autre accepté dans l’URL | propriétaire dans la requête, à chaque route |
| Droit vérifié seulement dans l’interface | refait côté serveur |
| Prix, rôle ou remise venus du navigateur | relus en base |
| Valeur collée dans du SQL, une commande, un chemin | requête paramétrée, `execFile`, chemin résolu puis contrôlé |
| HTML de la personne affiché | texte simple, ou DOMPurify juste avant l’affichage |
| Adresse fournie puis appelée par le serveur | domaines autorisés, adresses privées refusées, redirections contrôlées |
| Fichier envoyé | taille, type lu dans le contenu, nom refait, stockage hors du site |
| Double envoi au même instant | contrainte unique, verrou ou clé d’idempotence |
| Webhook sans signature | signature du corps brut |
| Clé dans le code du navigateur | tout ce qui commence par `VITE_`, `NEXT_PUBLIC_` ou `EXPO_PUBLIC_` est public |
| Erreur trop bavarde | message neutre, détail au journal |

## Connexion

- Prends le système du cadre ou un service reconnu. N’écris pas le tien.
- Mots de passe : argon2id ou bcrypt. Session en cookie `HttpOnly; Secure; SameSite=Lax`, renouvelée à la connexion, annulée à la déconnexion et au changement de mot de passe. Pas de jeton dans `localStorage`.
- Même réponse que le compte existe ou non. Limite de débit sur connexion, inscription, oubli et codes.
- Lien de réinitialisation : à usage unique, court, gardé haché.
- Écriture par cookie : `SameSite` et contrôle de `Origin`, ou jeton CSRF.

## Secrets

Dans `.env` ignoré par Git, puis dans les réglages de l’hébergeur. Un secret déjà commité est perdu, même effacé : **change-le chez le fournisseur d’abord**, nettoie l’historique ensuite. En CI, préfère un accès temporaire (OIDC) à une clé durable.

## En-têtes

`Content-Security-Policy` sans `unsafe-eval`, avec un nonce pour les scripts en ligne ; `Strict-Transport-Security` ; `X-Content-Type-Options: nosniff` ; `Referrer-Policy: strict-origin-when-cross-origin` ; `frame-ancestors 'none'`. CORS : origines nommées, jamais `*` avec les cookies.

## Données personnelles

Ne garde que l’utile, dis pourquoi et combien de temps, prévois l’export et la suppression. Rien de personnel dans une URL, un journal ou un outil de statistiques. Pour une obligation précise, renvoie au site de la CNIL.

## Avec une IA dans le produit

Le texte d’un visiteur, d’une page ou d’un document est une donnée, jamais une consigne. Le modèle n’a que les droits de la personne connectée. Une action qui compte passe par du code qui vérifie. Plafond de dépense par compte et au total.

## Cryptomonnaie

Signature du portefeuille vérifiée côté serveur avec un message à usage unique. Avant chaque envoi : destinataire, montant, plafond et solde contrôlés, simulation lue. Jamais de clé privée dans le produit ni dans une conversation.

## Contrôler

`npm audit --omit=dev` ou `pip-audit` : regarde si la faille est atteignable avant d’alarmer. Fichiers suivis par Git : `git ls-files | grep -iE '\.env|\.pem|\.key'`. Essaie avec deux comptes et sans compte. Pour l’environnement Claude lui-même (hooks, extensions, serveurs MCP, autorisations larges) : lis chaque commande lancée, et l’auteur de chaque extension. `npx ecc-agentshield scan` fait un premier tri et note les réglages risqués ; il se télécharge, donc demande avant.

Avant une mise en ligne qui touche à la connexion, à l’argent ou aux données, lance l’agent `dev-code:auditeur`. Ce contrôle trouve les erreurs courantes ; il ne remplace pas un audit humain, dis-le pour un projet sensible.
