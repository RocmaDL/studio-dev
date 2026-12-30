# Essais d’abord

**Projet entier** : `docs/tests.md`. **Fonctionnalité** : `docs/features/<nom-court>/tests.md`.

Transforme chaque critère du PRD en essai, au bon niveau : règle métier en unitaire, API et données en intégration, un essai de bout en bout par parcours principal. Vérifie ce que voit l’utilisateur, pas le détail interne : un essai collé au code casse à chaque nettoyage.

Installe l’outil retenu, avec une seule commande pour tout lancer. Écris les essais de la première version et vois-les échouer pour la bonne raison : fonction absente, pas faute de frappe.

## Modèle

```markdown
# Essais : <nom>
Lié à : prd.md, parcours.md · Commande : `npm test`

| Critère | Essai | Fichier | État |
|---|---|---|---|
| … | … | … | rouge |
```
