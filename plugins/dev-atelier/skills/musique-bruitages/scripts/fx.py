"""Bruitages synthétisés, un générateur par type de repère (liste dans SKILL.md).

Chaque générateur reçoit (rng, paramètres du repère, contexte) et renvoie un signal stéréo
normalisé (crête 1) dont l'attaque est au premier échantillon (sauf « riser », qui culmine à la
fin de sa durée, et les sons de déplacement qui montent progressivement). Le niveau final vient
de NIVEAUX (dBFS de crête avant mastering), du paramètre `gain` (dB) et, pour l'impact, de `force`.

Variations : la graine de chaque occurrence est tirée du type et de l'instant (ms), donc deux
occurrences diffèrent légèrement mais un même repère produit toujours les mêmes octets.
"""
from __future__ import annotations

import sys
import warnings
from dataclasses import dataclass
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from synthe import (FS, adsr, alea, bruit, bruit_brun, bruit_rose, carre, cloche, corde, courbe,  # noqa: E402
                    courbe_exp, decroissance, echantillons, echo, filtre_variable, fondu, lame, largeur,
                    midi_hz, panoramique, pb, pbande, ph, reverberation, sature, scie, sinus, stereo)


@dataclass
class Contexte:
    tonique: int = 62          # note MIDI de la tonique (ré 4)
    bpm: float = 100.0
    fs: int = FS

    @property
    def temps(self) -> float:
        return 60.0 / self.bpm


# Intervalles du logo sonore, en demi-tons au-dessus de la tonique : octave, quinte, neuvième.
MOTIF_LOGO = (12, 7, 14)

# Niveau de crête (dBFS) de chaque type avant mastering : les sons d'interface restent sous la
# musique, les signatures et les impacts passent devant.
NIVEAUX = {
    "impact": -3.0, "whoosh": -10.0, "souffle": -17.0, "riser": -9.0,
    "clic": -17.0, "pop": -14.0, "bulle": -14.0, "tampon": -9.0, "ping": -15.0, "notif": -13.0,
    "frappe": -17.0, "compteur": -18.0, "succes": -12.0, "alerte": -13.0,
    "carillon": -8.0, "logo": -5.0, "portes": -11.0,
    "rame-arrivee": -9.0, "rame-depart": -9.0, "tunnel": -13.0, "volets": -14.0,
    "pas": -17.0, "saut": -14.0, "joie": -13.0, "glitch": -12.0, "tic-tac": -18.0,
}

TYPES_MUSICAUX = {"section", "silence"}  # traités par la musique, pas ici


def _norm(x: np.ndarray) -> np.ndarray:
    return x / (np.max(np.abs(x)) + 1e-12)


def _env_cloche(n: int, pic: float) -> np.ndarray:
    """Enveloppe en cloche asymétrique : montée jusqu'à `pic` (0–1 de la durée), descente plus rapide."""
    u = np.linspace(0, 1, n)
    m = np.where(u < pic, (u / pic) ** 2, ((1 - u) / (1 - pic)) ** 1.5)
    return np.sin(0.5 * np.pi * m) ** 2


def _pan_mobile(x: np.ndarray, depart: float, arrivee: float) -> np.ndarray:
    """Panoramique qui glisse de `depart` à `arrivee` pendant le son (puissance constante)."""
    p = np.linspace(depart, arrivee, len(x))
    th = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], axis=1) * np.sqrt(2)


def _sens(p: dict) -> tuple[float, float]:
    s = str(p.get("sens", "droite")).lower()
    return {"droite": (-0.8, 0.8), "gauche": (0.8, -0.8), "haut": (-0.2, 0.2), "bas": (0.2, -0.2),
            "avant": (0.0, 0.0), "arriere": (0.0, 0.0)}.get(s, (-0.6, 0.6))


def _queue(x: np.ndarray, secondes: float) -> np.ndarray:
    """Allonge un signal de silence pour laisser sonner une réverbération."""
    return np.concatenate([x, np.zeros((echantillons(secondes),) + x.shape[1:])])


# ---------------------------------------------------------------- coups et mouvements

