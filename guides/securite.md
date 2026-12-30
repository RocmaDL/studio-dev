# Garder la main

Claude travaille vite et se trompe parfois. Voici ce qui te protège, et ce qui dépend de toi.

## Ce que le studio surveille

Il refuse une clé secrète écrite dans le code, un paquet qui n’existe pas et un commit dont le `lint` ou le `build` échoue. Il demande ton accord avant une commande qui efface des fichiers, une base ou l’historique. Le détail est dans le [README](../README.md#les-garde-fous).

Ces protections rattrapent des étourderies. Une commande tournée autrement peut passer au travers. Elles ne remplacent ni une sauvegarde, ni un audit de sécurité avant d’ouvrir un service à de vrais clients.

## Ce que tu fais toi-même

- **Mots de passe, codes et cartes** : tape-les dans le site concerné, jamais dans la conversation.
- **Les clés d’accès** : range-les dans le fichier `.env` du projet, que Git ignore. Une clé partie sur GitHub est perdue : révoque-la, même si tu effaces le commit.
- **Les vrais paiements** : reste en mode test jusqu’au bout, puis passe en réel de ta main.
- **La base des vrais clients** : Claude travaille sur une copie ou une base d’essai.
- **Les sauvegardes** : un projet qui n’existe que sur ton ordinateur n’est pas sauvegardé. Envoie-le sur un dépôt privé.

## Le mode de permission

Sous la zone de message, un sélecteur règle l’autonomie de Claude.

- **Auto** : il avance d’une traite, et un contrôle relit ses actions. C’est le bon choix au quotidien.
- **Manual** : il demande avant presque chaque geste. À prendre dans un dossier sensible.
- **Bypass permissions** : presque plus aucune question. À éviter sur ton ordinateur.

## Avant d’ajouter une extension

Une extension agit avec tes droits. Son nombre d’étoiles ne prouve rien. Dis : « Contrôle cette extension avant que je l’installe. » Le [catalogue](../CATALOGUE.md) en liste une quarantaine, avec ce qu’il faut savoir sur chacune.

## Un doute ?

Appuie sur Échap, ou sur le bouton d’arrêt. Puis demande : « Qu’est-ce que tu as changé ? » Si le projet est sous Git, Claude peut revenir à la version d’avant.
