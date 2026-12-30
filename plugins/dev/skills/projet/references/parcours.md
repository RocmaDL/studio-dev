# Parcours

**Projet entier** : `docs/parcours.md`. **Fonctionnalité** : `docs/features/<nom-court>/parcours.md`.

Pour chaque fonction indispensable, écris le chemin le plus court : entrée, écrans, résultat. Ajoute ce qui compte vraiment : erreur, annulation, première visite, droits insuffisants, réseau coupé. Au-delà de quatre étapes pour un geste fréquent, propose plus court.

Vérifie que chaque écran sert à un parcours, et que chaque parcours n’utilise que des écrans prévus.

## Modèle

```markdown
# Parcours : <nom>
Lié à : prd.md · Date : <date>

## <Fonction>
Entrée : … · Résultat : … · Étapes : N

    flowchart LR
      A[Accueil] --> B[…]

Cas particuliers : …
```