def impact(rng, p, c):
    """Coup marquant : craquement d'attaque, corps grave saturé, chute de sous-grave, queue de salle large."""
    force = float(np.clip(p.get("force", 1.0), 0, 1))
    n = echantillons(2.4)
    t = np.arange(n) / FS
    f0 = 62 * (1 + rng.uniform(-0.03, 0.03))
    sub = np.sin(2 * np.pi * np.cumsum(f0 * (0.55 + 0.45 * np.exp(-t / 0.18)) * 1.0) / FS) * np.exp(-t / (0.45 + 0.4 * force))
    corps = sature(pb(bruit(rng, n), 260, 1.2) * np.exp(-t / 0.07), 3.0) * 0.8
    claque = ph(bruit(rng, n), 1800) * np.exp(-t / 0.006) * 0.7
    tonal = sature(np.sin(2 * np.pi * np.cumsum(f0 * 2 * (1 + 2.0 * np.exp(-t / 0.012))) / FS) * np.exp(-t / 0.12), 2.0) * 0.5
    sec = sub + corps + claque + tonal
    sec = fondu(sec, 0.0003, 0.3)
    x = reverberation(stereo(sec) * 0.9, mix=0.35 + 0.15 * force, duree=2.6, brillance=0.35, graine=11)
    return largeur(x, 1.2)


def whoosh(rng, p, c):
    """Passage d'air : bruit rose dans un passe-bande qui monte puis redescend (effet Doppler), panoramique mobile."""
    d = float(p.get("duree", 0.7))
    n = echantillons(max(d, 0.15))
    u = np.linspace(0, 1, n)
    pic = 0.62 + rng.uniform(-0.05, 0.05)
    fc = 350 * (9 ** np.where(u < pic, u / pic, 1 - (u - pic) / (1 - pic) * 0.6))
    b = bruit_rose(rng, n)
    corps = filtre_variable(b, fc, 1.6, "pbande") * 2.5
    air = filtre_variable(bruit(rng, n), fc * 3, 0.9, "pbande") * 0.4
    x = (corps + air) * _env_cloche(n, pic)
    a, z = _sens(p)
    return reverberation(_queue(_pan_mobile(fondu(x, 0.01, 0.02), a, z), 0.5), 0.15, 1.2, 0.5, 13)


def souffle(rng, p, c):
    """Passage doux : bruit large et sombre, décorrélé à gauche et à droite, enveloppe lente."""
    d = float(p.get("duree", 1.5))
    n = echantillons(max(d, 0.3))
    fc = courbe([(0, 500), (d * 0.5, 1400), (d, 700)], n)
    g = filtre_variable(bruit_rose(rng, n), fc, 0.7)
    dr = filtre_variable(bruit_rose(rng, n), fc * 1.05, 0.7)
    env = _env_cloche(n, 0.45)
    return fondu(np.stack([g, dr], axis=1) * env[:, None], 0.02, 0.05)


def riser(rng, p, c):
    """Montée de tension qui culmine à t + duree : bruit filtré qui s'ouvre, accord en glissando, trémolo qui accélère."""
    d = float(p.get("duree", 2.0))
    n = echantillons(max(d, 0.3))
    u = np.linspace(0, 1, n)
    fc = 180 * (40 ** (u ** 1.6))
    b = filtre_variable(bruit_rose(rng, n), fc, 2.5, "pbande") * 2.0
    base = midi_hz(c.tonique - 12) * 2 ** (u ** 1.4 * 1.5)  # monte d'une octave et demie
    ton = sum(scie(base * r, n) for r in (1.0, 1.498, 2.003)) / 3
    ton = filtre_variable(ton, fc * 1.5, 0.9)
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(2 + 14 * u ** 2) / FS)
    x = (b + 0.7 * ton) * (u ** 2.2) * trem
    x = np.stack([x, np.roll(x, 37)], axis=1)
    return fondu(x, 0.05, 0.004)


