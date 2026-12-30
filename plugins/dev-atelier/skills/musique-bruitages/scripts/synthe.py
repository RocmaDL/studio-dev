"""Primitives de synthèse sonore numérique (numpy et scipy, aucun échantillon externe).

Tout est en flottant 64 bits, fréquence d'échantillonnage FS = 48 kHz. Un signal mono est un
tableau (n,), un signal stéréo un tableau (n, 2). Toute part aléatoire passe par un générateur
numpy initialisé par une graine explicite : le même appel produit les mêmes octets.
"""
from __future__ import annotations

import wave
import zlib
from functools import lru_cache

import numpy as np
from scipy import signal

FS = 48000


# ---------------------------------------------------------------- utilitaires

def graine_de(*parties) -> int:
    """Graine déterministe tirée d'un texte (type de repère, instant arrondi à la ms, etc.)."""
    texte = "|".join(str(p) for p in parties)
    return zlib.crc32(texte.encode("utf-8")) & 0xFFFFFFFF


def alea(*parties) -> np.random.Generator:
    return np.random.default_rng(graine_de(*parties))


def db(x):
    """Décibels vers gain linéaire."""
    return 10.0 ** (np.asarray(x, dtype=float) / 20.0)


def vers_db(x, plancher=-150.0):
    x = np.maximum(np.abs(np.asarray(x, dtype=float)), 1e-30)
    return np.maximum(20.0 * np.log10(x), plancher)


def echantillons(secondes: float, fs: int = FS) -> int:
    return max(0, int(round(secondes * fs)))


def midi_hz(m):
    return 440.0 * 2.0 ** ((np.asarray(m, dtype=float) - 69.0) / 12.0)


def stereo(x: np.ndarray) -> np.ndarray:
    """Mono vers stéréo (copie), stéréo inchangé."""
    return x if x.ndim == 2 else np.stack([x, x], axis=1)


def panoramique(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Panoramique à puissance constante, gain 1 au centre (−1 gauche, +1 droite)."""
    pan = float(np.clip(pan, -1.0, 1.0))
    theta = (pan + 1.0) * np.pi / 4.0
    g = np.sqrt(2.0)
    if x.ndim == 2:  # balance d'un signal déjà stéréo
        return x * np.array([min(1.0, g * np.cos(theta)), min(1.0, g * np.sin(theta))])
    return np.stack([x * g * np.cos(theta), x * g * np.sin(theta)], axis=1)


def largeur(x: np.ndarray, w: float) -> np.ndarray:
    """Largeur stéréo par milieu-côtés : w = 0 mono, 1 inchangé, > 1 élargi."""
    m = 0.5 * (x[:, 0] + x[:, 1])
    s = 0.5 * (x[:, 0] - x[:, 1]) * w
    return np.stack([m + s, m - s], axis=1)


def ajouter(dest: np.ndarray, src: np.ndarray, debut: int) -> None:
    """Ajoute src dans dest à partir de l'échantillon debut, en coupant ce qui dépasse."""
    if debut >= len(dest) or len(src) == 0:
        return
    if debut < 0:
        src = src[-debut:]
        debut = 0
    fin = min(len(dest), debut + len(src))
    dest[debut:fin] += src[: fin - debut]


def fondu(x: np.ndarray, entree: float = 0.002, sortie: float = 0.005, fs: int = FS) -> np.ndarray:
    """Fondus en cosinus aux extrémités : supprime tout clic de raccord."""
    x = x.copy()
    n = len(x)
    for duree, debut in ((entree, True), (sortie, False)):
        k = min(n, echantillons(duree, fs))
        if k < 2:
            continue
        r = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, k))
        if x.ndim == 2:
            r = r[:, None]
        if debut:
            x[:k] *= r
        else:
            x[n - k:] *= r[::-1]
    return x


# ---------------------------------------------------------------- oscillateurs

def phase(f, n: int, fs: int = FS, phi0: float = 0.0) -> np.ndarray:
    """Phase normalisée (en tours) d'une fréquence constante ou variable (tableau de n valeurs)."""
    f = np.broadcast_to(np.asarray(f, dtype=float), (n,))
    return phi0 + np.concatenate([[0.0], np.cumsum(f[:-1])]) / fs


def sinus(f, n: int, fs: int = FS, phi0: float = 0.0) -> np.ndarray:
    return np.sin(2 * np.pi * phase(f, n, fs, phi0))


