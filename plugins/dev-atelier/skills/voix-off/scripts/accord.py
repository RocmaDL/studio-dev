"""Compare ce qu’on voulait dire et ce qu’on entend, lettre à lettre. Sert à mots.py et à voix_gpu.py."""
import difflib, re, unicodedata

import numpy as np

# La transcription écrit les nombres en chiffres : « 25 pièces » pour « Vingt-cinq pièces ».
CHIFFRES = dict(zip("0 1 2 3 4 5 6 7 8 9 10 15 20 25 30 40 50 100".split(), "zero un deux trois quatre cinq six sept huit neuf dix quinze vingt vingtcinq trente quarante cinquante cent".split()))


def plat(t):
    t = re.sub(r"\d+", lambda m: CHIFFRES.get(m[0], m[0]), t.lower().replace("œ", "oe"))
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode())


def ressemblance(voulu, entendu):
    """De 0 à 1. Lettre à lettre : « oublie » pour « oubli » est une faute d’orthographe, pas de prononciation."""
    return difflib.SequenceMatcher(None, plat(voulu), plat(entendu), autojunk=False).ratio()


def caler(texte, entendus, y, hz):
    """L’instant de chaque mot du texte voulu. La transcription écrit « 30 » pour « Trente » et coupe « c’est » en deux : on
    recolle donc lettre à lettre. Un début tombé dans un silence avance jusqu’au son."""
    lettres = [(c, w) for w in entendus for c in plat(w.word)]
    voulus = [(m, plat(m)) for m in texte.split() if plat(m)]
    suite = "".join(p for _, p in voulus)
    accord = difflib.SequenceMatcher(None, suite, "".join(c for c, _ in lettres), autojunk=False)
    paire = {b.a + k: lettres[b.b + k][1] for b in accord.get_matching_blocks() for k in range(b.size)}
    pas = int(0.01 * hz)
    force = np.array([np.sqrt(np.mean(y[i:i + pas] ** 2)) for i in range(0, len(y), pas)])
    seuil, sortie, k = 0.04 * force.max(), [], 0
    for mot, p in voulus:
        trouves = [paire[i] for i in range(k, k + len(p)) if i in paire]
        k += len(p)
        if not trouves:
            sortie.append({"mot": mot, "debut": None, "fin": None})
            continue
        debut, fin = trouves[0].start, trouves[-1].end
        i, limite = int(debut * 100), min(len(force), int(fin * 100))
        while i < limite and force[i] < seuil:
            i += 1
        sortie.append({"mot": mot, "debut": round(i / 100 if i < limite else debut, 2), "fin": round(fin, 2)})
    return sortie
