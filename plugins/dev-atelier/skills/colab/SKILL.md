---
name: colab
description: À utiliser quand un calcul demande une carte graphique ou serait trop long sur l’ordinateur (voix en série, transcription, modèle d’IA), ou quand la personne parle de Colab, de GPU ou de T4.
---

# Google Colab depuis le terminal

Colab prête un ordinateur de Google, avec carte graphique, dans un onglet de navigateur. Ici l’onglet reste ouvert dans Chrome et tout le reste se fait du terminal, par un pont local. Il faut un compte Google ; l’offre gratuite suffit pour essayer, sans garantie d’obtenir une carte.

```bash
P="${CLAUDE_SKILL_DIR}/../../outils/python.mjs"; C="${CLAUDE_SKILL_DIR}/scripts/colab.py"
node "$P" colab "$C" etat
```

## Colab ou l’ordinateur ?

| Travail | Où |
|---|---|
| Modèle d’IA qui demande une carte graphique, série de voix, longue transcription | Colab |
| Moins de cinq minutes de calcul ici | ici : relier Colab prend déjà deux à trois minutes |
| Rendu vidéo, build | ici : Colab n’a souvent que deux cœurs, il soulage sans accélérer |

## Marche à suivre

1. **Pont**, en arrière-plan : `node "$P" colab "$C" pont`. Attends « PONT OUVERT ».
2. **Onglet** : `node "$P" colab "$C" adresse '<lien du notebook>'` donne l’adresse à ouvrir dans Chrome. La personne vérifie que c’est le bon compte et clique « Connect ». Le pont affiche « RELIÉ ».
3. **Machine** : dans la page, *Exécution > Modifier le type d’exécution > T4*, une fois par notebook. Contrôle avec `node "$P" colab "$C" lancer -c '!nvidia-smi -L'`.
4. **Envoyer, lancer, rapporter** :
   ```bash
   node "$P" colab "$C" envoyer colis.zip /content/colis.zip
   node "$P" colab "$C" lancer etape.py                         # rend la sortie, code 1 en cas d’échec
   node "$P" colab "$C" recevoir /content/retour.zip retour.zip # empreinte vérifiée
   ```
   Un gros fichier public se télécharge depuis Colab, pas d’ici.
5. **Éteindre** : *Exécution > Déconnecter et supprimer l’environnement d’exécution*. Le quota ou les unités payées partent tant que la machine est allumée, même sans calcul. Arrête ensuite le pont.

## Travail long

Une cellule qui tourne bloque les suivantes. Au-delà d’une minute, lance en fond et relis le journal :

```python
import subprocess
subprocess.Popen("bash /content/travail.sh > /content/journal.log 2>&1", shell=True, start_new_session=True)
```

puis `lancer -c '!tail -5 /content/journal.log'`. Le script finit par une ligne nette en cas de succès et par une autre en cas d’échec : un journal muet ne prouve rien. Efface l’ancien résultat et l’ancien journal avant de relancer. Essaie sur **un** élément, puis tout.

## Ce qui casse

| Symptôme | Cause et remède |
|---|---|
| L’onglet se détache aussitôt, le pont n’affiche rien | Chrome demande « Accéder à d’autres applis et services sur cet appareil » : la personne lit et décide |
| `Library libcublas.so.12 is not found` | installe `nvidia-cublas-cu12` et `nvidia-cudnn-cu12`, puis ajoute leurs dossiers `lib` à `LD_LIBRARY_PATH` |
| `CUDA driver version is insufficient` | `LD_LIBRARY_PATH` a été remplacé au lieu d’être complété |
| `unexpected keyword argument 'metadata_errors'` | faster-whisper et PyAV ne s’accordent pas : décode le son toi-même et donne le tableau à `transcribe` |
| « Un autre onglet est déjà relié » | ferme l’ancien, ou recharge-le sans la partie `#mcp…` |

Si le pont résiste : colle le code dans une cellule, dépose les fichiers par le panneau *Fichiers*, récupère le résultat avec `files.download()`.

## Limites

- Tout ce qui part sur Colab part chez Google. Jamais de secret, de fichier `.env` ni de donnée de client.
- Conditions d’utilisation, connexion au compte, achat d’unités : c’est la personne qui décide et qui clique.
- Le jeton du pont ne sort pas de l’ordinateur : ne le recopie ni dans une réponse, ni dans un fichier du projet.
