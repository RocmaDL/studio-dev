---
name: creer-un-skill
description: À utiliser quand la même méthode revient pour la troisième fois, quand la personne veut l’apprendre à Claude, ou pour corriger un skill personnel.
---

# Créer un skill

Un skill est une fiche que Claude relit quand la situation se présente. Il se justifie si la tâche revient et si Claude, sans lui, se trompe toujours au même endroit.

## 1. Vérifier qu’il le faut

- Un skill voisin existe : complète-le. Deux fiches proches se gênent.
- Une ligne suffit : `dev:apprendre`.
- La règle doit s’appliquer à chaque fois sans exception : un hook, pas un skill.

## 2. Montrer l’avant

Fais faire la tâche à un agent neuf, **sans** fiche, sur un cas réel. Écris d’abord ce que tu attends, puis note ce qui manque. La fiche ne corrigera que cela.

## 3. Écrire

`~/.claude/skills/<nom>/SKILL.md` pour partout, `.claude/skills/<nom>/SKILL.md` pour un seul projet.

```markdown
---
name: nom-avec-tirets
description: À utiliser quand [situations, avec les mots réellement employés].
---

# Titre
Le résultat attendu, en une phrase.
```

- La description dit **quand**, pas comment, en 200 caractères au plus : elle est chargée à chaque séance.
- Donne le but, le critère de réussite et la raison des règles. Laisse le jugement faire le reste : une liste d’étapes figées casse au premier cas imprévu.
- Pas de majuscules pour insister. Un exemple vaut mieux qu’un adjectif.
- Une mise en forme s’obtient par un modèle à suivre, pas par une interdiction ; un oubli, par un champ à remplir.
- 150 lignes au plus. Le détail va dans `references/`, cité par un lien, ouvert au besoin.
- Un calcul ou un contrôle répété devient un script dans `scripts/`, lancé par son interpréteur (`node scripts/x.mjs`), car le droit d’exécution se perd à la copie.
- Aucun secret, aucune donnée de client.

## 4. Essayer

Relance un agent neuf avec la fiche, sur le même cas puis sur un autre. Compare avec l’avant, point par point. Moins bien ou pareil : corrige une fois, sinon abandonne la fiche.

## 5. Ranger

Donne la phrase qui le déclenche. Si `~/.agents/skills` existe, lie le dossier dedans pour que les autres outils le trouvent.