def glitch(rng, p, c):
    """Chaos numérique : tranches de 1/32 de temps répétées, réduction de résolution, sauts de panoramique."""
    d = float(p.get("duree", 1.0))
    n = echantillons(max(d, 0.1))
    tranche = max(64, echantillons(c.temps / 8))
    sortie = np.zeros((n, 2))
    pos = 0
    while pos < n:
        k = min(tranche * int(rng.integers(1, 4)), n - pos)
        f = rng.choice([110, 220, 440, 880, 1760]) * rng.uniform(0.97, 1.03)
        motif = 0.6 * np.sign(sinus(f, k)) + 0.5 * bruit(rng, k) if rng.random() < 0.6 else bruit(rng, k)
        pas_ech = int(rng.choice([1, 4, 8, 16]))  # échantillonneur-bloqueur
        motif = np.repeat(motif[::pas_ech], pas_ech)[:k]
        bits = rng.choice([3, 4, 6])
        motif = np.round(motif * 2 ** bits) / 2 ** bits
        if rng.random() < 0.25:
            motif *= 0.0  # trous
        sortie[pos:pos + k] = panoramique(fondu(motif, 0.0008, 0.0008), rng.uniform(-0.9, 0.9))
        pos += k
    return fondu(pb(sortie, 9000), 0.002, 0.01)


# ---------------------------------------------------------------- interface

def clic(rng, p, c):
    """Clic d'interface : éclat de bruit aigu de 2 ms et petite résonance à 2,2 kHz, très court."""
    n = echantillons(0.05)
    t = np.arange(n) / FS
    f = 2200 * rng.uniform(0.92, 1.08)
    x = pbande(bruit(rng, n), 4500, 1.5) * np.exp(-t / 0.0015) * 1.6
    x += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) * 0.6
    x += np.sin(2 * np.pi * 600 * t) * np.exp(-t / 0.004) * 0.3
    return panoramique(fondu(x, 0.0002, 0.005), p.get("pan", 0.0))


def pop(rng, p, c):
    """Apparition : sinus qui glisse vers le haut en 25 ms, attaque nette."""
    n = echantillons(0.16)
    t = np.arange(n) / FS
    f = courbe_exp(320, 950 * rng.uniform(0.95, 1.05), n, 0.25)
    f[echantillons(0.03):] = f[echantillons(0.03)]
    x = sinus(f, n) * decroissance(n, 0.035, 0.0008)
    x += 0.25 * pbande(bruit(rng, n), 3000, 2) * np.exp(-t / 0.002)
    return panoramique(fondu(x, 0.0002, 0.01), p.get("pan", 0.0))


def bulle(rng, p, c):
    """Message reçu : goutte arrondie (glissando 520 → 1040 Hz, légère FM), petite pièce."""
    n = echantillons(0.32)
    t = np.arange(n) / FS
    f = courbe_exp(520, 1040 * rng.uniform(0.97, 1.03), n, 0.18)
    f[echantillons(0.06):] = f[echantillons(0.06)]
    x = np.sin(2 * np.pi * np.cumsum(f) / FS + 0.6 * np.sin(2 * np.pi * np.cumsum(2 * f) / FS) * np.exp(-t / 0.03))
    x *= decroissance(n, 0.07, 0.002)
    y = panoramique(fondu(x, 0.0005, 0.02), p.get("pan", 0.0))
    return reverberation(_queue(y, 0.3), 0.18, 0.8, 0.6, 17)


def tampon(rng, p, c):
    """Tampon encreur : choc sourd, claquement du bois, froissement du papier, petite salle."""
    n = echantillons(0.35)
    t = np.arange(n) / FS
    f = courbe_exp(150, 62, n, 0.3)
    x = sinus(f, n) * np.exp(-t / 0.07)
    x += 0.55 * pbande(bruit(rng, n), 900 * rng.uniform(0.9, 1.1), 1.8) * np.exp(-t / 0.025)
    x += 0.25 * ph(bruit(rng, n), 4000) * np.exp(-t / 0.05)
    x = sature(x, 1.8)
    return reverberation(_queue(stereo(fondu(x, 0.0003, 0.02)), 0.3), 0.12, 0.6, 0.4, 19)


def ping(rng, p, c):
    """Ping : une note de cloche sur la quinte aiguë de la tonalité, écho court."""
    f = midi_hz(c.tonique + 19)
    x = cloche(f, 0.9, rng, 0.5)
    y = panoramique(x, p.get("pan", 0.0))
    return echo(_queue(y, 0.4), c.temps * 0.75, c.temps * 0.5, 0.25, 0.2, 5000)


def notif(rng, p, c):
    """Notification : deux lames de marimba montantes (quinte puis octave de la tonique), 90 ms d'écart."""
    a, b = midi_hz(c.tonique + 19), midi_hz(c.tonique + 24)
    n = echantillons(0.6)
    x = np.zeros(n)
    x[: echantillons(0.5)] += lame(a, 0.5, rng, 0.6)
    k = echantillons(0.09 * rng.uniform(0.95, 1.05))
    x[k:k + echantillons(0.5)] += 0.9 * lame(b, 0.5, rng, 0.6)[: n - k]
    return panoramique(fondu(x, 0.0003, 0.02), p.get("pan", 0.0))


