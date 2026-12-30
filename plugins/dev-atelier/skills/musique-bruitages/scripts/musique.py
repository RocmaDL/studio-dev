"""Composition et arrangement de deux musiques, synthétisées note par note.

Vif : ré majeur (problème en si mineur, son relatif), 100 BPM, électro-pop sobre.
Posé     : fa majeur (problème en ré mineur), 96 BPM, pulsation posée, piano électrique et cordes.

Écriture : les accords sont donnés en classes de hauteur relatives à la tonique ; la conduite des
voix est calculée (pour chaque accord, la disposition à quatre voix qui bouge le moins depuis la
précédente). La grille est stricte : une section commence toujours sur un début de mesure, chaque
mesure reçoit son accord et ses motifs rythmiques (16 doubles croches) selon la section et son
intensité. Le leitmotiv vient du logo sonore (octave, quinte en dessous, neuvième) : incomplet
pendant le problème, entier à partir de la solution, développé au final.
"""
from __future__ import annotations

import itertools
import math
import sys
import warnings
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from synthe import (FS, adsr, alea, bruit, butter, carre, cloche, corde, courbe_exp, decroissance, echantillons,  # noqa: E402
                    echo, filtre_variable, fm, fondu, lame, largeur, midi_hz, panoramique, pb, pbande, ph,
                    reverberation, sature, scie, sinus, stereo, triangle, graine_de)

# ---------------------------------------------------------------- harmonie

# Accords : (classe de la basse, classes de hauteur), relatives à la tonique du mode majeur.
# Les mêmes noms valent pour les deux films (ré majeur / si mineur, fa majeur / ré mineur).
ACCORDS = {
    "vi9":      (9, (9, 0, 4, 11)),    # si m add9 / ré m add9 : froid, ouvert
    "IVmaj7":   (5, (5, 9, 0, 4)),     # sol maj7 / si♭ maj7
    "ii9":      (2, (2, 5, 0, 4)),     # mi m9 / sol m9 (sans quinte)
    "IIIsus":   (4, (4, 9, 11, 5)),    # fa♯ sus4 ♭9 / la sus4 ♭9 : dominante du relatif, suspendue et tendue
    "Vsus":     (7, (7, 0, 2)),        # la sus4 / do sus4
    "I9":       (0, (0, 4, 7, 2)),     # ré add9 / fa add9
    "V/3":      (11, (7, 11, 2, 9)),   # la/do♯ add9 / do/mi add9
    "vi7":      (9, (9, 0, 4, 7)),     # si m7 / ré m7
    "IV9":      (5, (5, 9, 0, 7)),     # sol add9 / si♭ add9
    "ii7":      (2, (2, 5, 9, 0)),     # mi m7 / sol m7
    "iii7":     (4, (4, 7, 11, 2)),    # fa♯ m7 / la m7
    "V":        (7, (7, 11, 2)),       # la / do
    "IVmaj9":   (5, (5, 9, 4, 7)),     # sol maj9 / si♭ maj9 (sans fondamentale doublée)
}

GAMME = (0, 2, 4, 5, 7, 9, 11)


def dispositions(pcs, tonique: int, bas: int, haut: int, voix: int = 4):
    """Toutes les dispositions de `voix` notes entre bas et haut qui contiennent chaque classe de l'accord."""
    candidats = [m for m in range(bas, haut + 1) if (m - tonique) % 12 in pcs]
    requis = set(pcs) if len(pcs) <= voix else set(pcs[:voix])
    for combi in itertools.combinations(candidats, voix):
        if requis <= {(m - tonique) % 12 for m in combi}:
            yield combi


def conduite_des_voix(pcs, precedente, tonique: int, bas: int = 55, haut: int = 77, voix: int = 4):
    """Disposition qui minimise le mouvement total des voix depuis `precedente`.

    Coût = somme des déplacements (voix triées) + pénalité pour les secondes mineures entre voix
    voisines (frottements trop durs) + préférence pour une voix supérieure qui avance par degré.
    Sans accord précédent : disposition la plus centrée et la plus aérée.
    """
    meilleur, cout_min = None, math.inf
    for d in dispositions(pcs, tonique, bas, haut, voix):
        ecarts = np.diff(d)
        cout = 6.0 * np.sum(ecarts == 1) + 0.4 * np.sum(ecarts == 2) + 0.5 * np.sum(ecarts > 9)
        # rester autour du centre du registre (sinon la conduite dérive lentement vers un bord)
        cout += abs(np.mean(d) - (bas + haut) / 2) * (0.6 if precedente is None else 0.45)
        # ni trop serré ni trop écarté : ambitus de 10 à 19 demi-tons
        amb = d[-1] - d[0]
        cout += 0.6 * max(0, 10 - amb) + 0.6 * max(0, amb - 19)
        if precedente is not None:
            cout += float(np.sum(np.abs(np.array(d) - np.array(precedente))))
            saut_sup = abs(d[-1] - precedente[-1])
            cout += 0 if saut_sup <= 2 else 0.5 * (saut_sup - 2)
        if cout < cout_min - 1e-9:
            meilleur, cout_min = d, cout
    return list(meilleur)