def _polyblep(t: np.ndarray, dt: np.ndarray) -> np.ndarray:
    """Correction polyBLEP (réduit le repliement des formes d'onde à discontinuité)."""
    c = np.zeros_like(t)
    a = t < dt
    u = t[a] / dt[a]
    c[a] = u + u - u * u - 1.0
    b = t > 1.0 - dt
    u = (t[b] - 1.0) / dt[b]
    c[b] = u * u + u + u + 1.0
    return c


def scie(f, n: int, fs: int = FS, phi0: float = 0.0) -> np.ndarray:
    """Dent de scie à bande limitée (polyBLEP)."""
    f = np.broadcast_to(np.asarray(f, dtype=float), (n,))
    t = np.mod(phase(f, n, fs, phi0), 1.0)
    dt = np.clip(f / fs, 1e-9, 0.5)
    return 2.0 * t - 1.0 - _polyblep(t, dt)


def carre(f, n: int, fs: int = FS, phi0: float = 0.0, rapport: float = 0.5) -> np.ndarray:
    """Impulsion rectangulaire à bande limitée (différence de deux dents de scie)."""
    return 0.5 * (scie(f, n, fs, phi0) - scie(f, n, fs, phi0 + rapport))


def triangle(f, n: int, fs: int = FS, phi0: float = 0.0) -> np.ndarray:
    t = np.mod(phase(f, n, fs, phi0), 1.0)
    return 1.0 - 4.0 * np.abs(t - 0.5)


def fm(fc, rapport: float, indice, n: int, fs: int = FS, retour: float = 0.0) -> np.ndarray:
    """Synthèse FM à deux opérateurs (porteuse fc, modulante fc × rapport, indice constant ou tableau)."""
    pm = sinus(np.asarray(fc, dtype=float) * rapport, n, fs)
    if retour:
        pm = np.sin(2 * np.pi * phase(np.asarray(fc, dtype=float) * rapport, n, fs) + retour * pm)
    return np.sin(2 * np.pi * phase(fc, n, fs) + np.broadcast_to(indice, (n,)) * pm)


def bruit(rng: np.random.Generator, n: int) -> np.ndarray:
    return rng.uniform(-1.0, 1.0, n)


_ROSE_B = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
_ROSE_A = [1.0, -2.494956002, 2.017265875, -0.522189400]


def bruit_rose(rng: np.random.Generator, n: int) -> np.ndarray:
    y = signal.lfilter(_ROSE_B, _ROSE_A, rng.standard_normal(n + 2000))[2000:]
    return y / (np.max(np.abs(y)) + 1e-12)


def bruit_brun(rng: np.random.Generator, n: int) -> np.ndarray:
    y = signal.lfilter([1.0], [1.0, -0.995], rng.standard_normal(n + 4000))[4000:]
    y = y - np.mean(y)
    return y / (np.max(np.abs(y)) + 1e-12)


# ---------------------------------------------------------------- enveloppes

def adsr(n: int, a: float, d: float, s: float, r: float, fs: int = FS, courbe: float = 4.0) -> np.ndarray:
    """Enveloppe ADSR de n échantillons ; la chute de relâchement occupe les r dernières secondes.

    Attaque en sinus (sans angle), déclin et relâchement exponentiels (courbe = raideur).
    """
    na, nd, nr = echantillons(a, fs), echantillons(d, fs), echantillons(r, fs)
    na = max(1, min(na, n))
    nr = min(nr, max(0, n - na))
    nd = min(nd, max(0, n - na - nr))
    ns = n - na - nd - nr
    env = np.empty(n)
    env[:na] = np.sin(0.5 * np.pi * np.linspace(0, 1, na, endpoint=False)) if na > 1 else 1.0
    if nd:
        u = np.linspace(0, 1, nd, endpoint=False)
        env[na:na + nd] = s + (1 - s) * (np.exp(-courbe * u) - np.exp(-courbe)) / (1 - np.exp(-courbe))
    env[na + nd:na + nd + ns] = s
    if nr:
        depart = env[na + nd + ns - 1] if na + nd + ns > 0 else s
        u = np.linspace(0, 1, nr)
        env[n - nr:] = depart * (np.exp(-courbe * u) - np.exp(-courbe)) / (1 - np.exp(-courbe))
    return env


