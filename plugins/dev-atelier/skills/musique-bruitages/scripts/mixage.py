"""Mixage et mastering d’une bande son à partir des repères d’un film : musique, bruitages et voix.

    mixage.py vif --reperes sortie/film-reperes.json --voix voix --nom film --sortie sortie

Le premier argument est le style musical (musique.STYLES) : vif (100 BPM) ou pose (96 BPM).
Écrit <nom>-musique.wav, <nom>-fx.wav, <nom>-mix.wav (48 kHz, stéréo, 24 bits, −14 LUFS, crête vraie
sous −1 dBTP) et <nom>-mix.json (rapport). Avec --voix, chaque réplique de reperes["voix"]
({debut, fin, fichier}) est posée dans le mix, au même niveau que les autres.
"""
from __future__ import annotations

import argparse
import dataclasses
import json
import sys
import time
import warnings
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
import fx as module_fx  # noqa: E402
import musique  # noqa: E402
from analyse import crete_vraie, crete_vraie_par_echantillon, niveau_integre  # noqa: E402
from synthe import FS, biquad, db, echantillons, ecrire_wav, fondu  # noqa: E402

CIBLE_LUFS = -14.0
PLAFOND_DBTP = -1.0
MUSIQUE_LUFS = -20.0       # niveau de la musique seule avant mastering
ATTENUATION_VOIX_DB = -7.0
RAMPE_VOIX = 0.150
VOIX_LUFS = -16.0            # niveau de chaque réplique avant mastering
ATTENUATION_FX_DB = -5.0     # les bruitages s’écartent aussi quand on parle


# ---------------------------------------------------------------- repères

def charger_reperes(chemin: Path) -> dict:
    d = json.loads(Path(chemin).read_text("utf-8"))
    d.setdefault("voix", [])
    d.setdefault("reperes", [])
    if "duree" not in d:
        fin = max([float(r["t"]) for r in d["reperes"]] + [float(v["fin"]) for v in d["voix"]] + [1.0])
        d["duree"] = fin + 3.0
        warnings.warn("durée absente des repères : fin du dernier repère + 3 s")
    if not any(r.get("type") == "section" for r in d["reperes"]):
        warnings.warn(f"{chemin} : aucun repère de section (fichier de la v2 ?) ; arrangement par défaut")
    return d


def style_du_film(film: str, reperes: dict) -> musique.Style:
    if film not in musique.STYLES:
        raise SystemExit(f"film inconnu : {film!r} (attendu : {', '.join(musique.STYLES)})")
    st = musique.STYLES[film]
    tempo = reperes.get("tempo")
    if tempo and abs(float(tempo) - st.bpm) > 1e-6:
        warnings.warn(f"tempo des repères ({tempo}) différent du tempo du film ({st.bpm}) : tempo des repères retenu")
        st = dataclasses.replace(st, bpm=float(tempo))
    return st


# ---------------------------------------------------------------- traitements

def courbe_voix(voix: list, n: int, attenuation_db: float = ATTENUATION_VOIX_DB, rampe: float = RAMPE_VOIX) -> np.ndarray:
    """Gain de la musique : −7 dB pendant chaque réplique, rampes de 150 ms avant le début et après la fin."""
    t = np.arange(n) / FS
    w = np.zeros(n)
    for v in voix:
        a, b = float(v["debut"]), float(v["fin"])
        w = np.maximum(w, np.interp(t, [a - rampe, a, b, b + rampe], [0, 1, 1, 0], left=0, right=0))
    return db(attenuation_db * w)


def egalisation(x: np.ndarray) -> np.ndarray:
    """Passe-haut 25 Hz (supprime la composante continue), −1,5 dB à 280 Hz (boue), +1 dB d'air à 11 kHz."""
    sos = np.vstack([signal.butter(2, 25, "highpass", fs=FS, output="sos"),
                     biquad("cloche", 280, 0.9, -1.5), biquad("plateau_haut", 11000, 0.7, 1.0)])
    return signal.sosfilt(sos, x, axis=0)


