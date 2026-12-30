# Installer Studio Dev

Il faut un compte Claude payant ou une clé d’API, [Claude Code](https://code.claude.com/docs/fr/setup), [Git](https://git-scm.com/downloads) et [Node](https://nodejs.org) 20 ou plus. L’installeur vérifie les trois programmes et dit quoi faire s’il en manque un.

## Mac et Linux

Dans un terminal :

```bash
curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.sh | bash
```

Avec les packs jeux et atelier :

```bash
curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.sh | bash -s -- jeux atelier
```

## Windows

Dans PowerShell, sans droits d’administrateur :

```powershell
irm https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.ps1 | iex
```

Avec les packs jeux et atelier, écris d’abord `$env:STUDIO_DEV_PACKS = 'jeux atelier'`.

Tu préfères lire avant de lancer ? Bonne habitude : [installer.sh](../installer.sh) et [installer.ps1](../installer.ps1) font moins de cent lignes chacun.

## Depuis Claude Code, sans terminal

```
/plugin install dev-complet --marketplace RocmaDL/studio-dev
```

Node reste nécessaire : sans lui, ni garde-fous ni mémoire. Pour recevoir les mises à jour toutes seules, demande ensuite « Active les mises à jour du studio ».

## Ce que l’installeur change

- Il ajoute ce dépôt aux sources de plugins de Claude Code et installe les packs choisis.
- Il active leurs mises à jour automatiques dans `~/.claude/settings.json`, après en avoir fait une copie datée à côté.
- Il ne touche ni à tes projets, ni à tes autres extensions, ni au mode de permission.

## Mettre à jour, retirer

Les mises à jour arrivent au démarrage de Claude Code. Pour forcer, relance l’installeur.

Pour tout retirer :

```bash
claude plugin marketplace remove studio-dev
```

Ta mémoire reste dans `~/.studio-dev/` et dans le dossier `.studio-dev/` de chaque projet. Efface-les si tu n’en veux plus.

## Avec T3 Code ou un autre agent

Demande dans Claude Code : « Relie les skills du studio pour mes autres agents ». Ils apparaissent dans `~/.agents/skills`, sans remplacer ce qui s’y trouve. Un agent autre que Claude lit les skills, mais n’a ni garde-fous, ni mémoire automatique, ni panneaux.

## Ça ne marche pas

| Ce que tu vois | Quoi faire |
|---|---|
| « Il manque Node » alors qu’il est installé | ouvre un nouveau terminal : l’ancien ne le connaît pas encore |
| Un message « node » ou « hook » en erreur à chaque demande | Node n’est pas visible depuis l’application ; redémarre l’ordinateur, puis lance `node -v` |
| Pas de panneau ni de bandeau | mets Claude Code à jour ; dans un terminal, les panneaux sont plus discrets et `/visite` reste disponible |
| « settings.json est illisible » | une virgule ou un guillemet est en trop dans ce fichier ; demande à Claude de le réparer, puis relance |

Autre chose ? Ouvre une demande dans l’onglet **Issues** du dépôt, avec le message exact, sans clé ni mot de passe.

Ensuite : [tes premières demandes](premieres-demandes.md).