def decroissance(n: int, tau: float, attaque: float = 0.001, fs: int = FS) -> np.ndarray:
    """Attaque brève puis décroissance exponentielle de constante tau (s)."""
    t = np.arange(n) / fs
    env = np.exp(-t / max(tau, 1e-4))
    na = max(1, echantillons(attaque, fs))
    if na < n:
        env[:na] *= np.sin(0.5 * np.pi * np.linspace(0, 1, na, endpoint=False))
    return env


def courbe(points, n: int, fs: int = FS) -> np.ndarray:
    """Automation linéaire par points (temps en s, valeur)."""
    ts, vs = zip(*points)
    return np.interp(np.arange(n) / fs, ts, vs)


def courbe_exp(debut: float, fin: float, n: int, forme: float = 1.0) -> np.ndarray:
    """Glissement exponentiel de debut à fin (fréquences), forme > 1 accélère la fin."""
    u = np.linspace(0.0, 1.0, max(n, 1)) ** forme
    return debut * (fin / debut) ** u


# ---------------------------------------------------------------- filtres (biquads RBJ)

def biquad(kind: str, fc: float, q: float = 0.707, gain_db: float = 0.0, fs: int = FS) -> np.ndarray:
    """Coefficients d'un biquad du « Audio EQ Cookbook » (R. Bristow-Johnson), forme sos (1, 6)."""
    fc = float(np.clip(fc, 10.0, 0.49 * fs))
    w0 = 2 * np.pi * fc / fs
    cw, sw = np.cos(w0), np.sin(w0)
    alpha = sw / (2 * q)
    A = 10 ** (gain_db / 40)
    if kind == "pb":
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "ph":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "pbande":  # gain unitaire au sommet
        b = [alpha, 0, -alpha]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "cloche":
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]; a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    elif kind in ("plateau_bas", "plateau_haut"):
        sq = 2 * np.sqrt(A) * alpha
        if kind == "plateau_bas":
            b = [A * ((A + 1) - (A - 1) * cw + sq), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sq)]
            a = [(A + 1) + (A - 1) * cw + sq, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sq]
        else:
            b = [A * ((A + 1) + (A - 1) * cw + sq), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sq)]
            a = [(A + 1) - (A - 1) * cw + sq, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sq]
    else:
        raise ValueError(f"filtre inconnu : {kind}")
    b = np.asarray(b) / a[0]
    a = np.asarray(a) / a[0]
    return np.concatenate([b, a])[None, :]


def filtrer(x: np.ndarray, sos: np.ndarray) -> np.ndarray:
    return signal.sosfilt(sos, x, axis=0)


def pb(x, fc, q=0.707):
    return filtrer(x, biquad("pb", fc, q))


def ph(x, fc, q=0.707):
    return filtrer(x, biquad("ph", fc, q))


def pbande(x, fc, q=1.0):
    return filtrer(x, biquad("pbande", fc, q))


