---
name: alleger
description: À utiliser quand Claude est lent, oublie, consomme trop ou atteint ses limites, ou pour savoir ce qui pèse au démarrage (plugins, skills, connecteurs MCP).
---

# Alléger

Tout ce qui est chargé au démarrage est relu à chaque message. L’alléger rend Claude plus rapide, moins cher et plus attentif.

## Mesurer

```bash
node "${CLAUDE_SKILL_DIR}/scripts/peser.mjs"
```

Le script lit la configuration sans rien écrire ni afficher de secret. Il classe les plugins et les skills par poids estimé (un token pour quatre caractères environ). Les serveurs MCP sont listés sans poids, car seul Claude Code le connaît : `/context` donne la mesure réelle.

Où sont partis les tokens, par jour, modèle et projet :

```bash
node "${CLAUDE_SKILL_DIR}/scripts/depenses.mjs" 7
```

Change le nombre de jours, ajoute `--csv` pour un tableur.

## Proposer

Un tableau de cinq lignes au plus, la plus lourde en premier : ce qui pèse, à quoi ça sert, dernière utilisation si tu la connais, ce qu’on perd en le coupant.

- Un connecteur inutile dans ce projet se coupe pour ce projet, pas partout.
- Un connecteur qui refait ce qu’une commande installée fait déjà (`gh`, `git`, `npm`) part en premier. Même consigne écrite dans un skill et dans `CLAUDE.md` : une seule reste.
- Un `CLAUDE.md` se relit avec ceux des sous-dossiers et `CLAUDE.local.md`. Chaque ligne : vraie aujourd’hui ? utile à chaque fois ? introuvable dans le code ? Montre le changement avant de l’écrire.
- Un plugin se désactive ; on ne le désinstalle pas avant une semaine sans manque.
- Un `CLAUDE.md` long : garde ce que le code ne montre pas, déplace le détail dans un fichier cité, supprime ce que Claude fait déjà seul.

Montre la liste, coupe après son accord, puis mesure de nouveau et donne les deux chiffres.

## Pendant le travail

- `/compact` entre deux étapes, avec ce qu’il faut garder (« garde le plan et l’erreur en cours »), jamais au milieu d’une modification. Le plan est d’abord dans un fichier.
- Elle veut des réponses plus courtes ou plus fouillées : tiens ce niveau jusqu’à nouvel ordre, puis note-le avec dev:apprendre.
- Une tâche nouvelle sans lien : une nouvelle conversation, après une note dans `.studio-dev/suivi.md`.
- Une recherche large ou un long journal : un agent, qui ne rend que la conclusion.
- Chercher avant d’ouvrir un gros fichier, et n’en lire que la partie utile.
