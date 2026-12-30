# dev-atelier

Montrer ce que tu as fait : un film avec voix, musique et bruitages, fabriqué sur ton ordinateur.

| Tu dis | Skill |
|---|---|
| « Fais une vidéo de présentation de mon appli » | `video-presentation` |
| « Ajoute une voix off » | `voix-off` |
| « Il me faut une musique », « un bruit de saut pour mon jeu » | `musique-bruitages` |
| « C’est trop long sur mon PC », « il faut une carte graphique » | `colab` |
| « Mon ordinateur rame quand tu travailles » | `pc-leger` |

## Ce qu’il te faut

- Node 20 et Python 3.10, ou plus récents.
- Pour un film : ffmpeg, et Chrome ou Edge.
- De la place : environ 1 Go pour la voix par défaut, 250 Mo pour la musique. Tout se range dans `~/.studio-dev/atelier/` ; supprime ce dossier pour récupérer la place.

## Droits

La musique et les bruitages sont calculés : ils sont à toi. La voix par défaut accepte l’usage commercial, en créditant « voix SIWIS ». Un des moteurs de voix proposés, OmniVoice, l’interdit : Claude te le dit avant de s’en servir.

## Installer

```
/plugin install dev-atelier --marketplace RocmaDL/studio-dev
```

Le noyau `dev` vient avec.