def butter(x, fc, kind="lowpass", ordre=4):
    sos = signal.butter(ordre, fc, btype=kind, fs=FS, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def filtre_variable(x: np.ndarray, fc, q: float = 0.707, kind: str = "pb", bloc: int = 128) -> np.ndarray:
    """Biquad à fréquence de coupure variable (tableau d'une valeur par échantillon ou scalaire).

    Traitement par blocs de `bloc` échantillons : coefficients recalculés à chaque bloc, état
    conservé d'un bloc à l'autre (forme transposée), donc pas de discontinuité.
    """
    n = len(x)
    fc = np.broadcast_to(np.asarray(fc, dtype=float), (n,))
    y = np.empty_like(x)
    zi = np.zeros((1, 2) + x.shape[1:])
    # coefficients mis en cache par fréquence arrondie (≈ 1/8 de demi-ton)
    for i in range(0, n, bloc):
        j = min(n, i + bloc)
        f = fc[(i + j) // 2]
        cle = int(round(np.log2(max(f, 10.0)) * 96))
        sos = _sos_cache(kind, cle, q)
        y[i:j], zi = signal.sosfilt(sos, x[i:j], axis=0, zi=zi)
    return y


@lru_cache(maxsize=8192)
def _sos_cache(kind: str, cle: int, q: float) -> np.ndarray:
    return biquad(kind, 2.0 ** (cle / 96.0), q)


def sature(x: np.ndarray, pilote: float = 2.0) -> np.ndarray:
    """Saturation douce (tangente hyperbolique normalisée)."""
    return np.tanh(pilote * x) / np.tanh(pilote)


# ---------------------------------------------------------------- cordes pincées (Karplus-Strong)

def corde(f: float, duree: float, rng: np.random.Generator, brillance: float = 0.6,
          t60: float = 1.5, fs: int = FS) -> np.ndarray:
    """Corde pincée de Karplus-Strong, accord fractionnaire par interpolation linéaire.

    Boucle : y[n] = x[n] + g · (h0·y[n−D] + h1·y[n−D−1] + h2·y[n−D−2]), où h est la convolution
    du moyenneur (1 + z⁻¹)/2 et de l'interpolateur ; délai total D + 0,5 + fr = fs / f.
    Le filtre de boucle ne dépend que d'échantillons antérieurs d'au moins D : calcul par blocs
    de D échantillons, vectorisé.
    """
    n = echantillons(duree, fs)
    N = fs / f
    D = int(np.floor(N - 0.5))
    fr = N - 0.5 - D
    h = np.convolve([0.5, 0.5], [1.0 - fr, fr])
    g = 10.0 ** (-3.0 / (f * t60))
    exc = rng.uniform(-1, 1, D)
    # brillance : excitation plus ou moins filtrée (attaque au doigt ou au médiator)
    a = 0.05 + 0.9 * (1 - brillance)
    exc = signal.lfilter([1 - a], [1, -a], exc)
    exc -= exc.mean()
    y = np.zeros(n + D + 2)
    y[2:2 + D] = exc  # deux zéros en tête pour l'accès y[n−D−2]
    pos = 2 + D
    fin = n + 2
    while pos < fin:
        k = min(D, fin - pos)
        y[pos:pos + k] = g * (h[0] * y[pos - D:pos - D + k] + h[1] * y[pos - D - 1:pos - D - 1 + k]
                              + h[2] * y[pos - D - 2:pos - D - 2 + k])
        pos += k
    y = y[2:2 + n]
    return y / (np.max(np.abs(y)) + 1e-12)


# ---------------------------------------------------------------- espace : réverbération et écho

@lru_cache(maxsize=8)
def reponse_impulsionnelle(duree: float = 2.2, brillance: float = 0.5, predelai: float = 0.012,
                           graine: int = 7, fs: int = FS) -> np.ndarray:
    """Réponse impulsionnelle stéréo synthétique : premières réflexions puis queue diffuse.

    Queue = bruit gaussien décorrélé par canal, décroissance plus rapide dans les aigus
    (trois bandes, temps de réverbération décroissants), d'où une queue naturelle et sombre.
    """
    rng = np.random.default_rng(graine)
    n = echantillons(duree, fs)
    t = np.arange(n) / fs
    ir = np.zeros((n, 2))
    for c in range(2):
        b = rng.standard_normal(n)
        bas = butter(b, 500, "lowpass", 2) * np.exp(-6.9 * t / duree)
        mil = butter(b, (500, 4000), "bandpass", 2) * np.exp(-6.9 * t / (duree * 0.7))
        haut = butter(b, 4000, "highpass", 2) * np.exp(-6.9 * t / (duree * (0.25 + 0.35 * brillance)))
        queue = bas + mil + haut
        attaque = np.clip(t / 0.03, 0, 1)
        ir[:, c] = queue * attaque
        # premières réflexions : quelques échos discrets décorrélés
        for _ in range(9):
            d = echantillons(predelai + rng.uniform(0.004, 0.045), fs)
            if d < n:
                ir[d, c] += rng.uniform(-1, 1) * 2.5
    dp = echantillons(predelai, fs)
    ir = np.concatenate([np.zeros((dp, 2)), ir])
    return ir / np.sqrt(np.sum(ir ** 2) / 2)


def reverberation(x: np.ndarray, mix: float = 0.2, duree: float = 2.2, brillance: float = 0.5,
                  graine: int = 7) -> np.ndarray:
    """Réverbération par convolution (longueur de sortie = longueur d'entrée, queue tronquée)."""
    x = stereo(x)
    ir = reponse_impulsionnelle(round(duree, 2), round(brillance, 2), 0.012, graine)
    humide = np.stack([signal.oaconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return x + mix * humide


def echo(x: np.ndarray, retard_g: float, retard_d: float, retour: float = 0.35, mix: float = 0.25,
         fc: float = 3500.0) -> np.ndarray:
    """Écho stéréo à réinjection, chaque répétition filtrée (passe-bas) : bandes de retard par blocs."""
    x = stereo(x)
    sortie = np.empty_like(x)
    sos = biquad("pb", fc, 0.6)
    for c, r in enumerate((retard_g, retard_d)):
        D = max(1, echantillons(r))
        n = len(x)
        y = np.zeros(n)
        src = x[:, c]
        zi = np.zeros((1, 2))
        # y[n] = src[n−D] + retour · LP(y)[n−D]
        lp_y = np.zeros(n)
        for i in range(D, n, D):
            j = min(n, i + D)
            y[i:j] = src[i - D:j - D] + retour * lp_y[i - D:j - D]
            lp_y[i:j], zi = signal.sosfilt(sos, y[i:j], zi=zi)
        sortie[:, c] = src + mix * lp_y
    return sortie


# ---------------------------------------------------------------- fichiers WAV 24 bits

def ecrire_wav(chemin: str, x: np.ndarray, fs: int = FS) -> None:
    """WAV PCM 24 bits stéréo (écriture octet pour octet déterministe)."""
    x = stereo(np.asarray(x, dtype=float))
    q = np.round(np.clip(x, -1.0, 1.0 - 1.0 / 8388608) * 8388608.0).astype("<i4")
    octets = q.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(str(chemin), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(fs)
        w.writeframes(octets)


def lire_wav(chemin: str):
    """Lit un WAV PCM 16, 24 ou 32 bits ; renvoie (signal flottant (n, canaux), fs)."""
    with wave.open(str(chemin), "rb") as w:
        nc, sw, fs, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        brut = w.readframes(n)
    if sw == 3:
        b = np.frombuffer(brut, np.uint8).reshape(-1, 3)
        v = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        v = np.where(v >= 1 << 23, v - (1 << 24), v)
        x = v / 8388608.0
    elif sw == 2:
        x = np.frombuffer(brut, "<i2") / 32768.0
    elif sw == 4:
        x = np.frombuffer(brut, "<i4") / 2147483648.0
    else:
        raise ValueError(f"profondeur non gérée : {sw * 8} bits")
    return x.reshape(-1, nc).astype(float), fs


# ---------------------------------------------------------------- timbres partagés (musique et bruitages)

def cloche(f: float, duree: float, rng: np.random.Generator | None = None, brillance: float = 0.6,
           fs: int = FS) -> np.ndarray:
    """Cloche douce (célesta, carillon) : FM 1:3,5 à indice décroissant + octave et douzième en partiels.

    Le rapport 3,5 donne un spectre légèrement inharmonique (couleur métallique) tandis que la
    fondamentale et l'octave, dominantes, gardent une hauteur nette et juste.
    """
    n = echantillons(duree, fs)
    t = np.arange(n) / fs
    dv = 1.0 + (rng.uniform(-0.002, 0.002) if rng is not None else 0.0)
    indice = (0.4 + 2.6 * brillance) * np.exp(-t / 0.18) + 0.25
    x = fm(f * dv, 3.5, indice, n, fs) * np.exp(-t / (0.9 * duree / 3 + 0.25))
    x += 0.35 * sinus(2 * f * dv, n, fs) * np.exp(-t / 0.5)
    x += 0.12 * brillance * sinus(3 * f * dv, n, fs) * np.exp(-t / 0.22)
    x *= decroissance(n, 10.0, 0.0015, fs)
    return fondu(x / (np.max(np.abs(x)) + 1e-12), 0.0005, 0.02, fs)


def lame(f: float, duree: float, rng: np.random.Generator | None = None, dur: float = 0.5,
         fs: int = FS) -> np.ndarray:
    """Lame frappée (marimba) : fondamentale + partiels à 4 et 9,9 × f qui s'éteignent vite, petit bruit de maillet."""
    n = echantillons(duree, fs)
    t = np.arange(n) / fs
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / (0.25 + 0.2 * (1 - dur)))
    x += 0.5 * dur * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t / 0.05)
    x += 0.2 * dur * np.sin(2 * np.pi * 9.9 * f * t) * np.exp(-t / 0.015)
    if rng is not None:
        m = echantillons(0.004, fs)
        x[:m] += 0.3 * dur * pb(rng.uniform(-1, 1, m), 3000) * np.linspace(1, 0, m)
    x *= decroissance(n, 10.0, 0.001, fs)
    return fondu(x / (np.max(np.abs(x)) + 1e-12), 0.0005, 0.01, fs)
