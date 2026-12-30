# Technique et ADR

**Projet entier** : `docs/adr/0001-<decision>.md`, numérotés. **Fonctionnalité** : `docs/features/<nom-court>/adr.md`.

Lis les ADR existants : on ne revient pas sur une décision sans le dire. Tranche toi-même le langage, le cadre, les données, la connexion, l’hébergement et les services. Vérifie la documentation actuelle (`dev:recherche`). Préfère une pile répandue et le moins de services possible : chaque service ajoute une facture, une panne et un compte.

Une carte 🧭 par choix qui compte. Un ADR seulement pour une décision coûteuse à changer.

Regarde aussi le coût à dix, mille et cent mille utilisateurs, et ce qui se passe si une clé fuit ou si un service ferme.

## Modèle

```markdown
# ADR 0001 : <décision>
Statut : acceptée · Date : <date>

## Contexte
## Options envisagées
## Décision
## Conséquences : ce que ça facilite, ce que ça coûte
## On reviendra dessus si…
```