def frappe(rng, p, c):
    """Rafale de frappe : touches à intervalles irréguliers, timbre variable, barre d'espace parfois."""
    d = float(p.get("duree", 1.5))
    n = echantillons(d + 0.1)
    sortie = np.zeros((n, 2))
    pos = 0.0
    while pos < d:
        k = echantillons(pos)
        m = echantillons(0.05)
        t = np.arange(m) / FS
        espace = rng.random() < 0.12
        fc = rng.uniform(1600, 4200) * (0.6 if espace else 1.0)
        touche = pbande(bruit(rng, m), fc, 1.4) * np.exp(-t / (0.006 if not espace else 0.012))
        touche += 0.5 * np.sin(2 * np.pi * rng.uniform(170, 260) * t) * np.exp(-t / 0.01)
        touche *= rng.uniform(0.55, 1.0)
        ajout = panoramique(fondu(touche, 0.0002, 0.004), rng.uniform(-0.35, 0.35))
        fin = min(n, k + m)
        sortie[k:fin] += ajout[: fin - k]
        pos += rng.gamma(4.0, 0.022) + (0.12 if rng.random() < 0.08 else 0.0)
    return sortie


def compteur(rng, p, c):
    """Défilement de chiffres : tics de plus en plus serrés puis qui ralentissent, hauteur qui monte, note finale."""
    d = float(p.get("duree", 1.5))
    n = echantillons(d + 0.6)
    sortie = np.zeros(n)
    ticks = []
    t = 0.0
    while t < d:
        u = t / d
        ticks.append(t)
        t += 0.075 - 0.05 * np.sin(np.pi * u)  # 13 à 40 tics par seconde
    for i, t0 in enumerate(ticks):
        u = t0 / d
        f = midi_hz(c.tonique + 24) * 2 ** (u * 7 / 12)
        m = echantillons(0.03)
        tt = np.arange(m) / FS
        bip = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt / 0.008)
        k = echantillons(t0)
        sortie[k:k + m] += bip[: n - k] * (0.6 + 0.4 * u)
    k = echantillons(d)
    fin = lame(midi_hz(c.tonique + 31), 0.5, rng, 0.4)
    sortie[k:k + len(fin)] += fin[: n - k]
    return stereo(fondu(sortie, 0.0005, 0.02))


def succes(rng, p, c):
    """Confirmation : arpège majeur montant (1, 3, 5, 8) en cloches, 70 ms entre les notes, réverbération claire."""
    n = echantillons(1.4)
    x = np.zeros((n, 2))
    for i, iv in enumerate((12, 16, 19, 24)):
        note = cloche(midi_hz(c.tonique + iv), 1.0, rng, 0.45) * (0.75 + 0.08 * i)
        k = echantillons(0.07 * i)
        x[k:k + len(note)] += panoramique(note, -0.3 + 0.2 * i)[: n - k]
    return reverberation(x, 0.25, 1.5, 0.7, 23)


def alerte(rng, p, c):
    """Avertissement doux : deux notes qui descendent d'un ton (quinte puis quarte), timbre feutré, deux fois."""
    n = echantillons(0.9)
    x = np.zeros(n)
    for i, (iv, t0) in enumerate(((19, 0.0), (17, 0.16), (19, 0.42), (17, 0.58))):
        m = echantillons(0.22)
        f = midi_hz(c.tonique + iv)
        v = pb(carre(f, m) * 0.6 + sinus(f, m), 2400) * adsr(m, 0.004, 0.05, 0.6, 0.08)
        k = echantillons(t0)
        x[k:k + m] += v * (1.0 if i < 2 else 0.7)
    return reverberation(stereo(fondu(x, 0.0005, 0.02)), 0.15, 0.9, 0.5, 29)


# ---------------------------------------------------------------- signature RedLine

