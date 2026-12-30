---
name: godot
description: À utiliser pour coder, corriger, contrôler, capturer ou exporter un jeu Godot 4, écrire du GDScript, ou brancher Claude sur l’éditeur Godot.
---

# Godot 4

Lis d’abord la version dans `project.godot` (`config/features`) et `godot --version`. Ta mémoire mélange Godot 3 et 4 : dans le doute, cherche dans la documentation de cette version.

## Contrôler, après chaque lot de changements

```bash
node "${CLAUDE_SKILL_DIR}/scripts/verifier.mjs" . --capture .godot/vue.png --secondes 3
```

Le script importe, charge chaque script et chaque scène, joue quelques secondes et photographie l’écran. `GODOT_PATH` indique l’exécutable s’il n’est pas trouvé. `--scene res://niveau.tscn` vise une scène précise. Il exécute le code du projet : seulement sur un projet de confiance.

**Joue avant de dire que c’est jouable.** Envoie de vraies touches et lis l’état avant et après chaque geste :

```bash
node "${CLAUDE_SKILL_DIR}/scripts/verifier.mjs" . --touches "Right:1.5,:0.3,Space:0.1" --lire score,vies --capture .godot/vue.png
```

Prouve au moins un gain, un échec et une reprise. Si le hasard gêne, donne au jeu une graine fixe pour l’essai. Cela prouve que les règles marchent, pas que c’est amusant.

**Regarde l’image.** « Aucune erreur » veut dire que ça tourne, pas que ça se voit : personnage hors champ, texte minuscule, écran noir. `--headless` ne dessine rien : il sert aux essais, jamais aux captures. Capture depuis la vraie caméra du joueur.

## Écrire du GDScript

- **Types partout** : `var vitesse: float = 300.0`, `func sauter(force: float) -> void:`. Les erreurs sortent avant de jouer.
- **Des scènes petites et autonomes.** Un parent appelle ses enfants ; un enfant prévient par un signal.
- **Déplacement et physique dans `_physics_process`**, multipliés par `delta` ; `move_and_slide()` s’en charge déjà pour `velocity`.
- **Réglages en `@export`**, pour que la personne les change dans l’éditeur sans toucher au code.
- Un autoload pour ce qui vit entre les scènes (score, sauvegarde, son), pas pour tout.

| Godot 3, à ne plus écrire | Godot 4 |
|---|---|
| `yield(x, "signal")` | `await x.signal` |
| `export var`, `onready var` | `@export var`, `@onready var` |
| `setget` | `var x: int: set = definir_x` |
| nœud `Tween` | `create_tween()` |
| `connect("pressed", self, "f")` | `bouton.pressed.connect(f)` |
| `KinematicBody2D` | `CharacterBody2D` |
| `instance()` | `instantiate()` |

## Toucher aux fichiers

- `.tscn` et `.tres` sont du texte : lis avant de modifier, un petit changement à la fois, puis contrôle. N’invente ni ne recopie un `uid://` : Godot les attribue.
- Les fichiers `.import` et `.uid` vont dans git ; le dossier `.godot/`, jamais.
- Déplace un fichier dans l’éditeur plutôt qu’à la main : les références suivent. Ferme l’éditeur, ou recharge le projet, avant de modifier une scène ouverte.

## Essais automatiques

Teste les règles (score, dégâts, sauvegarde), pas l’affichage. GUT 9 est la branche pour Godot 4 :

```bash
godot --headless -s addons/gut/gut_cmdln.gd -gdir=res://tests -gexit
```

## Fluidité

Mesure avant de toucher : images par seconde, appels de dessin et triangles dans *Débogueur > Moniteurs*, sur la machine la plus faible visée. Écris l’objectif (« 60 images par seconde sur ce portable »), change **une** chose, mesure encore. Pistes habituelles : objets répétés en `MultiMeshInstance3D`, ombres et lumières moins nombreuses, réserve de balles réutilisées, shaders préparés pendant le chargement.

## Brancher Claude sur Godot

Le serveur `godot-mcp-runtime` (MIT, Godot 4.5 ou plus, Node 20 ou plus) laisse Claude lancer le jeu, cliquer dedans et photographier. Utile quand il faut **jouer** pour comprendre un défaut ; inutile pour écrire du code. Il fait tourner le code du projet avec les droits de la personne et ajoute un pont temporaire au projet : dis-le, et installe-le seulement avec son accord, dans ce projet :

```bash
claude mcp add --scope project godot --env GODOT_PATH=/chemin/vers/godot -- npx -y godot-mcp-runtime
```

Enlève `--env` si `godot` se lance déjà par son nom : ce chemin ne vaut que sur son ordinateur. Sous Windows, écris-le avec des `/`. Il faut ouvrir une nouvelle séance ensuite. Sans lui, le script de contrôle suffit à la plupart des tâches.

## Exporter

Les modèles d’export de la **même** version que l’éditeur doivent être installés (*Éditeur > Gérer les modèles d’exportation*).

```bash
godot --headless --path . --export-release "Web" export/web/index.html
```

Le nom entre guillemets est celui du préréglage dans `export_presets.cfg`. Lance toujours le fichier exporté : il peut échouer là où l’éditeur réussit. Un mot de passe de signature ne va jamais dans git.

**Pour le navigateur** : rendu *Compatibility*, sans fils d’exécution pour marcher sur la plupart des hébergeurs, pas de C#. Le son attend un premier clic. Safari est le plus capricieux : essaie-le. Une fonction passée à `JavaScriptBridge.create_callback` reçoit un seul `Array` ; garde le retour dans une variable membre, sinon il disparaît. Entoure ce code de `if OS.has_feature("web"):`. Fais compresser `.wasm` et `.pck` par l’hébergeur.
