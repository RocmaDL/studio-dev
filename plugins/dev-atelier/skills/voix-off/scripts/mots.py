"""Contrôle et calage de la voix : transcrit chaque réplique, compare au texte voulu, écrit l’instant de chaque mot.

    mots.py repliques.json dossier-voix [--modele base|small|large-v3-turbo]

Écrit <dossier>/mots.json : {"r01": [{"mot": "Bonjour,", "debut": 0.12, "fin": 0.55}, …]}, avec les mots du texte voulu ;
debut et fin valent null pour un mot que l’oreille n’a pas retrouvé.
Affiche la ressemblance de chaque réplique ; sous 0,90, écouter et refaire (voix.py --seulement r01 --graine 12).
Le petit modèle se trompe sur les noms propres : une différence n’est pas toujours une faute de la voix.
"""
import argparse, json, os
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

from accord import caler, ressemblance

p = argparse.ArgumentParser()
p.add_argument("repliques", type=Path); p.add_argument("dossier", type=Path)
p.add_argument("--modele", default="base")
a = p.parse_args()
rep = {k: (v["texte"] if isinstance(v, dict) else v) for k, v in json.loads(a.repliques.read_text("utf-8")).items()}
m = WhisperModel(a.modele, device="cpu", compute_type="int8", cpu_threads=max(1, (os.cpu_count() or 4) - 2))


def ouvrir(f, voulu=16000):
    """Lit le son sans passer par PyAV : ses versions récentes et faster-whisper ne s’accordent plus."""
    y, hz = sf.read(str(f), dtype="float32", always_2d=True)
    y = brut = y.mean(axis=1)
    n = round(len(y) * voulu / hz)
    spectre = np.zeros(n // 2 + 1, complex)
    lu = np.fft.rfft(y)[: len(spectre)]
    spectre[: len(lu)] = lu
    return (np.fft.irfft(spectre, n) * n / len(y)).astype(np.float32), brut, hz


sortie = {}
for cle, texte in rep.items():
    f = a.dossier / f"{cle}.wav"
    if not f.exists():
        continue
    son, y, hz = ouvrir(f)
    # Deux écoutes : sans aide pour juger la prononciation, puis avec le texte voulu pour situer les bons mots.
    segs, _ = m.transcribe(son, language="fr", beam_size=5)
    entendu = " ".join(s.text.strip() for s in segs)
    segs, _ = m.transcribe(son, language="fr", word_timestamps=True, initial_prompt=texte, beam_size=5)
    sortie[cle] = caler(texte, [w for s in segs for w in s.words], y, hz)
    r = ressemblance(texte, entendu)
    print(f"{cle} {r:.2f} {'' if r >= .9 else '← à écouter'}\n   entendu : {entendu}")
(a.dossier / "mots.json").write_text(json.dumps(sortie, ensure_ascii=False, indent=1), "utf-8")