def carillon(rng, p, c):
    """Arrivée en station : le motif du logo (octave, quinte, neuvième) en cloches, sur des croches."""
    croche = c.temps / 2
    n = echantillons(2 * croche + 2.0)
    x = np.zeros((n, 2))
    for i, iv in enumerate(MOTIF_LOGO):
        note = cloche(midi_hz(c.tonique + iv), 2.0, rng, 0.55) * (1.0 if i != 1 else 0.85)
        note += 0.18 * cloche(midi_hz(c.tonique + iv + 12), 2.0, rng, 0.3)
        k = echantillons(i * croche)
        x[k:k + len(note)] += panoramique(note, (-0.25, 0.0, 0.25)[i])[: n - k]
    return reverberation(_queue(x, 0.6), 0.3, 2.0, 0.6, 31)


def logo(rng, p, c):
    """Signature complète : motif en cloches doublé à l'octave, accord de nappe qui s'ouvre (tonique add9),
    basse et sous-grave, coup sourd sous la première note, longue réverbération."""
    croche = c.temps / 2
    duree = 2 * croche + 4.0
    n = echantillons(duree)
    t = np.arange(n) / FS
    x = np.zeros((n, 2))
    for i, iv in enumerate(MOTIF_LOGO):
        k = echantillons(i * croche)
        note = cloche(midi_hz(c.tonique + iv), duree - i * croche, rng, 0.6)
        note += 0.3 * cloche(midi_hz(c.tonique + iv + 12), duree - i * croche, rng, 0.35)
        frappee = lame(midi_hz(c.tonique + iv), 0.6, rng, 0.3)
        note[: len(frappee)] += 0.35 * frappee
        x[k:k + len(note)] += panoramique(note, (-0.2, 0.0, 0.2)[i])
    # nappe : tonique, quinte, neuvième, tierce (accord add9) qui s'ouvre à partir de la troisième note
    k3 = echantillons(2 * croche)
    m = n - k3
    nappe = np.zeros((m, 2))
    for j, iv in enumerate((0, 7, 14, 16, 12)):
        for dc in (-0.07, 0.07):
            v = scie(midi_hz(c.tonique + iv) * 2 ** (dc / 12), m)
            nappe += panoramique(v, dc * 8)
    fc = courbe([(0, 400), (0.8, 2400), (m / FS, 900)], m)
    nappe = filtre_variable(nappe, fc, 0.7) * adsr(m, 0.35, 0.5, 0.7, 2.2)[:, None] * 0.12
    x[k3:] += nappe
    basse = sinus(midi_hz(c.tonique - 24), n) * adsr(n, 0.01, 0.4, 0.6, 2.5) * 0.8
    sous = sinus(courbe_exp(90, 45, n, 0.3), n) * np.exp(-t / 0.35) * 0.7
    x += stereo(basse + sous)
    return reverberation(fondu(x, 0.0005, 0.4), 0.32, 3.0, 0.55, 37)


# ---------------------------------------------------------------- métro (évoqué, jamais imité)

def portes(rng, p, c):
    """Portes : chuintement pneumatique, glissement du vantail, butée (fermeture) ou déverrouillage (ouverture).

    Aucun signal sonore d'avertissement : on évite toute ressemblance avec une rame réelle.
    """
    ouverture = str(p.get("action", "fermeture")).lower().startswith("ouv")
    d = 1.1
    n = echantillons(d + 0.4)
    t = np.arange(n) / FS
    souffle_env = courbe([(0, 0), (0.03, 1), (0.25, 0.6), (0.7, 0.15), (d, 0)], n)
    chuint = filtre_variable(bruit(rng, n), courbe([(0, 3800), (d, 2400)], n), 1.2, "pbande") * souffle_env * 0.9
    glisse_env = courbe([(0, 0), (0.12, 0), (0.25, 1), (0.85, 0.8), (0.95, 0)], n)
    glisse = pb(bruit_brun(rng, n), 260, 1.5) * glisse_env * 1.4
    glisse += pbande(bruit(rng, n), 700, 3) * glisse_env * 0.25 * (1 + 0.5 * np.sin(2 * np.pi * 23 * t))
    x = chuint + glisse
    if ouverture:
        k = 0
        m = echantillons(0.06)
        tt = np.arange(m) / FS
        x[k:k + m] += (0.8 * pbande(bruit(rng, m), 2500, 3) + np.sin(2 * np.pi * 420 * tt)) * np.exp(-tt / 0.008)
    else:
        k = echantillons(0.92)
        m = echantillons(0.35)
        tt = np.arange(m) / FS
        choc = np.sin(2 * np.pi * courbe_exp(110, 55, m, 0.4).cumsum() / FS) * np.exp(-tt / 0.06) * 1.6
        choc += 0.6 * pbande(bruit(rng, m), 1300, 2) * np.exp(-tt / 0.02)
        x[k:k + m] += sature(choc, 1.5)
    y = largeur(np.stack([x, np.roll(x, 61)], axis=1), 0.8)
    y = panoramique(y, p.get("pan", 0.0))
    return reverberation(fondu(y, 0.001, 0.05), 0.18, 1.4, 0.4, 41)


