# dev-jeux

De l’idée griffonnée au jeu en ligne. Claude code et règle ; toi, tu joues et tu dis ce que tu ressens.

| Tu dis | Skill |
|---|---|
| « J’ai une idée de jeu », « on fait quoi comme moteur ? » | `concevoir-un-jeu` |
| « Mon jeu Godot plante », « ajoute un ennemi » | `godot` |
| « Un petit jeu dans le navigateur » | `jeu-web` |
| « C’est mou », « c’est trop dur », « fais-le tester » | `regler-un-jeu` |
| « Je le mets sur itch », « et Steam ? » | `publier-un-jeu` |

Un script contrôle un projet Godot sans ouvrir l’éditeur : il charge chaque script et chaque scène, joue quelques secondes et photographie l’écran.

## Ce que ce pack ne fait pas

Il ne dit pas si ton jeu est amusant : seuls des joueurs le savent. Il n’ouvre pas de compte, ne paie rien et ne publie rien à ta place.

## Installer

```
/plugin install dev-jeux --marketplace RocmaDL/studio-dev
```

Le noyau `dev` vient avec. Pour Godot, il faut [Godot](https://godotengine.org) 4 ; pour le web, rien de plus que Node.