def note_de_basse(pc: int, tonique: int, bas: int = 33, haut: int = 45) -> int:
    for m in range(bas, haut + 1):
        if (m - tonique) % 12 == pc:
            return m
    return bas


def degre_voisin(note: int, cible: int, tonique: int) -> int:
    """Note de la gamme voisine de `cible`, du côté de `note` (approche diatonique)."""
    sens = -1 if note > cible else 1
    m = cible - sens
    while (m - tonique) % 12 not in GAMME:
        m -= sens
    return m


# ---------------------------------------------------------------- styles

@dataclass
class Style:
    nom: str
    bpm: float
    tonique: int                      # MIDI de la tonique majeure (pour les cloches et la mélodie)
    progressions: dict                # section -> liste d'accords (un par mesure, en boucle)
    melodies: dict                    # section -> 4 mesures de (intervalle, début en temps, durée en temps)
    motifs: dict                      # nom -> {instrument: pas actifs sur 16}
    arrangements: dict                # section -> réglages
    sidechain: float = 0.5
    pluck_brillance: float = 0.6
    gains: dict = field(default_factory=dict)   # gain linéaire de chaque piste au mélange

    @property
    def temps(self):
        return 60.0 / self.bpm

    @property
    def mesure(self):
        return 4 * self.temps


# Mélodies : le leitmotiv (octave, quinte en dessous, neuvième, en croches) puis ses réponses.
MELODIE_FINAL = [
    [(12, 0, 0.5), (7, 0.5, 0.5), (14, 1, 2.5)],
    [(16, 0, 1), (14, 1, 1), (11, 2, 2)],
    [(12, 0, 0.5), (7, 0.5, 0.5), (14, 1, 2), (12, 3, 1)],
    [(16, 0, 1.5), (14, 1.5, 0.5), (12, 2, 2)],
]
MELODIE_TRAJET2_VIF = [  # le motif en marche descendante puis montante (séquence)
    [(14, 0, 0.5), (9, 0.5, 0.5), (16, 1, 2.5)],
    [(16, 0, 1), (14, 1, 1), (11, 2, 2)],
    [(21, 0, 0.5), (16, 0.5, 0.5), (23, 1, 2.5)],
    [(21, 0, 1), (16, 1, 1), (14, 2, 1), (12, 3, 1)],
]
MELODIE_TRAJET2_POSE = [
    [(14, 0, 1.5), (12, 1.5, 0.5), (9, 2, 2)],
    [(11, 0, 1), (12, 1, 1), (14, 2, 2)],
    [(12, 0, 0.5), (7, 0.5, 0.5), (14, 1, 2.5)],
    [(9, 0, 1.5), (16, 1.5, 0.5), (14, 2, 2)],
]
# Le motif pendant le problème : il n'arrive pas (troisième note un ton trop bas, ou absente).
FRAGMENT_INCOMPLET = [(12, 0, 0.5), (7, 0.5, 1.5)]
FRAGMENT_TENDU = [(12, 0, 0.5), (7, 0.5, 0.5), (11, 1, 2.0)]
FRAGMENT_ENTIER = [(12, 0, 0.5), (7, 0.5, 0.5), (14, 1, 2.5)]

# Arrangements : ce qui joue dans chaque section. fc = coupure du filtre des nappes (début, fin de section, Hz).
ARR_COMMUN = {
    "intro":   dict(pad=0.8, fc=(450, 700), basse="drone", motif="incomplet", mineur=True),
    "tension": dict(pad=0.8, fc=(700, 520), basse="pouls", kick="demi", hats="tic", motif="tendu", mineur=True, perc="rim"),
    "rupture": dict(pad=0.7, fc=(300, 1600), basse="coup", mineur=False),
    "trajet":  dict(pad=0.7, fc=(900, 7000), basse="groove", kick="plein", clap=True, hats="croches", pluck="croches", motif="entier"),
    "trajet2": dict(pad=0.65, fc=(7000, 8000), basse="groove", kick="plein", clap=True, hats="doubles", shaker=True, pluck="doubles", lead=True),
    "pont":    dict(pad=0.9, fc=(2500, 1800), basse="longue", pluck="croches", motif="entier"),
    "final":   dict(pad=0.7, fc=(9000, 9000), basse="groove", kick="plein", clap=True, hats="doubles", shaker=True, pluck="doubles", lead=True, ouvert=True),
    "fin":     dict(pad=0.9, fc=(3500, 900), basse="longue_fin"),
}

