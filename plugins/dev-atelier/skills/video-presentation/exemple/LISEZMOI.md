# Film d’exemple

« Carnet d’atelier » est une application inventée, réduite à une page (`app.html`). Le film dure une vingtaine de secondes et montre toute la chaîne : vrais écrans, voix, musique calée, montage.

| Fichier | Rôle |
|---|---|
| `app.html` | la fausse application filmée |
| `repliques.json` | ce que dit la voix |
| `tournage.mjs` | les captures : écrans, zones, points touchés |
| `film.html`, `film.js` | le film, calculé depuis le temps |
| `dessin.mjs` | l’autre façon : un film dessiné, sans navigateur |
| `horloge.mjs` | décale la date d’un serveur de démonstration : `HEURE_FILM=2026-12-10T11:40:00Z node --import ./horloge.mjs serveur.js` |
