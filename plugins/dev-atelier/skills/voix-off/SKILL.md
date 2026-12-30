---
name: voix-off
description: À utiliser pour fabriquer une voix off ou une narration en français, écrire ses répliques, vérifier la prononciation ou caler une image sur un mot prononcé.
---

# Voix off

Tu livres un fichier son par réplique, sa durée, et l’instant de chaque mot. Tout se calcule sur l’ordinateur : aucun texte ne sort.

```bash
P="${CLAUDE_SKILL_DIR}/../../outils/python.mjs"; S="${CLAUDE_SKILL_DIR}/scripts"
```

## Quel moteur ?

| Moteur | Pour | Coût | Droits |
|---|---|---|---|
| `kokoro`, par défaut | presque tout : une voix de femme, nette, un peu sage | 1 Go sur le disque, environ une seconde de calcul par seconde de voix | modèle Apache 2.0, voix CC BY : créditer « voix SIWIS » |
| `chatterbox` | une voix plus vivante, ou reprendre une voix enregistrée | environ 10 Go, dix fois plus lent sans carte graphique | MIT ; filigrane inaudible ajouté au son |
| `omnivoice` | concevoir une voix d’après une description, usage privé | environ 10 Go | modèle CC BY-NC : **interdit** pour une publicité, un produit vendu ou un client |

## 1. Écrire les répliques

`repliques.json` : `{"r1": "Texte.", "r2": {"texte": "Texte.", "vitesse": 0.9}}`. Une réplique par scène.

- Une idée par phrase, des mots de tous les jours, neuf secondes au plus. Compte quinze caractères par seconde.
- Les nombres en toutes lettres : « cinquante, trente, vingt », pas « 50/30/20 ».
- Évite ce qui s’entend de deux façons. Une énumération rapide sort collée : mets des points à la place des virgules.
- Un nom propre mal dit s’écrit comme il se prononce, dans ce fichier seulement.
- Ne dis que ce que l’image montre, et n’invente rien sur le produit. Relis avec `dev-marche:convaincre` avant de calculer, s’il est installé.

## 2. Calculer

```bash
node "$P" voix "$S/voix.py" repliques.json voix
node "$P" chatterbox "$S/voix.py" repliques.json voix --moteur chatterbox --ref reference.wav
```

Le premier usage installe le moteur : annonce la taille avant. Lance en arrière-plan dès que c’est long. Une réplique déjà faite est gardée ; pour en refaire une, `--seulement r3`, avec `--vitesse 0.9` ou une autre `--graine` (kokoro n’a pas de graine : reformule).

## 3. Contrôler et caler

```bash
node "$P" voix "$S/mots.py" repliques.json voix
```

Le script réécoute chaque réplique, la compare au texte et écrit `voix/mots.json`, l’instant de chaque mot : l’image peut réagir sur « rouge » au moment où on l’entend. Sous 0,90 de ressemblance, regarde ce qui a été entendu. Le petit modèle écorche les noms propres : `--modele small`, ou `large-v3-turbo`, tranche. Tu n’entends pas : fais écouter une réplique à la personne avant de calculer tout un film.

## En série, sur une carte graphique

Dix répliques ou plus avec `chatterbox` : ouvre une machine avec `dev-atelier:colab`, envoie `scripts/voix_gpu.py`, `scripts/accord.py`, `repliques.json` et, si besoin, `reference.wav` et `reference.txt` dans `/content`, installe `chatterbox-tts "setuptools<81" faster-whisper soundfile`, puis lance `scripts/lancer_gpu.py`. Il fait six versions par réplique, les réécoute et garde la meilleure. Cherche `VOIX_PRETE` dans `/content/voix.log`, puis rapporte `/content/voix.zip`. Les textes partent alors chez Google : dis-le.

## Règles

- Jamais la voix d’une personne réelle sans son accord explicite, écrit si le film est public. Une voix trouvée en ligne n’est pas un accord.
- La voix de référence reste dans le dossier de la personne, jamais dans un dépôt public.
- Une voix de synthèse dans une publicité peut devoir être signalée : vérifie la règle de la plateforme.

Pour la musique et le niveau sonore : `dev-atelier:musique-bruitages`.