def _roulement(rng, n: int, intensite: np.ndarray, vitesse: np.ndarray) -> np.ndarray:
    """Roulement de rame : grondement brun, sifflement de moteur qui suit la vitesse, chocs des joints de rail."""
    t = np.arange(n) / FS
    gronde = pb(bruit_brun(rng, n), 160, 0.9) * 1.8 + pb(bruit_rose(rng, n), 500, 0.7) * 0.4
    f_moteur = 180 + 520 * vitesse
    moteur = sum(a * sinus(f_moteur * h, n) for h, a in ((1, 0.12), (2.02, 0.06), (3.01, 0.03)))
    joints = np.zeros(n)
    pos = 0.05
    ecart_joint = 2.2  # mètres virtuels entre chocs, rythme deux par deux (bogies)
    while pos < n / FS:
        k = echantillons(pos)
        v = vitesse[min(k, n - 1)]
        if v < 0.04:
            pos += 0.1
            continue
        for dec in (0.0, 0.11 / (0.3 + v)):
            kk = k + echantillons(dec)
            m = echantillons(0.05)
            if kk + m >= n:
                continue
            tt = np.arange(m) / FS
            joints[kk:kk + m] += (np.sin(2 * np.pi * 95 * tt) + 0.6 * pbande(bruit(rng, m), 1500, 2)) * np.exp(-tt / 0.012) * (0.4 + 0.6 * v)
        pos += ecart_joint / (2.0 + 16 * v)
    return (gronde + moteur + 0.45 * joints) * intensite


def rame_arrivee(rng, p, c):
    """Rame qui entre en station : approche, freinage (sifflement qui descend, chocs qui ralentissent), soupir d'air."""
    d = float(p.get("duree", 2.0))
    n = echantillons(max(d, 0.5))
    u = np.linspace(0, 1, n)
    vitesse = np.clip(1 - u ** 1.3, 0, 1)
    intensite = np.clip(u * 1.8, 0, 1) ** 1.5 * (1 - 0.6 * u ** 3)
    x = _roulement(rng, n, intensite, vitesse)
    m = echantillons(0.9)
    soupir = pbande(bruit(rng, m), 3000, 0.8) * adsr(m, 0.02, 0.2, 0.5, 0.6) * 0.5
    x = np.concatenate([x, np.zeros(echantillons(0.6))])
    k = n - echantillons(0.3)
    x[k:k + m] += soupir[: len(x) - k]
    y = _pan_mobile(x, -0.7, 0.0)
    return reverberation(fondu(y, 0.05, 0.1), 0.2, 2.0, 0.4, 43)


def rame_depart(rng, p, c):
    """Rame qui quitte la station : démarrage, sifflement qui monte, chocs qui accélèrent, éloignement."""
    d = float(p.get("duree", 2.0))
    n = echantillons(max(d, 0.5))
    u = np.linspace(0, 1, n)
    vitesse = np.clip(u ** 1.2, 0, 1)
    intensite = (0.25 + 0.75 * np.clip(u * 2.5, 0, 1)) * (1 - u ** 2.5 * 0.85)
    x = _roulement(rng, n, intensite, vitesse)
    y = _pan_mobile(x, 0.0, 0.8)
    return reverberation(fondu(y, 0.08, 0.15), 0.2, 2.0, 0.4, 47)