VIF = Style(
    nom="vif", bpm=100.0, tonique=62,
    progressions={
        "intro": ["vi9", "vi9", "IVmaj7", "IVmaj7"],
        "tension": ["vi9", "IVmaj7", "ii9", "IIIsus"],
        "rupture": ["Vsus"],
        "trajet": ["I9", "V/3", "vi7", "IV9"],
        "trajet2": ["IV9", "V", "iii7", "vi7"],
        "pont": ["vi7", "IV9", "ii7", "Vsus"],
        "final": ["I9", "V/3", "vi7", "IV9"],
        "fin": ["I9"],
        "_defaut": ["I9", "V/3", "vi7", "IV9"],
    },
    melodies={"trajet2": MELODIE_TRAJET2_VIF, "final": MELODIE_FINAL},
    motifs={
        "kick_plein": [0, 4, 8, 12], "kick_demi": [0, 10], "clap": [4, 12],
        "hats_croches": [2, 6, 10, 14], "hats_doubles": list(range(16)), "hats_tic": list(range(0, 16, 2)),
        "hats_ouvert": [14],
        "basse_groove": [(0, 0, 2), (3, 0, 2), (6, 12, 1), (8, 0, 2), (11, 0, 2), (14, 12, 1)],
        "basse_pouls": [(s, 0, 1.5) for s in range(0, 16, 2)],
        "shaker": list(range(16)),
        "rim": [12],
    },
    arrangements=ARR_COMMUN, sidechain=0.55, pluck_brillance=0.65,
    gains={"nappe": 0.9, "basse": 0.8, "batterie": 0.55, "pince": 2.0, "motif": 0.7},
)

ARR_POSE = {k: dict(v) for k, v in ARR_COMMUN.items()}
ARR_POSE["trajet"].update(hats=None, shaker=True, kick="pose")
ARR_POSE["trajet2"].update(kick="pose2", hats="croches")
ARR_POSE["final"].update(kick="pose3", hats="croches")

POSE = Style(
    nom="pose", bpm=96.0, tonique=65,
    progressions={
        "intro": ["vi9", "vi9", "IVmaj7", "IVmaj7"],
        "tension": ["vi9", "ii9", "IVmaj7", "IIIsus"],
        "rupture": ["Vsus"],
        "trajet": ["IVmaj9", "V", "iii7", "vi7"],
        "trajet2": ["ii7", "V/3", "I9", "IVmaj7"],
        "pont": ["vi7", "IVmaj7", "ii7", "Vsus"],
        "final": ["I9", "V/3", "vi7", "IV9"],
        "fin": ["I9"],
        "_defaut": ["IVmaj9", "V", "iii7", "vi7"],
    },
    melodies={"trajet2": MELODIE_TRAJET2_POSE, "final": MELODIE_FINAL},
    motifs={
        "kick_pose": [0, 8], "kick_pose2": [0, 7, 8], "kick_pose3": [0, 8, 10], "kick_demi": [0],
        "clap": [4, 12],
        "hats_croches": [0, 2, 4, 6, 8, 10, 12, 14], "hats_doubles": list(range(16)), "hats_tic": list(range(0, 16, 4)),
        "hats_ouvert": [],
        "basse_groove": "marche", "basse_pouls": [(s, 0, 3) for s in range(0, 16, 4)],
        "shaker": list(range(0, 16, 2)),
        "rim": [12],
    },
    arrangements=ARR_POSE, sidechain=0.25, pluck_brillance=0.4,
    gains={"nappe": 1.2, "piano": 0.6, "basse": 0.8, "batterie": 0.62, "pince": 1.8, "motif": 0.8},
)

STYLES = {"vif": VIF, "pose": POSE}
ARR_DEFAUT = dict(pad=0.7, fc=(1500, 3000), basse="groove", kick="plein", clap=True, hats="croches", pluck="croches")


# ---------------------------------------------------------------- instruments (une note -> signal)

def grosse_caisse(style: str, vel: float, rng) -> np.ndarray:
    """Grosse caisse : sinus dont la hauteur chute (≈ 50 Hz), clic d'attaque, légère saturation."""
    n = echantillons(0.5)
    t = np.arange(n) / FS
    if style == "vif":
        f = 50 + 120 * np.exp(-t / 0.028)
        x = np.sin(2 * np.pi * np.cumsum(f) / FS) * np.exp(-t / 0.22)
        x += 0.35 * ph(bruit(rng, n), 2500) * np.exp(-t / 0.003)
        x = sature(x, 1.6)
    else:
        f = 48 + 70 * np.exp(-t / 0.035)
        x = np.sin(2 * np.pi * np.cumsum(f) / FS) * np.exp(-t / 0.26)
        x += 0.12 * pb(bruit(rng, n), 1500) * np.exp(-t / 0.004)
        x = sature(x, 1.2)
    return fondu(x * vel, 0.0005, 0.05)