def compression(x: np.ndarray, seuil_db: float = -20.0, rapport: float = 2.0, genou_db: float = 8.0,
                attaque: float = 0.015, relache: float = 0.25) -> tuple[np.ndarray, float]:
    """Compression douce du bus : détection RMS stéréo liée (35 ms), genou large, attaque et relâchement lissés.

    Renvoie le signal et la réduction de gain maximale (dB).
    """
    p = np.mean(x ** 2, axis=1)
    a = np.exp(-1 / (0.035 * FS))
    niv = 10 * np.log10(signal.lfilter([1 - a], [1, -a], p) + 1e-12)
    dep = niv - seuil_db
    gr = np.where(dep <= -genou_db / 2, 0.0,
                  np.where(dep >= genou_db / 2, dep * (1 - 1 / rapport),
                           (1 - 1 / rapport) * (dep + genou_db / 2) ** 2 / (2 * genou_db)))
    gr = maximum_filter1d(gr, size=echantillons(attaque))           # attaque : on anticipe la crête
    r = np.exp(-1 / (relache * FS))
    gr = signal.lfilter([1 - r], [1, -r], gr)                          # relâchement doux
    return x * db(-gr)[:, None], float(gr.max())


def limiteur(x: np.ndarray, plafond_dbtp: float, anticipation: float = 0.005, relache: float = 0.08) -> tuple[np.ndarray, float]:
    """Limiteur à anticipation sur la crête vraie.

    r[n] = gain nécessaire pour que la crête suréchantillonnée ×4 reste sous le plafond ; un minimum
    glissant vers l'avant (L échantillons) suivi d'une moyenne glissante vers l'arrière garantit
    g[n] ≤ r[n] avec une attaque en rampe de 5 ms ; le relâchement remonte en 80 ms.
    """
    plafond = db(plafond_dbtp)
    env = crete_vraie_par_echantillon(x)
    r = np.minimum(1.0, plafond / np.maximum(env, 1e-9))
    L = max(2, echantillons(anticipation))
    gmin = minimum_filter1d(r, size=L, origin=-(L // 2))               # min de r[n .. n+L-1]
    lisse = uniform_filter1d(gmin, size=L, origin=(L - 1) // 2)        # moyenne de gmin[n-L+1 .. n]
    att = 1.0 - np.minimum(lisse, 1.0)
    tenue = maximum_filter1d(att, size=echantillons(0.03), origin=(echantillons(0.03) - 1) // 2)
    k = np.exp(-1 / (relache * FS))
    att = np.maximum(att, signal.lfilter([1 - k], [1, -k], tenue))
    g = 1.0 - att
    return x * g[:, None], float(-20 * np.log10(max(g.min(), 1e-9)))


def mastering(bus: np.ndarray, cible: float = CIBLE_LUFS, plafond: float = PLAFOND_DBTP) -> tuple[np.ndarray, dict]:
    """Égalisation, compression, puis boucle gain + limiteur jusqu'à la cible (±0,1 LU) sous le plafond."""
    x = egalisation(bus)
    x, gr_comp = compression(x)
    gain = cible - niveau_integre(x)
    marge = 0.3
    for _ in range(6):
        y, gr_lim = limiteur(x * db(gain), plafond - marge)
        y = fondu(y, 0.002, 0.05)
        l, tp = niveau_integre(y), crete_vraie(y)
        if tp > plafond - 0.05:
            marge += tp - plafond + 0.1
            continue
        if abs(l - cible) <= 0.1:
            break
        gain += cible - l
    y = y - y.mean(axis=0)  # résidu de composante continue (le passe-haut l'a déjà retirée)
    return y, {"gain_db": round(float(gain), 2), "compression_max_db": round(gr_comp, 2),
               "limiteur_max_db": round(gr_lim, 2), "niveau_integre_lufs": round(niveau_integre(y), 2),
               "crete_vraie_dbtp": round(crete_vraie(y), 2)}


def securiser(piste: np.ndarray, plafond: float = PLAFOND_DBTP) -> tuple[np.ndarray, float]:
    """Pistes séparées : baisse de gain uniforme si la crête vraie dépasse le plafond (aucun écrêtage)."""
    tp = crete_vraie(piste)
    if tp > plafond - 0.3:
        corr = plafond - 0.3 - tp
        return piste * db(corr), round(corr, 2)
    return piste, 0.0


# ---------------------------------------------------------------- pipeline

def piste_voix(voix: list, dossier: Path, n: int) -> np.ndarray:
    """Répliques posées à leur instant : coupe-bas, compression douce, puis même niveau pour toutes."""
    import soundfile as sf
    bus = np.zeros((n, 2))
    for v in voix:
        x, fs = sf.read(dossier / v["fichier"], always_2d=True)
        x = x.mean(axis=1)
        if fs != FS:
            x = signal.resample_poly(x, FS, fs)
        x = signal.sosfilt(signal.butter(2, 85, "highpass", fs=FS, output="sos"), x)
        env = np.sqrt(uniform_filter1d(x ** 2, int(0.05 * FS)) + 1e-9)
        x = x * np.minimum(1.0, (env / 0.09) ** -0.35)
        s2 = np.column_stack([x, x])
        s2 *= db(VOIX_LUFS - niveau_integre(s2))
        i = int(float(v["debut"]) * FS)
        k = min(len(s2), n - i)
        bus[i:i + k] += s2[:k]
    return bus


def mixer(film: str, reperes: dict, sortie: Path | None = None, dossier_voix: Path | None = None, nom: str | None = None) -> dict:
    nom = nom or film
    debut_calcul = time.time()
    avertissements = []
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        st = style_du_film(film, reperes)
        duree = float(reperes["duree"])
        n = echantillons(duree)
        mus, infos = musique.rendre(reperes["reperes"], duree, st)
        mus = mus * db(MUSIQUE_LUFS - niveau_integre(mus))
        mus = mus * courbe_voix(reperes["voix"], n)[:, None]
        ctx = module_fx.Contexte(tonique=st.tonique, bpm=st.bpm)
        effets, journal = module_fx.rendre(reperes["reperes"], duree, ctx)
        if dossier_voix is not None:
            effets = effets * courbe_voix(reperes["voix"], n, ATTENUATION_FX_DB)[:, None]
        bus = mus + effets
        if dossier_voix is not None:
            bus = bus + piste_voix(reperes["voix"], dossier_voix, n)
        mix, master = mastering(bus)
        avertissements = [str(a.message) for a in w]
    for a in avertissements:
        print("avertissement :", a, file=sys.stderr)
    # pistes séparées au même gain que le mix (sans compression ni limiteur)
    g = db(master["gain_db"])
    p_mus, c_mus = securiser(mus * g)
    p_fx, c_fx = securiser(effets * g)
    rapport = {
        "film": nom, "style": film, "duree_s": duree, "frequence_hz": FS, "bits": 24, "tempo_bpm": st.bpm,
        "tonique_midi": st.tonique,
        "niveau_integre_lufs": master["niveau_integre_lufs"], "crete_vraie_dbtp": master["crete_vraie_dbtp"],
        "mastering": master,
        "pistes": {"musique_correction_db": c_mus, "fx_correction_db": c_fx,
                   "note": "pistes séparées au gain du mix, avant égalisation, compression et limiteur"},
        "sections": [{"mesure": p["mesure"], "t": p["t"], "section": p["section"], "accord": p["accord"]}
                     for p in infos["plan"]],
        "grosses_caisses": len(infos["grosses_caisses"]),
        "voix": [{"debut": v["debut"], "fin": v["fin"]} for v in reperes["voix"]],
        "reperes_joues": journal,
        "avertissements": avertissements,
    }
    if sortie is not None:
        sortie.mkdir(parents=True, exist_ok=True)
        ecrire_wav(sortie / f"{nom}-musique.wav", p_mus)
        ecrire_wav(sortie / f"{nom}-fx.wav", p_fx)
        ecrire_wav(sortie / f"{nom}-mix.wav", mix)
        rapport["temps_calcul_s"] = round(time.time() - debut_calcul, 1)
        (sortie / f"{nom}-mix.json").write_text(json.dumps(rapport, ensure_ascii=False, indent=1) + "\n", "utf-8")
    rapport["_signaux"] = {"musique": p_mus, "fx": p_fx, "mix": mix, "grosses_caisses": infos["grosses_caisses"]}
    return rapport


def main(argv=None):
    p = argparse.ArgumentParser(description="Mixage : musique, bruitages et voix d’un film")
    p.add_argument("style", choices=sorted(musique.STYLES))
    p.add_argument("--reperes", type=Path, required=True)
    p.add_argument("--sortie", type=Path, default=Path("sortie"))
    p.add_argument("--voix", type=Path, help="dossier des répliques ; sans lui, la voix ne fait que baisser la musique")
    p.add_argument("--nom", help="préfixe des fichiers (par défaut : nom du fichier de repères)")
    a = p.parse_args(argv)
    nom = a.nom or a.reperes.stem.removesuffix("-reperes")
    r = mixer(a.style, charger_reperes(a.reperes), a.sortie, a.voix, nom)
    print(f"{nom} : {r['niveau_integre_lufs']} LUFS, crête vraie {r['crete_vraie_dbtp']} dBTP, "
          f"{sum(1 for j in r['reperes_joues'] if j['etat'] == 'joué')} bruitages, {r['temps_calcul_s']} s de calcul → {a.sortie}")


if __name__ == "__main__":
    main()
