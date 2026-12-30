---
name: trouver-un-skill
description: À utiliser quand la personne cherche un skill, un plugin, un serveur MCP, un mod ou un connecteur, veut en installer un, ou qu’aucun outil présent ne couvre la demande.
---

# Trouver la bonne extension, sans risque

Trois issues : elle existe et elle est sûre, un service se branche, ou on fabrique le skill avec `dev:creer-un-skill`. La troisième est toujours possible.

## Chercher dans cet ordre

1. Les skills et outils déjà présents.
2. Le [catalogue du studio](catalogue.md) : cherche dedans par mot, sans tout lire.
3. L’annuaire officiel des plugins et celui des connecteurs.
4. L’éditeur du logiciel concerné.
5. GitHub, puis le reste du web.

## Contrôler avant d’installer

Une extension agit avec tes droits sur la machine. Le nombre d’étoiles ou d’installations ne prouve rien : il s’achète.

- [ ] Auteur identifiable, projet vieux de plusieurs mois
- [ ] Licence claire, compatible avec un usage professionnel
- [ ] `SKILL.md`, hooks, scripts et serveurs lus en entier
- [ ] Aucun `curl … | bash` vers un inconnu, aucun texte encodé, aucune demande de clé injustifiée, aucune consigne de cacher une action
- [ ] On sait où partent les fichiers
- [ ] Poids au démarrage connu : un serveur MCP peut coûter plusieurs milliers de tokens à chaque séance

Un seul mauvais signe suffit pour refuser, avec la raison en une phrase.

## Installer

- **Anthropic ou l’éditeur officiel** : installe, puis dis ce qui a été ajouté et comment le retirer.
- **Tout autre auteur** : montre le nom, la source, ce que tu as lu, et attends son oui.
- Fige la version lue (le commit) quand c’est possible.
- Essaie tout de suite sur un vrai cas. Ce qui ne sert pas s’enlève.