def claquement(style: str, vel: float, rng) -> np.ndarray:
    """Vif : clap (quatre rafales de bruit filtré puis queue). Posé : claquement de doigts, plus sec."""
    n = echantillons(0.3)
    t = np.arange(n) / FS
    if style == "vif":
        b = pbande(bruit(rng, n), 1300, 1.1)
        env = np.zeros(n)
        for k, a in enumerate((0.0, 0.009, 0.019, 0.03)):
            i = echantillons(a)
            env[i:] += np.exp(-(t[i:] - a) / (0.006 if k < 3 else 0.11)) * (0.8 if k < 3 else 1.0)
        x = b * env + 0.25 * ph(bruit(rng, n), 5000) * np.exp(-t / 0.03)
    else:
        x = pbande(bruit(rng, n), 2300, 2.2) * np.exp(-t / 0.018) * 1.6
        x += 0.4 * np.sin(2 * np.pi * 1650 * t) * np.exp(-t / 0.01)
    return fondu(x * vel, 0.0003, 0.03)


_FREQ_METAL = (205.3, 304.4, 369.6, 522.7, 540.0, 800.0)


def charleston(vel: float, ouvert: bool, rng) -> np.ndarray:
    """Charleston : six oscillateurs carrés inharmoniques (couleur métallique) + bruit, passe-haut à 7 kHz."""
    n = echantillons(0.35 if ouvert else 0.08)
    t = np.arange(n) / FS
    metal = sum(np.sign(np.sin(2 * np.pi * f * 1.9 * t + rng.uniform(0, 6.28))) for f in _FREQ_METAL) / 6
    x = ph(0.6 * metal + 0.7 * bruit(rng, n), 7000, 0.8)
    x *= np.exp(-t / (0.12 if ouvert else 0.022))
    return fondu(x * vel, 0.0004, 0.01)


def shaker(vel: float, rng) -> np.ndarray:
    n = echantillons(0.08)
    x = pbande(bruit(rng, n), 6500, 1.3) * adsr(n, 0.008, 0.03, 0.2, 0.04)
    return x * vel


def rim(vel: float, rng) -> np.ndarray:
    """Petit bois aigu (le tic-tac de la tension)."""
    n = echantillons(0.06)
    t = np.arange(n) / FS
    x = pbande(bruit(rng, n), 3400, 7) * np.exp(-t / 0.009) * 3 + 0.3 * np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.005)
    return fondu(x * vel, 0.0002, 0.01)


def basse_synthe(m: int, duree: float, vel: float, rng) -> np.ndarray:
    """Basse du style vif : scie + sous-octave carrée, filtre qui se referme vite (attaque ronde, corps chaud)."""
    n = echantillons(duree)
    f = midi_hz(m)
    x = 0.7 * scie(f, n) + 0.5 * sinus(f / 2 if f > 60 else f, n) + 0.3 * carre(f, n)
    fc = 300 + 1700 * vel * np.exp(-np.arange(n) / FS / 0.09)
    x = filtre_variable(x, fc, 0.9, bloc=64)
    return fondu(x * adsr(n, 0.006, 0.12, 0.75, min(0.08, duree / 3)) * vel, 0.002, 0.01)


def basse_ronde(m: int, duree: float, vel: float, rng) -> np.ndarray:
    """Basse du style posé : sinus + triangle, attaque douce comme un doigt sur une corde, sans brillance."""
    n = echantillons(duree)
    f = midi_hz(m)
    t = np.arange(n) / FS
    x = sinus(f, n) + 0.3 * triangle(f, n) + 0.15 * sinus(2 * f, n) * np.exp(-t / 0.15)
    x += 0.08 * pb(bruit(rng, n), 900) * np.exp(-t / 0.01)
    return fondu(x * adsr(n, 0.01, 0.3, 0.65, min(0.12, duree / 3)) * vel, 0.002, 0.01)


def nappe(m: int, duree: float, vel: float, rng, froid: bool) -> np.ndarray:
    """Nappe : trois scies désaccordées par note (plus larges et plus « froides » pendant le problème)."""
    n = echantillons(duree)
    f = midi_hz(m)
    ec = 0.16 if froid else 0.09
    x = np.zeros((n, 2))
    for j, d in enumerate((-ec, 0.0, ec)):
        v = scie(f * 2 ** (d / 12), n, phi0=rng.uniform(0, 1))
        x += panoramique(v, (-0.7, 0.0, 0.7)[j])
    env = adsr(n, 0.25 if froid else 0.12, 0.4, 0.8, min(0.6, duree / 2))
    return x * env[:, None] * vel / 3


