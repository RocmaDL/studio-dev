# Déploiement

**Projet entier** : `docs/deploiement.md`. **Fonctionnalité** : `docs/features/<nom-court>/deploiement.md`.

Ici, on décide et on écrit. La mise en ligne vient plus tard, avec son oui.

- **Hébergement** : une recommandation, avec le prix lu sur la page tarifaire (lien, date) et le plafond de dépense à régler.
- **Secrets** : les noms des variables et l’endroit où elles vivent, jamais leurs valeurs.
- **Automatisation** : lint, build et essais à chaque envoi.
- **Filet** : sauvegarde de la base, retour à la version d’avant, alerte en cas d’erreur. Un retour arrière jamais essayé n’existe pas.

## Modèle

```markdown
# Déploiement : <nom>
Lié à : ADR · Date : <date>

## Environnements
## Hébergement et prix
## Installation en local
## Variables d’environnement
## Automatisation
## Domaine, sauvegardes, journaux, retour arrière
```