def tunnel(rng, p, c):
    """Passage en tunnel : grondement enfermé (filtre en peigne, résonance de tube), lumières qui défilent à chaque temps."""
    d = float(p.get("duree", 2.0))
    n = echantillons(max(d, 0.5))
    base = pb(bruit_brun(rng, n), 300, 0.8) * 1.5 + pb(bruit_rose(rng, n), 900) * 0.3
    D = echantillons(0.0085)
    y = base.copy()
    for i in range(D, n, D):  # peigne à réinjection (résonance de tube, ≈ 118 Hz)
        j = min(n, i + D)
        y[i:j] += 0.55 * y[i - D:j - D]
    y = _norm(y)
    lum = np.zeros(n)
    pas_t = c.temps
    k = 0
    while k * pas_t < d:
        a = echantillons(k * pas_t)
        m = min(echantillons(0.25), n - a)
        if m > 10:
            lum[a:a + m] += filtre_variable(bruit(rng, m), courbe_exp(1200, 4000, m), 2.0, "pbande") * _env_cloche(m, 0.4) * 0.5
        k += 1
    x = y + lum
    env = courbe([(0, 0), (min(0.4, d / 3), 1), (max(d - 0.5, d * 0.6), 1), (d, 0)], n)
    x = np.stack([x, np.roll(x, 113)], axis=1) * env[:, None]
    return fondu(x, 0.02, 0.05)


def volets(rng, p, c):
    """Tableau des départs à volets : plusieurs colonnes de palettes qui claquent puis s'arrêtent l'une après l'autre."""
    d = float(p.get("duree", 1.5))
    n = echantillons(d + 0.2)
    x = np.zeros((n, 2))
    colonnes = 6
    m = echantillons(0.03)
    tt = np.arange(m) / FS
    for col in range(colonnes):
        arret = d * rng.uniform(0.55, 1.0)
        pan_c = -0.7 + 1.4 * col / (colonnes - 1)
        fc = rng.uniform(2200, 3600)
        t0 = rng.uniform(0, 0.04)
        while t0 < arret:
            k = echantillons(t0)
            palette = pbande(bruit(rng, m), fc * rng.uniform(0.9, 1.1), 3) * np.exp(-tt / 0.003)
            palette += 0.3 * np.sin(2 * np.pi * fc * 0.5 * tt) * np.exp(-tt / 0.005)
            fin = min(n, k + m)
            x[k:fin] += panoramique(palette, pan_c)[: fin - k] * rng.uniform(0.6, 1.0)
            ralenti = 1 + 2.5 * max(0.0, (t0 - (arret - 0.25)) / 0.25)
            t0 += rng.uniform(0.022, 0.034) * ralenti
    return reverberation(fondu(x, 0.0005, 0.02), 0.1, 0.7, 0.6, 53)


# ---------------------------------------------------------------- Filou

def pas(rng, p, c):
    """Pas de Filou : petit choc arrondi et frottement léger."""
    n = echantillons(0.12)
    t = np.arange(n) / FS
    x = sinus(courbe_exp(180 * rng.uniform(0.9, 1.1), 85, n, 0.3), n) * np.exp(-t / 0.025)
    x += 0.35 * pbande(bruit(rng, n), 1200 * rng.uniform(0.85, 1.15), 1.5) * np.exp(-t / 0.018)
    return panoramique(fondu(x, 0.0003, 0.01), p.get("pan", 0.0))


def saut(rng, p, c):
    """Saut : élan (glissando vers le haut, légère FM de ressort) et petit souffle."""
    n = echantillons(0.35)
    t = np.arange(n) / FS
    f = courbe_exp(260, 820 * rng.uniform(0.96, 1.04), n, 0.6)
    ressort = 1 + 0.04 * np.sin(2 * np.pi * 28 * t)
    x = sinus(f * ressort, n) * adsr(n, 0.008, 0.1, 0.5, 0.18) * 0.8
    x += 0.4 * filtre_variable(bruit(rng, n), f * 3, 1.2, "pbande") * _env_cloche(n, 0.3)
    return panoramique(fondu(x, 0.0005, 0.02), p.get("pan", 0.0))


