"""Un bruitage seul, dans un fichier : pour un jeu ou une interface, plutôt que pour un film.

    bruitage.py pop saut succes --sortie sons [--versions 3] [--duree 0.4] [--gain -3] [--tonique 62]
    bruitage.py --liste

Écrit <type>.wav (48 kHz, stéréo, 24 bits), ou <type>-1.wav, <type>-2.wav… avec --versions. Les versions diffèrent un peu :
un son répété à l’identique lasse vite dans un jeu.
"""
import argparse
from pathlib import Path

import numpy as np

from fx import GENERATEURS, Contexte, son
from synthe import FS, ecrire_wav

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("types", nargs="*")
p.add_argument("--liste", action="store_true")
p.add_argument("--sortie", type=Path, default=Path("sons"))
p.add_argument("--versions", type=int, default=1)
p.add_argument("--duree", type=float)
p.add_argument("--gain", type=float, default=0.0)
p.add_argument("--tonique", type=int, default=62, help="note MIDI, pour accorder les sons à la musique")
a = p.parse_args()
if a.liste:
    print(" ".join(sorted(GENERATEURS)))
    raise SystemExit
inconnus = [t for t in a.types if t not in GENERATEURS]
if inconnus or not a.types:
    raise SystemExit(f"type inconnu : {', '.join(inconnus) or 'aucun'}. Connus : {' '.join(sorted(GENERATEURS))}")
a.sortie.mkdir(parents=True, exist_ok=True)
for t in a.types:
    for v in range(a.versions):
        # L’instant sert de graine : chaque version a la sienne.
        r = {"type": t, "t": v + 1, "gain": a.gain, **({"duree": a.duree} if a.duree else {})}
        x = son(r, Contexte(tonique=a.tonique))
        f = a.sortie / (f"{t}-{v + 1}.wav" if a.versions > 1 else f"{t}.wav")
        ecrire_wav(f, x)
        print(f"{f} : {len(x) / FS:.2f} s, crête {20 * np.log10(np.max(np.abs(x))):.1f} dBFS")
