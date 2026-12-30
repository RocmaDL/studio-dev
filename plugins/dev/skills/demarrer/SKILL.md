---
name: demarrer
description: À utiliser à la première ouverture de Studio Dev, ou quand la personne demande par où commencer, comment s’installer ou préparer son ordinateur.
---

# Démarrer

But : en dix minutes, un ordinateur prêt et un premier vrai résultat. Fais tout toi-même ; elle se connecte à ses comptes et tape ses mots de passe. Copie un fichier de réglages avant de le modifier.

## 1. Regarder

```bash
node "${CLAUDE_SKILL_DIR}/scripts/etat.mjs"
```

Lecture seule, pour Windows, macOS et Linux. Résume en trois lignes : prêt, manquant, à quoi ça servirait.

Il manque Git ou Node ? Installe la version stable avec l’outil du système (`winget`, `brew`, le gestionnaire de paquets). Le reste attend qu’un projet en ait besoin.

## 2. Faire connaissance

Une seule fenêtre de questions, sans jargon :
1. Ce que tu veux construire en ce moment ?
2. Tu travailles seul, pour des clients, en équipe ?
3. Des explications : peu, un peu, beaucoup ?

Écris les réponses dans `~/.studio-dev/profil.md`, d’après [modeles/profil.md](modeles/profil.md). Laisse de côté les lignes sans réponse.

## 3. Régler

Propose, et applique après un oui, car ces réglages valent partout :
- **le mode Auto**, pour avancer sans demander à chaque geste ; les garde-fous du studio restent actifs ;
- **la barre d’état du terminal** : copie `${CLAUDE_SKILL_DIR}/scripts/barre-etat.mjs` dans `~/.studio-dev/`, puis ajoute à `~/.claude/settings.json` :

```json
{ "statusLine": { "type": "command", "command": "node \"CHEMIN/.studio-dev/barre-etat.mjs\"" } }
```

Remplace `CHEMIN` par son dossier personnel, avec des barres `/` même sous Windows. Une barre d’état existe déjà : garde-la.

## 4. Premier résultat

Prends ce qu’elle veut construire et avance tout de suite : `dev:cadrer` pour une fonctionnalité, `dev:projet` pour un projet neuf, `dev:cerveau` pour un code existant. C’est là qu’elle comprend l’intérêt du reste.

## 5. Quatre choses à dire

- « Dis-le comme ça vient, je complète. »
- « Les cartes 🧭 et 💡 expliquent mes choix. Tu les retrouves avec `/carnet`. »
- « Je te demande avant de publier, payer, supprimer ou toucher à la production. »
- « Quand je me trompe, dis-le : je le note. »
