# Étape 4 : plan de réalisation

**But :** deux packs à la carte. `dev-jeux` aide à concevoir, coder, régler et publier un jeu. `dev-atelier` fabrique vidéos, voix, musique et bruitages, et ménage l’ordinateur.
**Conception :** [2026-12-30-studio-dev.md](2026-12-30-studio-dev.md), sections 4 et 11.

## Contraintes
- Hors de `dev-complet` : ils servent moins souvent, et leur poids au démarrage n’est payé que par ceux qui les installent.
- Rien de personnel : ni compte, ni projet, ni chemin, ni enregistrement de voix dont l’origine n’est pas prouvée.
- Windows, Mac et Linux. Ce qui n’a pas pu être essayé sur un système se dit.
- Une licence se vérifie sur sa page. Un outil interdit d’usage commercial n’est jamais le choix par défaut.

## Contenu
| Pack | Élément | Rôle |
|---|---|---|
| `dev-atelier` | `video-presentation` | film calculé image par image, à partir de vrais écrans ou de dessins |
| | `voix-off` | répliques, voix, contrôle, instant des mots |
| | `musique-bruitages` | bande son synthétisée, bruitages à l’unité pour un jeu |
| | `colab` | calcul sur une carte graphique distante |
| | `pc-leger` | une commande lourde à la fois, alerte mémoire et disque |
| `dev-jeux` | `concevoir-un-jeu` | une phrase, une boucle, un prototype, une décision |
| | `godot` | code, contrôle, captures, serveur MCP, export |
| | `jeu-web` | jeu dans le navigateur |
| | `regler-un-jeu` | ressenti, difficulté, essais avec de vrais joueurs |
| | `publier-un-jeu` | itch.io, Steam, page de magasin |

## Tâches
- [x] 1. Scripts de l’atelier rendus portables, avec leurs essais
- [x] 2. Guides de l’atelier, film d’exemple
- [x] 3. Pack jeux et son contrôle Godot
- [x] 4. Épreuves : une vidéo avec voix et musique, un petit jeu Godot fait par une séance neuve
- [x] 5. Parité, installation, contrôle GitHub, démarrage mesuré
- [x] 6. Relecture par un autre modèle, bilan

## Bilan du 30/12/2026
- Dix skills, deux packs. 47 essais passent sous Linux, avec un vrai contrôle Godot. Sous Windows et Mac, seuls les essais Node tourneront, au prochain envoi.
- Démarrage : 859 tokens de plus avec les deux packs (35 437 puis 36 296, une mesure chacun). Rien pour qui ne les installe pas.
- Installation dans une configuration vierge : les sept plugins sont actifs.
- **Film d’exemple**, vingt secondes, de la capture au MP4 dans un environnement Python neuf : −14 LUFS, voix comprise à 99 % sous la musique par la transcription.
- **Épreuve jeu**, séance neuve, Sonnet, une phrase : un facteur en roller, jouable, en 93 s et 0,29 $. La séance n’avait pas pu y jouer ; le contrôle envoie maintenant de vraies touches et lit l’état du jeu. Rejoué ainsi : déplacement, morsure, défaite et reprise marchent. La livraison d’un colis n’a pas été rejouée.
- **Épreuve vidéo**, même méthode : premier essai arrêté par les autorisations et rangé dans un dossier temporaire. Le guide impose maintenant le dossier du projet, et `monter.mjs` accepte un film dessiné. Second essai avec des autorisations plus larges : MP4 de huit secondes avec voix et musique, en 155 s et 0,42 $.
- Le garde-fou de suppression s’est déclenché dans cette séance, pour un `rm -rf voix`.
- **Voix** : OmniVoice, moteur de l’ancien environnement, interdit l’usage commercial par son modèle. Kokoro le remplace par défaut ; Chatterbox reste pour une voix plus vivante.
- Deux pannes trouvées en installant à neuf : faster-whisper et PyAV ne s’accordent plus, Chatterbox demande `setuptools<81`. Corrigées.
- Relecture des dix guides par Gemini : onze remarques reprises.
- Pas encore vu : la qualité des voix à l’oreille, le pont Colab et la voix sur carte graphique depuis leur adaptation, le kit vidéo et la voix sous Windows et Mac, OmniVoice par le nouveau script, les skills `jeu-web`, `regler-un-jeu` et `publier-un-jeu` en séance, le serveur MCP Godot installé par le guide.