def joie(rng, p, c):
    """Joie : pluie de notes de la gamme pentatonique majeure en cloches et cordes pincées, scintillement."""
    n = echantillons(1.4)
    x = np.zeros((n, 2))
    penta = (12, 14, 16, 19, 21, 24, 26, 28, 31)
    for i in range(7):
        iv = penta[min(len(penta) - 1, i + int(rng.integers(0, 2)))]
        ecart = rng.uniform(0, 0.012)  # tiré à chaque note, même la première : la suite aléatoire ne change pas
        k = echantillons(0.05 * i + (ecart if i else 0.0))  # première note sur le repère (attaque au premier échantillon)
        if i % 2:
            note = cloche(midi_hz(c.tonique + iv), 0.9, rng, 0.4)
        else:
            note = corde(midi_hz(c.tonique + iv), 0.9, rng, 0.8, 0.8)
        x[k:k + len(note)] += panoramique(note, rng.uniform(-0.6, 0.6))[: n - k] * (0.9 - 0.06 * i)
    return reverberation(fondu(x, 0.0005, 0.05), 0.25, 1.3, 0.7, 59)


def tic_tac(rng, p, c):
    """Horloge : un coup par temps à partir de t, « tic » aigu et « tac » plus grave en alternance (bois résonant)."""
    d = float(p.get("duree", 2.4))
    n = echantillons(d + 0.1)
    x = np.zeros(n)
    m = echantillons(0.04)
    tt = np.arange(m) / FS
    k = 0
    while k * c.temps < d - 1e-6:
        f = 3100 if k % 2 == 0 else 2150
        coup = pbande(bruit(rng, m), f * rng.uniform(0.98, 1.02), 9) * np.exp(-tt / 0.008) * 3
        coup += 0.25 * np.sin(2 * np.pi * (f / 4) * tt) * np.exp(-tt / 0.004)
        a = echantillons(k * c.temps)
        x[a:a + m] += fondu(coup, 0.0002, 0.005)[: n - a]
        k += 1
    return panoramique(x, p.get("pan", 0.0))


GENERATEURS = {
    "impact": impact, "whoosh": whoosh, "souffle": souffle, "riser": riser, "glitch": glitch,
    "clic": clic, "pop": pop, "bulle": bulle, "tampon": tampon, "ping": ping, "notif": notif,
    "frappe": frappe, "compteur": compteur, "succes": succes, "alerte": alerte,
    "carillon": carillon, "logo": logo, "portes": portes,
    "rame-arrivee": rame_arrivee, "rame-depart": rame_depart, "tunnel": tunnel, "volets": volets,
    "pas": pas, "saut": saut, "joie": joie, "tic-tac": tic_tac,
}


def niveau_db(r: dict) -> float:
    """Niveau de crête d'un repère : niveau du type + gain, l'impact dépend aussi de sa force."""
    niv = NIVEAUX[r["type"]] + float(r.get("gain", 0.0))
    if r["type"] == "impact":
        niv += 12 * np.log10(0.25 + 0.75 * float(np.clip(r.get("force", 1.0), 0, 1)))
    return niv


def son(r: dict, c: Contexte) -> np.ndarray | None:
    """Son d'un repère, au niveau final (stéréo), ou None si le type n'est pas un bruitage."""
    g = GENERATEURS.get(r.get("type"))
    if g is None:
        return None
    rng = alea(r["type"], int(round(float(r["t"]) * 1000)))
    x = stereo(g(rng, r, c))
    crete = np.max(np.abs(x))
    return x / (crete + 1e-12) * 10 ** (niveau_db(r) / 20)


def avance(r: dict) -> float:
    """Décalage de placement (s) : le riser commence à t et culmine à t + duree, rien à corriger ici."""
    return 0.0


def rendre(reperes: list, duree: float, c: Contexte) -> tuple[np.ndarray, list]:
    """Piste des bruitages complète et journal des repères (joué, musique, ignoré)."""
    n = echantillons(duree)
    piste = np.zeros((n, 2))
    journal = []
    for r in reperes:
        typ = r.get("type")
        if typ in TYPES_MUSICAUX:
            journal.append({"t": r["t"], "type": typ, "etat": "musique"})
            continue
        if typ not in GENERATEURS:
            warnings.warn(f"repère de type inconnu ignoré : {typ!r} à {r.get('t')} s")
            journal.append({"t": r.get("t"), "type": typ, "etat": "ignoré (type inconnu)"})
            continue
        x = son(r, c)
        k = echantillons(float(r["t"]) + avance(r))
        fin = min(n, k + len(x))
        if fin > k:
            piste[k:fin] += fondu(x[: fin - k], 0.0, 0.01) if fin - k < len(x) else x
        journal.append({"t": r["t"], "type": typ, "etat": "joué", "niveau_dbfs": round(niveau_db(r), 1)})
    return piste, journal
