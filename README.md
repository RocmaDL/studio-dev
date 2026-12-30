# Studio Dev

Un environnement [Claude Code](https://code.claude.com) pour créer des SaaS, des sites et des jeux quand on débute : Claude tient le rôle du développeur senior, choisit, explique en deux phrases et évite les erreurs connues des agents de code. Tout est en français.

## Ce que fait le noyau

- **Il avance sans interrogatoire.** Tu dis ton idée comme elle vient, Claude complète, choisit la technique et montre son choix.
- **Il explique en passant.** De petites cartes, jamais d’exercice :
  > 💡 **Index** : j’en ai mis un sur `email`. Sans lui, la base relit toute la table à chaque connexion. *Coût : des écritures un peu plus lentes.*
- **Il se souvient.** Décisions, pièges et prochaine étape restent dans ton projet, en fichiers texte que tu peux lire.
- **Il se surveille.** Des garde-fous refusent une clé secrète dans le code ou un paquet qui n’existe pas, et demandent avant une commande qui détruit.
- **Il montre où tu en es.** Un bandeau suit les étapes du projet, un panneau montre les agents au travail, un carnet garde les notions vues.

## Installer

Il faut [Claude Code](https://code.claude.com/docs/fr/setup), [Git](https://git-scm.com/downloads) et [Node](https://nodejs.org) 20 ou plus.

Mac et Linux :

```bash
curl -fsSL https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.sh | bash
```

Windows, dans PowerShell :

```powershell
irm https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.ps1 | iex
```

Puis ouvre Claude Code dans un dossier de projet et dis : « Aide-moi à démarrer ». Une visite en six étapes s’ouvre la première fois. Autres façons de faire, packs à la carte, retrait : [guide d’installation](guides/installer.md).

## Pour commencer

- [Tes premières demandes](guides/premieres-demandes.md) : des phrases à dire telles quelles.
- [Garder la main](guides/securite.md) : ce que le studio surveille, et ce qui dépend de toi.
- [Le catalogue](CATALOGUE.md) : les extensions d’autres auteurs qui valent le détour.

## Les packs

| Pack | Ce qu’il apporte |
|---|---|
| [`dev`](plugins/dev/README.md) | le noyau : méthode, mémoire, garde-fous, panneaux |
| [`dev-code`](plugins/dev-code/README.md) | déboguer, tester, sécuriser, bases de données, Git, mise en ligne |
| [`dev-interface`](plugins/dev-interface/README.md) | concevoir, styler, animer, accessibilité, critique |
| [`dev-marche`](plugins/dev-marche/README.md) | idées, étude de marché, prix, textes de vente, lancement |
| [`dev-complet`](plugins/dev-complet/README.md) | le noyau et les trois packs ci-dessus, en une installation |

À la carte, parce qu’ils servent moins souvent :

| Pack | Ce qu’il apporte |
|---|---|
| [`dev-jeux`](plugins/dev-jeux/README.md) | imaginer, coder, régler et publier un jeu, avec Godot ou dans le navigateur |
| [`dev-atelier`](plugins/dev-atelier/README.md) | vidéos de présentation, voix off, musique et bruitages, gros calculs |

## Les garde-fous

| Situation | Effet |
|---|---|
| Clé d’accès dans le code ou un commit | refuse |
| Paquet npm ou PyPI introuvable | refuse |
| `lint` ou `build` en échec avant un commit | refuse |
| Commande qui efface des fichiers, une base ou l’historique | demande |
| Essai supprimé, ignoré ou vidé ; contrôle affaibli | demande |
| « C’est fini » sans contrôle lancé | renvoie Claude au travail, deux fois au plus |
| Erreur avalée, table ouverte à tous, requête dangereuse | signale à Claude |

Chacun se coupe dans les options du plugin. Ils rattrapent des étourderies ; ils ne remplacent ni un audit de sécurité, ni une sauvegarde.

## Tes données

Rien ne part vers ce projet. La mémoire reste sur ton ordinateur : `~/.studio-dev/` pour toi, `.studio-dev/` dans chaque projet, ignoré par Git. Un seul contrôle va sur internet : il envoie le nom d’un paquet au registre public npm ou PyPI pour savoir s’il existe. Le pack atelier télécharge ses outils et ses modèles au premier usage, et calcule sur ton ordinateur, sauf si tu choisis Colab.

## Licence

[MIT](LICENSE). Les travaux dont ce projet s’inspire sont cités dans [CREDITS.md](CREDITS.md). Pour l’entretien : [MAINTENIR.md](MAINTENIR.md). Les choix de départ : [conception](docs/conception/2026-12-30-studio-dev.md).