def piano_electrique(m: int, duree: float, vel: float, rng) -> np.ndarray:
    """Piano électrique FM : porteuse et modulante 1:1 (corps), lame 1:14 très brève (attaque), trémolo stéréo lent."""
    n = echantillons(duree + 0.4)
    f = midi_hz(m)
    t = np.arange(n) / FS
    x = fm(f, 1.0, (0.4 + 1.6 * vel) * np.exp(-t / 0.35) + 0.15, n)
    x += 0.25 * vel * sinus(14 * f, n) * np.exp(-t / 0.012)
    env = np.exp(-t / 1.6) * adsr(n, 0.003, 0.0, 1.0, 0.3)
    x = x * env * vel
    trem = 0.5 + 0.5 * np.sin(2 * np.pi * 4.2 * t)
    return np.stack([x * (0.75 + 0.25 * trem), x * (1.0 - 0.25 * trem)], axis=1)


def cordes(m: int, duree: float, vel: float, rng) -> np.ndarray:
    """Ensemble de cordes : cinq scies désaccordées, vibrato qui arrive après l'attaque, attaque lente."""
    n = echantillons(duree)
    t = np.arange(n) / FS
    vib = 1 + 0.004 * np.clip((t - 0.3) / 0.5, 0, 1) * np.sin(2 * np.pi * 5.2 * t + rng.uniform(0, 6))
    f = midi_hz(m) * vib
    x = np.zeros((n, 2))
    for j, d in enumerate((-0.12, -0.05, 0.0, 0.05, 0.12)):
        x += panoramique(scie(f * 2 ** (d / 12), n, phi0=rng.uniform(0, 1)), -0.8 + 0.4 * j)
    return x * adsr(n, 0.35, 0.3, 0.85, min(0.7, duree / 2))[:, None] * vel / 5


# ---------------------------------------------------------------- plan de la musique

@dataclass
class Mesure:
    index: int
    debut: float
    section: str
    intensite: float
    rang: int              # rang de la mesure dans sa section
    longueur_section: int
    suivante: str | None
    accord: str = ""
    voicing: list = field(default_factory=list)
    basse: int = 0


def sections_quantifiees(reperes: list, duree: float, style: Style):
    """Sections calées sur la grille : chaque début est arrondi à la mesure la plus proche (avertissement si l'écart dépasse 20 ms)."""
    secs = []
    for r in reperes:
        if r.get("type") != "section":
            continue
        b = int(round(float(r["t"]) / style.mesure))
        if abs(b * style.mesure - float(r["t"])) > 0.02:
            warnings.warn(f"section {r.get('nom')!r} à {r['t']} s hors grille, calée sur la mesure {b}")
        nom = str(r.get("nom", "_defaut"))
        if nom not in style.progressions or nom not in style.arrangements:
            warnings.warn(f"section inconnue {nom!r} : arrangement par défaut")
        secs.append({"nom": nom, "mesure": b, "intensite": float(np.clip(r.get("intensite", 0.6), 0, 1))})
    if not secs:
        warnings.warn("aucun repère de section : arrangement par défaut sur tout le film")
        secs = [{"nom": "_defaut", "mesure": 0, "intensite": 0.6}]
    secs.sort(key=lambda s: s["mesure"])
    if secs[0]["mesure"] > 0:
        secs.insert(0, {"nom": "intro", "mesure": 0, "intensite": 0.3})
    # une seule section par mesure : la dernière déclarée l'emporte
    uniques = {}
    for s in secs:
        uniques[s["mesure"]] = s
    return [uniques[k] for k in sorted(uniques)]


def plan(reperes: list, duree: float, style: Style) -> list[Mesure]:
    secs = sections_quantifiees(reperes, duree, style)
    nb = max(1, int(math.ceil(duree / style.mesure - 1e-6)))
    mesures = []
    for i, s in enumerate(secs):
        debut = s["mesure"]
        fin = secs[i + 1]["mesure"] if i + 1 < len(secs) else nb
        suivante = secs[i + 1]["nom"] if i + 1 < len(secs) else None
        for b in range(debut, min(fin, nb)):
            mesures.append(Mesure(b, b * style.mesure, s["nom"], s["intensite"], b - debut, fin - debut, suivante))
    precedent = None
    for m in mesures:
        prog = style.progressions.get(m.section, style.progressions["_defaut"])
        acc = prog[m.rang % len(prog)]
        derniere = m.rang == m.longueur_section - 1
        if derniere and m.suivante == "rupture":
            acc = "IIIsus"          # dominante suspendue juste avant la bascule
        elif derniere and m.suivante == "fin":
            acc = "IV9"             # cadence plagale vers la tonique finale
        elif derniere and m.suivante in ("trajet", "final") and m.section not in ("rupture",):
            acc = "Vsus"            # demi-cadence qui appelle la tonique
        m.accord = acc
        basse_pc, pcs = ACCORDS[acc]
        m.voicing = conduite_des_voix(pcs, precedent, style.tonique)
        m.basse = note_de_basse(basse_pc, style.tonique)
        precedent = m.voicing
    return mesures


