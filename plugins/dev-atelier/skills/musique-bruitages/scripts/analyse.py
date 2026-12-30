"""Mesures objectives d'un fichier audio (on ne peut pas écouter : on mesure).

    analyse.py fichier.wav [--reperes reperes.json] [--bpm 100] [--png sortie.png]

Imprime un JSON : niveau intégré (ITU-R BS.1770-4), crête vraie (suréchantillonnage ×4),
échantillons écrêtés, composante continue, corrélation stéréo, énergie par bande et par section,
écart entre les attaques et les repères, alignement de la grosse caisse sur la grille.
Avec --png : spectrogramme (échelle de fréquence logarithmique) avec sections et repères,
écrit avec zlib et struct seulement.
"""
from __future__ import annotations

import argparse
import json
import struct
import sys
import zlib
from pathlib import Path

import numpy as np
from scipy import signal

sys.path.insert(0, str(Path(__file__).resolve().parent))
from synthe import FS, lire_wav  # noqa: E402

# ---------------------------------------------------------------- BS.1770-4

def k_ponderation(fs: int = FS) -> np.ndarray:
    """Filtre de pondération K (plateau aigu puis passe-haut RLB), pour toute fréquence d'échantillonnage.

    Paramètres analogiques équivalents aux coefficients 48 kHz publiés dans BS.1770-4.
    """
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    K = np.tan(np.pi * fc / fs)
    Vh = 10 ** (G / 20)
    Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    plateau = np.array([[(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0,
                         1.0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]])
    w0 = 2 * np.pi * 38.13547087602444 / fs
    alpha = np.sin(w0) / (2 * 0.5003270373238773)
    a = np.array([1 + alpha, -2 * np.cos(w0), 1 - alpha])
    rlb = np.concatenate([[1.0, -2.0, 1.0], a / a[0]])[None, :]
    return np.vstack([plateau, rlb])


def _blocs_ms(x: np.ndarray, fs: int) -> np.ndarray:
    """Puissance moyenne par canal de chaque bloc de 400 ms (recouvrement 75 %)."""
    y = signal.sosfilt(k_ponderation(fs), x, axis=0)
    n_bloc, pas = int(0.4 * fs), int(0.1 * fs)
    if len(y) < n_bloc:
        return np.zeros((0, y.shape[1]))
    cs = np.concatenate([np.zeros((1, y.shape[1])), np.cumsum(y ** 2, axis=0)])
    debuts = np.arange(0, len(y) - n_bloc + 1, pas)
    return (cs[debuts + n_bloc] - cs[debuts]) / n_bloc


def niveau_integre(x: np.ndarray, fs: int = FS) -> float:
    """Niveau intégré en LUFS : porte absolue −70 LUFS puis porte relative −10 LU."""
    x = x if x.ndim == 2 else x[:, None]
    z = _blocs_ms(x, fs)
    if len(z) == 0:
        return float("-inf")
    l = -0.691 + 10 * np.log10(np.maximum(z.sum(axis=1), 1e-30))
    garde = l > -70.0
    if not garde.any():
        return float("-inf")
    rel = -0.691 + 10 * np.log10(z[garde].mean(axis=0).sum()) - 10.0
    garde &= l > rel
    return float(-0.691 + 10 * np.log10(z[garde].mean(axis=0).sum()))


def niveau_court_terme(x: np.ndarray, fs: int = FS) -> np.ndarray:
    """Niveau à court terme (fenêtre de 3 s, pas de 100 ms)."""
    x = x if x.ndim == 2 else x[:, None]
    y = signal.sosfilt(k_ponderation(fs), x, axis=0)
    n, pas = 3 * fs, fs // 10
    cs = np.concatenate([np.zeros((1, y.shape[1])), np.cumsum(y ** 2, axis=0)])
    d = np.arange(0, max(1, len(y) - n + 1), pas)
    fin = np.minimum(d + n, len(y))
    return -0.691 + 10 * np.log10(np.maximum(((cs[fin] - cs[d]) / n).sum(axis=1), 1e-30))


def crete_vraie(x: np.ndarray, sur: int = 4) -> float:
    """Crête vraie en dBTP : suréchantillonnage ×4 (filtre polyphase), maximum absolu."""
    x = x if x.ndim == 2 else x[:, None]
    m = 0.0
    for c in range(x.shape[1]):
        m = max(m, float(np.max(np.abs(signal.resample_poly(x[:, c], sur, 1)))))
    return float(20 * np.log10(max(m, 1e-12)))


def crete_vraie_par_echantillon(x: np.ndarray, sur: int = 4) -> np.ndarray:
    """Crête suréchantillonnée ramenée à chaque échantillon (max des sur valeurs voisines), max des canaux."""
    x = x if x.ndim == 2 else x[:, None]
    env = np.zeros(len(x))
    for c in range(x.shape[1]):
        u = np.abs(signal.resample_poly(x[:, c], sur, 1))[: len(x) * sur]
        env = np.maximum(env, u.reshape(len(x), sur).max(axis=1))
    return np.maximum(env, np.abs(x).max(axis=1))


# ---------------------------------------------------------------- autres mesures

BANDES = {"grave <60": (20, 60), "bas 60-250": (60, 250), "bas-medium 250-2k": (250, 2000),
          "haut-medium 2k-6k": (2000, 6000), "aigu >6k": (6000, 20000)}


def energie_bandes(x: np.ndarray, fs: int = FS) -> dict:
    """Part d'énergie (dB relatifs au total) par bande, spectre moyen de Welch."""
    m = x.mean(axis=1) if x.ndim == 2 else x
    f, p = signal.welch(m, fs, nperseg=8192)
    total = p.sum() + 1e-30
    return {nom: round(float(10 * np.log10(p[(f >= a) & (f < b)].sum() / total + 1e-30)), 1)
            for nom, (a, b) in BANDES.items()}


def correlation(x: np.ndarray) -> float:
    if x.ndim != 2 or x.shape[1] < 2:
        return 1.0
    a, b = x[:, 0] - x[:, 0].mean(), x[:, 1] - x[:, 1].mean()
    return float(np.sum(a * b) / (np.sqrt(np.sum(a * a) * np.sum(b * b)) + 1e-30))


def rms_db(x: np.ndarray) -> float:
    return float(10 * np.log10(np.mean(x ** 2) + 1e-30))


def sections_de(reperes: dict) -> list:
    secs = [r for r in reperes.get("reperes", []) if r.get("type") == "section"]
    duree = float(reperes.get("duree", 0))
    out = []
    for i, s in enumerate(secs):
        fin = secs[i + 1]["t"] if i + 1 < len(secs) else duree
        out.append({"nom": s.get("nom", "?"), "debut": s["t"], "fin": fin})
    return out


def energie_sections(x: np.ndarray, sections: list, fs: int = FS) -> list:
    res = []
    for s in sections:
        a, b = int(s["debut"] * fs), int(s["fin"] * fs)
        seg = x[a:b]
        res.append({**s, "rms_db": round(rms_db(seg), 1) if len(seg) else None,
                    "niveau_lufs": round(niveau_integre(seg, fs), 1) if len(seg) > 0.5 * fs else None})
    return res



def _energie_ms(m: np.ndarray, fs: int, trame: float = 0.001) -> np.ndarray:
    """Énergie (dB) par trame de 1 ms."""
    pas = max(1, int(trame * fs))
    k = len(m) // pas
    return 10 * np.log10(np.mean(m[: k * pas].reshape(k, pas) ** 2, axis=1) + 1e-14)


def _attaque_locale(e: np.ndarray, centre: int, avant: int = 25, apres: int = 45, montee: int = 5):
    """Attaque près de la trame `centre` : trame de plus forte montée d'énergie sur `montee` ms,
    reculée au début de cette montée (première trame qui dépasse le plancher de plus de 3 dB).
    Renvoie (trame, montée en dB) ou (None, montée) si rien ne monte de plus de 6 dB."""
    a, b = max(montee + 1, centre - avant), min(len(e) - 1, centre + apres)
    if b <= a:
        return None, 0.0
    flux = e[a:b] - np.array([e[k - montee:k].min() for k in range(a, b)])
    i = int(np.argmax(flux))
    if flux[i] < 6.0:
        return None, float(flux[i])
    k = a + i
    plancher = e[k - montee:k].min()
    j = k - montee
    while j < k and e[j] < plancher + 3.0:
        j += 1
    return j, float(flux[i])


TYPES_PERCUSSIFS = {"impact", "clic", "pop", "bulle", "tampon", "ping", "notif", "succes", "alerte",
                    "carillon", "logo", "pas", "saut", "portes", "tic-tac", "volets", "frappe", "compteur", "joie"}


def attaques(x: np.ndarray, reperes: dict, fs: int = FS) -> dict:
    """Écart (ms) entre chaque repère à attaque franche et l'attaque mesurée dans le signal.

    Mesure par montée d'énergie (trames de 1 ms, montée sur 5 ms) de t − 25 ms à t + 45 ms, sur
    le signal passé au passe-haut 120 Hz (les grondements graves d'une rame ne masquent pas un
    clic). Précision de l'ordre de ±2 ms. « masques » : repères qui ne font pas monter le niveau de
    6 dB, parce qu'un son plus fort joue déjà. À mesurer sur la piste des bruitages.
    """
    m = x.mean(axis=1) if x.ndim == 2 else x
    m = signal.sosfilt(signal.butter(2, 120, "highpass", fs=fs, output="sos"), m)
    e = _energie_ms(m, fs)
    ecarts = []
    for r in reperes.get("reperes", []):
        if r.get("type") not in TYPES_PERCUSSIFS:
            continue
        j, flux = _attaque_locale(e, int(round(float(r["t"]) * 1000)))
        ecarts.append({"t": r["t"], "type": r["type"], "ecart_ms": None if j is None else round(j - float(r["t"]) * 1000, 1),
                       "montee_db": round(flux, 1)})
    vals = [abs(e_["ecart_ms"]) for e_ in ecarts if e_["ecart_ms"] is not None]
    return {"nombre": len(ecarts), "mesures": len(vals),
            "mediane_abs_ms": round(float(np.median(vals)), 1) if vals else None,
            "max_abs_ms": round(float(np.max(vals)), 1) if vals else None,
            "masques": sum(1 for e_ in ecarts if e_["ecart_ms"] is None), "detail": ecarts}


def grosse_caisse(x: np.ndarray, bpm: float, fs: int = FS, film: str = "vif") -> dict:
    """Attaques de la grosse caisse et écart à la grille, par filtre adapté.

    La basse monte aussi vite que la grosse caisse dans le grave : un seuil de montée ne les
    sépare pas. On corrèle donc le signal (passe-bas 250 Hz, ramené à 4 kHz) avec les 120
    premières millisecondes de la grosse caisse du film (sa chute de hauteur est caractéristique) ;
    corrélation normalisée > 0,6 et 100 ms d'écart au moins = une attaque. Indépendant du niveau
    (sidechain, atténuation sous la voix). Écart rapporté au temps et à la double croche les plus proches.
    """
    from musique import grosse_caisse as gc_synthe  # import local : analyse.py reste utilisable seul
    dec = 12
    sos = signal.butter(6, 250, "lowpass", fs=fs, output="sos")
    m = x.mean(axis=1) if x.ndim == 2 else x
    s_ = signal.sosfilt(sos, m)[::dec]
    modele = signal.sosfilt(sos, gc_synthe(film, 1.0, np.random.default_rng(0)))[: int(0.12 * fs)][::dec]
    modele = (modele - modele.mean()) / np.linalg.norm(modele)
    L = len(modele)
    num = signal.correlate(s_, modele, mode="valid", method="fft")
    cs = np.concatenate([[0.0], np.cumsum(s_ ** 2)])
    den = np.sqrt(np.maximum(cs[L:] - cs[:-L], 1e-12))
    ncc = num / den
    pics, _ = signal.find_peaks(ncc, height=0.6, distance=int(0.1 * fs / dec))
    onsets = pics * dec / fs
    temps = 60.0 / bpm
    if not len(onsets):
        return {"attaques": 0}
    ecarts_t = (onsets - np.round(onsets / temps) * temps) * 1000
    d16 = temps / 4
    ecarts_16 = np.abs((onsets - np.round(onsets / d16) * d16) * 1000)
    return {"attaques": int(len(onsets)),
            "sur_un_temps_5ms": round(float(np.mean(np.abs(ecarts_t) <= 5)), 3),
            "ecart_double_croche_mediane_ms": round(float(np.median(ecarts_16)), 2),
            "ecart_double_croche_max_ms": round(float(np.max(ecarts_16)), 2),
            "instants": [round(float(o), 3) for o in onsets]}


# ---------------------------------------------------------------- spectrogramme PNG

def _png(chemin: str, rgb: np.ndarray) -> None:
    h, w, _ = rgb.shape
    brut = b"".join(b"\x00" + rgb[i].astype(np.uint8).tobytes() for i in range(h))

    def bloc(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)

    with open(chemin, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + bloc(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + bloc(b"IDAT", zlib.compress(brut, 9)) + bloc(b"IEND", b""))


_PALETTE = np.array([[14, 15, 22], [48, 20, 46], [140, 22, 38], [214, 40, 40], [245, 160, 40], [250, 230, 150], [255, 255, 255]], float)

COULEURS_REPERES = {"section": (255, 255, 255), "impact": (255, 80, 80), "carillon": (255, 210, 60), "logo": (255, 210, 60),
                    "whoosh": (90, 180, 255), "riser": (90, 180, 255), "souffle": (90, 180, 255), "silence": (120, 120, 120)}


def spectrogramme(x: np.ndarray, chemin: str, reperes: dict | None = None, fs: int = FS,
                  largeur: int = 1600, hauteur: int = 420, titre_bande: int = 26) -> None:
    """Spectrogramme log-fréquence (30 Hz – 20 kHz), 90 dB de dynamique ; bandeau des repères en haut.

    Lignes blanches pointillées : sections ; graduations : repères (rouge impact, jaune carillon et logo,
    bleu mouvements, gris silence, vert les autres). Graduations grises en bas : une par mesure si bpm connu.
    """
    m = x.mean(axis=1) if x.ndim == 2 else x
    n = len(m)
    hop = max(1, n // largeur)
    nfft = 4096
    pad = np.concatenate([np.zeros(nfft // 2), m, np.zeros(nfft)])
    fen = np.hanning(nfft)
    cols = []
    for i in range(largeur):
        a = i * hop
        cols.append(np.abs(np.fft.rfft(pad[a:a + nfft] * fen)))
    S = np.array(cols).T  # (bins, largeur)
    f = np.fft.rfftfreq(nfft, 1 / fs)
    lignes_f = np.geomspace(20000, 30, hauteur)
    idx = np.clip(np.searchsorted(f, lignes_f), 1, len(f) - 1)
    D = 20 * np.log10(S[idx] + 1e-9)
    D = np.clip((D - (D.max() - 90)) / 90, 0, 1)
    pos = D * (len(_PALETTE) - 1)
    k = np.floor(pos).astype(int).clip(0, len(_PALETTE) - 2)
    t = (pos - k)[..., None]
    img = _PALETTE[k] * (1 - t) + _PALETTE[k + 1] * t
    # repères de fréquence : 100 Hz, 1 kHz, 10 kHz
    for fr in (100, 1000, 10000):
        y = int(np.argmin(np.abs(lignes_f - fr)))
        img[y, ::6] = (90, 90, 110)
    bandeau = np.full((titre_bande, largeur, 3), 24.0)
    duree = n / fs
    if reperes:
        for r in reperes.get("reperes", []):
            xpx = int(r["t"] / duree * largeur)
            if not 0 <= xpx < largeur:
                continue
            c = COULEURS_REPERES.get(r.get("type"), (120, 220, 140))
            if r.get("type") == "section":
                img[::4, xpx] = c
                bandeau[:, xpx] = c
            else:
                bandeau[6:titre_bande - 4, xpx] = c
        for v in reperes.get("voix", []):
            a, b = int(v["debut"] / duree * largeur), int(v["fin"] / duree * largeur)
            bandeau[titre_bande - 3:, a:b] = (200, 200, 200)
    _png(chemin, np.concatenate([bandeau, img], axis=0).clip(0, 255))


# ---------------------------------------------------------------- rapport

def rapport(x: np.ndarray, fs: int = FS, reperes: dict | None = None, bpm: float | None = None,
            piste: str = "mix", film: str = "vif") -> dict:
    r = {
        "duree_s": round(len(x) / fs, 3),
        "niveau_integre_lufs": round(niveau_integre(x, fs), 2),
        "crete_vraie_dbtp": round(crete_vraie(x), 2),
        "crete_echantillon_dbfs": round(float(20 * np.log10(np.max(np.abs(x)) + 1e-12)), 2),
        "ecretes": int(np.sum(np.abs(x) >= 0.99999)),
        "composante_continue": [round(float(v), 7) for v in x.mean(axis=0)],
        "correlation_stereo": round(correlation(x), 3),
        "bandes_db": energie_bandes(x, fs),
    }
    ct = niveau_court_terme(x, fs)
    r["court_terme_max_lufs"] = round(float(ct.max()), 1)
    if reperes:
        r["sections"] = energie_sections(x, sections_de(reperes), fs)
        if piste in ("fx", "mix"):
            r["attaques"] = attaques(x, reperes, fs)
            if piste == "mix":
                r["attaques"].pop("detail", None)
    if bpm and piste in ("musique", "mix"):
        r["grosse_caisse"] = grosse_caisse(x, bpm, fs, film)
    return r


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("wav")
    p.add_argument("--reperes")
    p.add_argument("--bpm", type=float)
    p.add_argument("--png")
    p.add_argument("--piste", default=None, help="musique, fx ou mix (déduit du nom de fichier sinon)")
    p.add_argument("--film", default=None, help="vif ou pose (déduit du nom de fichier sinon)")
    a = p.parse_args(argv)
    x, fs = lire_wav(a.wav)
    rep = json.loads(Path(a.reperes).read_text("utf-8")) if a.reperes else None
    piste = a.piste or next((k for k in ("musique", "fx", "mix") if k in Path(a.wav).stem), "mix")
    film = a.film or ("pose" if Path(a.wav).stem.startswith("pose") else "vif")
    r = rapport(x, fs, rep, a.bpm, piste, film)
    if a.png:
        spectrogramme(x, a.png, rep, fs)
        r["png"] = a.png
    print(json.dumps(r, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
