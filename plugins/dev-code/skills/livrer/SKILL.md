---
name: livrer
description: À utiliser avant de mettre en ligne, et pour un hébergement, un Dockerfile, une CI ou un retour en arrière.
---

# Livrer

## Prêt à partir ?

Lance ce qui existe, dans cet ordre : format, lint, types, essais, build. Un script absent se signale, sans plus. Un échec s’affiche avec sa sortie et se corrige ; on ne le contourne pas.

Puis, pour une mise en ligne :

- [ ] Variables présentes chez l’hébergeur, aucune clé d’essai en ligne, aucune clé réelle en essai
- [ ] Migrations compatibles avec la version encore en service (`dev-code:base-de-donnees`)
- [ ] Sauvegarde automatique **et** restauration essayée une fois
- [ ] Alerte en cas d’erreur, adresse de santé qui vérifie la base
- [ ] Plafond de dépense chez l’hébergeur, la base et les services d’IA
- [ ] Domaine en HTTPS, courriel authentifié (SPF, DKIM, DMARC)
- [ ] Mentions légales, confidentialité, et vente s’il y a paiement
- [ ] Retour en arrière connu : quelle commande, combien de temps
- [ ] `dev-code:securiser` passé s’il y a des comptes ou de l’argent

Montre la liste avec son état, puis demande son oui. Mettre en ligne est à elle. Après : ouvre le site, fais le parcours principal, lis les journaux dix minutes.

## Choisir où

Le plus simple qui convient, et un seul fournisseur si possible. Site statique ou Next.js : un hébergeur qui déploie à chaque envoi Git. Serveur permanent, tâches longues, WebSocket : une plateforme de conteneurs. Un serveur nu seulement si quelqu’un le tiendra à jour. Vérifie le prix et les limites sur la page officielle le jour même, et donne la région des données.

## Revenir en arrière

Vercel : `vercel rollback`. Kubernetes : `kubectl rollout undo deployment/nom`. Ailleurs : redéploie la version précédente. La base ne revient pas avec le code, d’où les migrations compatibles. Une nouveauté risquée part derrière un réglage que l’on coupe.

## Docker

- Plusieurs étapes : dépendances, build, puis une image finale avec le strict nécessaire. Image de base en version longue durée, étiquette précise, jamais `latest`.
- Copie d’abord les fichiers de verrou, installe (`npm ci`), puis copie le code : le cache tient.
- `.dockerignore` : `.git`, `node_modules`, `.env`. Un secret passé en `ARG` ou `ENV` reste dans l’image : `RUN --mount=type=secret`.
- `USER` non administrateur, `HEALTHCHECK`, forme `["node", "serveur.js"]` pour recevoir l’arrêt.
- Compose sur ton poste : `depends_on` avec `condition: service_healthy`, volume nommé pour la base, port lié à `127.0.0.1`. `docker compose down -v` efface les données.
- Dans un conteneur, `localhost` est le conteneur ; le voisin s’appelle par son nom de service.
- Code peu sûr à essayer : système de fichiers en lecture seule, `cap_drop: [ALL]`, `no-new-privileges`, sans réseau.
- Une image Linux ne prouve rien pour Windows ou macOS.

## CI

Mêmes commandes que sur le poste. Verrou respecté, cache, durée maximum, annulation de l’ancien passage, `permissions: contents: read`. La mise en ligne attend le vert. Un essai instable se répare ; le relancer jusqu’au vert cache un bug.