# ---------------------------------------------------------------- rendu

class Pistes:
    """Pistes séparées de la musique (stéréo), additionnées à la fin après leurs traitements."""

    def __init__(self, n: int):
        self.n = n
        self.p = {}

    def __getitem__(self, nom):
        if nom not in self.p:
            self.p[nom] = np.zeros((self.n, 2))
        return self.p[nom]

    def poser(self, nom: str, x: np.ndarray, t: float, pan: float = 0.0, gain: float = 1.0):
        x = stereo(x) if x.ndim == 2 else panoramique(x, pan)
        k = echantillons(t)
        if k >= self.n:
            return
        fin = min(self.n, k + len(x))
        self[nom][k:fin] += x[: fin - k] * gain


def _arr(style: Style, nom: str) -> dict:
    return style.arrangements.get(nom, ARR_DEFAUT)


def rendre(reperes: list, duree: float, style: Style) -> tuple[np.ndarray, dict]:
    """Musique complète (stéréo, 48 kHz) et informations (mesures, attaques de grosse caisse, avertissements)."""
    mesures = plan(reperes, duree, style)
    n = echantillons(duree)
    P = Pistes(n + echantillons(4.0))
    T, M = style.temps, style.mesure
    d16 = T / 4
    kicks = []
    cut_points = []  # (temps, coupure) pour le filtre des nappes
    cache_corde = {}

    def rng_note(*cle):
        return alea(style.nom, *cle)

    for m in mesures:
        a = _arr(style, m.section)
        I = m.intensite
        t0 = m.debut
        froid = bool(a.get("mineur"))
        v_int = 0.55 + 0.45 * I
        # coupure du filtre : interpolée sur la section, mise à l'échelle de l'intensité
        fa, fb = a.get("fc", (1500, 3000))
        u0, u1 = m.rang / m.longueur_section, (m.rang + 1) / m.longueur_section
        ech = 0.65 + 0.7 * I
        if m.section in ("trajet",):  # le filtre s'ouvre sur les deux premières mesures de la solution
            u0, u1 = min(1, m.rang / 2), min(1, (m.rang + 1) / 2)
        cut_points.append((t0, (fa + (fb - fa) * u0) * ech))
        cut_points.append((t0 + M - 1e-3, (fa + (fb - fa) * u1) * ech))

        # --- nappe (une note par voix ; les accords répétés se prolongent sans réattaque)
        if a.get("pad"):
            prec = next((p for p in mesures if p.index == m.index - 1), None)
            suiv = next((p for p in mesures if p.index == m.index + 1), None)
            if not (prec and prec.accord == m.accord and _arr(style, prec.section).get("pad")):
                longueur = 1
                while suiv and suiv.accord == m.accord and _arr(style, suiv.section).get("pad") and suiv.section == m.section:
                    longueur += 1
                    suiv = next((p for p in mesures if p.index == suiv.index + 1), None)
                if m.section == "fin":
                    longueur = max(longueur, int(math.ceil((duree - t0) / M)))
                dur = longueur * M + 0.5
                for j, note in enumerate(m.voicing):
                    r = rng_note("nappe", m.index, j)
                    if style.nom == "pose":
                        P.poser("nappe", cordes(note, dur, 0.5 * a["pad"] * v_int, r), t0)
                    else:
                        P.poser("nappe", nappe(note, dur, 0.5 * a["pad"] * v_int, r, froid), t0)

        # --- piano électrique (style posé) : accords plaqués selon un rythme posé
        if style.nom == "pose" and m.section not in ("rupture",):
            rythme = [(0, 6), (6, 2), (10, 6)] if a.get("kick") else [(0, 16)]
            for pas_, long in rythme:
                for j, note in enumerate(m.voicing):
                    r = rng_note("ep", m.index, pas_, j)
                    vel = (0.55 if pas_ == 0 else 0.42) * v_int
                    P.poser("piano", piano_electrique(note, long * d16, vel, r), t0 + pas_ * d16 + 0.004 * j)

        # --- basse
        mode_basse = a.get("basse")
        if mode_basse:
            notes_b = []
            motif = style.motifs.get(f"basse_{mode_basse}")
            if mode_basse == "groove" and motif == "marche":
                suiv = next((p for p in mesures if p.index == m.index + 1), None)
                cible = suiv.basse if suiv else m.basse
                tierce = m.basse + (7 if (m.basse - style.tonique + 7) % 12 in ACCORDS[m.accord][1] else 12)
                notes_b = [(0, m.basse, 5), (6, m.basse, 2), (8, tierce, 5), (14, degre_voisin(m.basse, cible, style.tonique), 2)]
            elif isinstance(motif, list):
                notes_b = [(s, m.basse + iv, l) for s, iv, l in motif]
            elif mode_basse == "drone":
                notes_b = [(0, m.basse, 16)]
            elif mode_basse == "coup":
                notes_b = [(0, m.basse, 16)]
            elif mode_basse == "longue":
                notes_b = [(0, m.basse, 15.5)]
            elif mode_basse == "longue_fin":
                notes_b = [(0, m.basse, max(16, (duree - t0) / d16))]
            for s, note, l in notes_b:
                r = rng_note("basse", m.index, s)
                vel = 0.8 * v_int
                fn = basse_ronde if style.nom == "pose" else basse_synthe
                if mode_basse in ("drone", "longue", "longue_fin", "coup"):
                    fn = basse_ronde
                    vel *= 0.85
                x = fn(note, l * d16, vel, r)
                if mode_basse == "pouls":
                    x = pb(x, 600)
                P.poser("basse", x, t0 + s * d16)

        # --- batterie
        kmot = a.get("kick")
        if kmot:
            for s in style.motifs.get(f"kick_{kmot}", []):
                vel = (0.95 if s % 4 == 0 else 0.75) * (0.7 + 0.3 * I)
                x = grosse_caisse(style.nom, vel, rng_note("gc", m.index, s))
                if kmot == "demi":
                    x = pb(x, 400)
                P.poser("batterie", x, t0 + s * d16)
                kicks.append(round(t0 + s * d16, 4))
            # montée de grosse caisse à la dernière mesure avant le final
            if m.rang == m.longueur_section - 1 and m.suivante == "final":
                for s in (13, 14, 15):
                    P.poser("batterie", grosse_caisse(style.nom, 0.6, rng_note("gc+", m.index, s)), t0 + s * d16)
                    kicks.append(round(t0 + s * d16, 4))
        if a.get("clap"):
            for s in style.motifs["clap"]:
                P.poser("batterie", claquement(style.nom, 0.55 * (0.7 + 0.3 * I), rng_note("cl", m.index, s)), t0 + s * d16, pan=0.05)
        hmot = a.get("hats")
        if hmot:
            for s in style.motifs.get(f"hats_{hmot}", []):
                acc = 1.0 if s % 4 == 2 else (0.7 if s % 2 == 0 else 0.5)
                vel = 0.45 * acc * (0.6 + 0.4 * I) * (0.5 if hmot == "tic" else 1.0)
                P.poser("batterie", charleston(vel, False, rng_note("hh", m.index, s)), t0 + s * d16, pan=0.25)
            if a.get("ouvert"):
                for s in style.motifs.get("hats_ouvert", []):
                    P.poser("batterie", charleston(0.22, True, rng_note("ho", m.index, s)), t0 + s * d16, pan=0.25)
        if a.get("shaker"):
            for s in style.motifs["shaker"]:
                vel = (0.22 if s % 2 else 0.3) * (0.6 + 0.4 * I)
                P.poser("batterie", shaker(vel, rng_note("sh", m.index, s)), t0 + s * d16, pan=-0.35)
        if a.get("perc") == "rim":
            for s in range(0, 16, 2):
                P.poser("batterie", rim(0.18 if s % 4 else 0.28, rng_note("rim", m.index, s)), t0 + s * d16, pan=-0.2 + 0.4 * ((s // 2) % 2))

        # --- cordes pincées (Karplus-Strong) : arpège sur la disposition de l'accord
        pmot = a.get("pluck")
        if pmot:
            notes_arp = sorted(m.voicing) + [m.voicing[1] + 12, m.voicing[2] + 12]
            ordre = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 3, 5, 4, 3, 2, 1]
            pas_arp = 1 if pmot == "doubles" else 2
            for k, s in enumerate(range(0, 16, pas_arp)):
                note = notes_arp[ordre[k % len(ordre)] % len(notes_arp)]
                cle = (note, k % 3)
                if cle not in cache_corde:
                    cache_corde[cle] = corde(midi_hz(note), 0.9, rng_note("kscache", *cle), style.pluck_brillance, 0.9)
                vel = (0.5 if s % 4 == 0 else 0.36) * v_int
                P.poser("pince", cache_corde[cle] * adsr(len(cache_corde[cle]), 0.001, 0.0, 1.0, 0.2), t0 + s * d16,
                        pan=0.45 * math.sin(k * 0.9), gain=vel)

        # --- leitmotiv : fragments pendant le problème, mélodie entière ensuite
        mot = a.get("motif")
        if mot and m.rang % 2 == 1:
            phrase = {"incomplet": FRAGMENT_INCOMPLET, "tendu": FRAGMENT_TENDU, "entier": FRAGMENT_ENTIER}[mot]
            decal = 12 if mot != "entier" else 0
            for iv, deb, lg in phrase:
                r = rng_note("motif", m.index, deb)
                x = cloche(midi_hz(style.tonique + iv - decal), lg * T + 1.2, r, 0.35 if froid else 0.5)
                P.poser("motif", x * (0.42 if froid else 0.38), t0 + deb * T, pan=0.2)
        mel = style.melodies.get(m.section) if a.get("lead") else None
        if mel:
            for iv, deb, lg in mel[m.rang % len(mel)]:
                r = rng_note("lead", m.index, deb)
                note = style.tonique + iv
                x = cloche(midi_hz(note), lg * T + 1.0, r, 0.55) * 0.5
                k = corde(midi_hz(note), lg * T + 0.5, r, 0.7, 1.2) * 0.35
                x[: len(k)] += k
                P.poser("motif", x * v_int, t0 + deb * T, pan=-0.1)

    # --- traitements des pistes
    nn = P.n
    temps_ech = np.arange(nn) / FS
    ts, fcs = zip(*cut_points)
    fc = np.interp(temps_ech, ts, fcs)
    sc = np.ones(nn)
    for tk in kicks:
        k = echantillons(tk)
        L = min(nn - k, echantillons(0.35))
        if L > 0:
            u = np.arange(L) / FS
            env = np.exp(-u / 0.12) * np.clip(u / 0.004, 0, 1)
            sc[k:k + L] = np.minimum(sc[k:k + L], 1 - style.sidechain * env)
    if "nappe" in P.p:
        P.p["nappe"] = filtre_variable(P.p["nappe"], fc, 0.8) * sc[:, None]
        P.p["nappe"] = reverberation(P.p["nappe"], 0.35, 2.8, 0.5, 101)
    if "piano" in P.p:
        P.p["piano"] = filtre_variable(P.p["piano"], np.minimum(fc * 1.6, 16000), 0.6)
        P.p["piano"] = reverberation(P.p["piano"], 0.25, 2.0, 0.5, 103)
    if "basse" in P.p:
        b = butter(pb(P.p["basse"], 1400), 32, "highpass", 2) * (0.5 + 0.5 * sc)[:, None]
        P.p["basse"] = largeur(b, 0.0)
    if "pince" in P.p:
        x = filtre_variable(P.p["pince"], np.minimum(fc * 2.0, 16000), 0.6)
        x = echo(x, style.temps * 0.75, style.temps * 0.5, 0.32, 0.28, 3200)
        P.p["pince"] = reverberation(x, 0.22, 1.8, 0.6, 107)
    if "motif" in P.p:
        x = echo(P.p["motif"], style.temps * 0.5, style.temps * 0.75, 0.3, 0.22, 4000)
        P.p["motif"] = reverberation(x, 0.3, 2.6, 0.6, 109)
    if "batterie" in P.p:
        P.p["batterie"] = reverberation(butter(P.p["batterie"], 32, "highpass", 2), 0.08, 0.9, 0.5, 113)

    gains = style.gains
    mix = np.zeros((nn, 2))
    niveaux = {}
    for nom, x in P.p.items():
        mix += x * gains.get(nom, 1.0)
        niveaux[nom] = x * gains.get(nom, 1.0)
    mix = mix[:n]
    # coupures de la musique (repère « silence ») : rampes de 8 ms, rien ne claque
    g = np.ones(n)
    for r in reperes:
        if r.get("type") == "silence":
            a, b = float(r["t"]), float(r["t"]) + float(r.get("duree", T))
            ka, kb = min(n, echantillons(a)), min(n, echantillons(b))  # un silence peut déborder la fin du film
            if ka >= n:
                continue  # silence placé après la fin : rien à couper
            ra = echantillons(0.008)
            g[ka:kb] = 0.0
            g[max(0, ka - ra):ka] = np.minimum(g[max(0, ka - ra):ka], np.linspace(1, 0, ka - max(0, ka - ra)))
            fin = min(n, kb + ra)
            g[kb:fin] = np.minimum(g[kb:fin], np.linspace(0, 1, fin - kb))
    mix *= g[:, None]
    mix = fondu(mix, 0.005, 0.8)
    infos = {
        "tempo": style.bpm, "tonique_midi": style.tonique, "mesures": len(mesures),
        "grosses_caisses": kicks,
        "pistes": niveaux,
        "plan": [{"mesure": m.index, "t": round(m.debut, 3), "section": m.section, "accord": m.accord,
                  "voicing": m.voicing, "basse": m.basse} for m in mesures],
    }
    return mix, infos
