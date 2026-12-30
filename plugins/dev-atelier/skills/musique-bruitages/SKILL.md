---
name: musique-bruitages
description: À utiliser pour composer la musique ou les bruitages d’une vidéo, d’un jeu ou d’une interface, mixer une voix et une musique, ou régler un niveau sonore.
---

# Musique et bruitages

Tout est calculé, aucun fichier son extérieur : aucun droit à vérifier. Même entrée, même sortie.

```bash
P="${CLAUDE_SKILL_DIR}/../../outils/python.mjs"; S="${CLAUDE_SKILL_DIR}/scripts"
```

## Des sons pour un jeu ou une interface

```bash
node "$P" son "$S/bruitage.py" --liste
node "$P" son "$S/bruitage.py" saut pop succes --sortie sons --versions 3
```

Trois versions d’un son répété, tirées au hasard dans le jeu, évitent la lassitude. Baisse `--gain` pour un son fréquent. Un jeu dans le navigateur préfère l’OGG ou le MP3 : convertis avec ffmpeg.

## La bande son d’un film

```bash
node "$P" son "$S/mixage.py" vif --reperes sortie/film-reperes.json --voix voix --nom film --sortie sortie
```

`dev-atelier:video-presentation` écrit le fichier de repères. À la main :

```json
{ "duree": 64.8, "tempo": 100,
  "voix": [{ "debut": 1.0, "fin": 5.2, "fichier": "r1.wav" }],
  "reperes": [{ "t": 0, "type": "section", "nom": "intro", "intensite": 0.35 }, { "t": 7.2, "type": "whoosh", "duree": 0.9 }] }
```

- **section** change l’arrangement : `intro`, `tension`, `rupture`, `trajet` (avance), `trajet2` (avec mélodie), `pont` (respire), `final`, `fin`, avec `intensite` de 0 à 1. Toujours sur un début de mesure : 2,4 s à 100 battements par minute, 2,5 s à 96.
- **bruitages** : ceux de `--liste`, avec `duree`, `gain` en dB, `pan` de −1 à 1, et `force` pour `impact`.

| Style | Tempo | Caractère |
|---|---|---|
| `vif` | 100, ré majeur | électro-pop nerveuse |
| `pose` | 96, fa majeur | posée, piano électrique et cordes |

Pour un autre style, copie `scripts/musique.py` et ses voisins (`synthe.py` fait les sons, `fx.py` les bruitages) dans le projet, puis change tonique, tempo, accords et motifs d’un `Style(...)`. Deux films d’une même série gagnent à ne pas avoir la même musique.

## Doser

- Un bruitage par geste visible. Une série de `pop` : baisse de 4 à 8 dB.
- Un seul gros `impact` par scène.
- La musique perd 7 dB et les bruitages 5 dB pendant la voix : réglages en haut de `scripts/mixage.py`.

## Vérifier

La commande affiche le niveau moyen, à viser vers −14 LUFS pour les plateformes, et la crête, sous −1 dBTP. `<nom>-mix.json` signale un repère inconnu ou hors du film. Tu n’entends pas : tu mesures, puis tu fais écouter.

```bash
node "$P" son "$S/analyse.py" sortie/film-mix.wav --reperes sortie/film-reperes.json --png sortie/film-mix.png
```
