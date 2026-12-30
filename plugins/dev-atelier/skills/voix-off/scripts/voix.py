"""Voix off en français : une réplique, un fichier, et la même voix d’un bout à l’autre.

    voix.py repliques.json sortie [--moteur kokoro|chatterbox|omnivoice] [--ref voix.wav --ref-texte "…"]
            [--seulement r3,r5] [--graine 11] [--vitesse 1.0] [--fils 8]

repliques.json : {"r1": "Texte de la réplique.", "r2": {"texte": "…", "vitesse": 0.9}}
Écrit <id>.wav, blancs rognés, et durees.json (secondes, au millième). Une réplique déjà faite est gardée, sauf si elle est
nommée dans --seulement.

kokoro      léger, processeur, une voix de femme. Modèle Apache 2.0, voix CC BY (crédit : base SIWIS).
chatterbox  plus expressif, lourd, reprend une voix de référence. Licence MIT ; glisse un filigrane inaudible.
omnivoice   conçoit une voix d’après une description. Modèle CC BY-NC : USAGE COMMERCIAL INTERDIT.
"""
import argparse, json, os, time, urllib.request
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("repliques", type=Path)
p.add_argument("sortie", type=Path)
p.add_argument("--moteur", choices=["kokoro", "chatterbox", "omnivoice"], default="kokoro")
p.add_argument("--ref", type=Path, help="voix à reprendre, 5 à 15 secondes (chatterbox, omnivoice)")
p.add_argument("--ref-texte", help="ce que dit la voix de référence (omnivoice)")
p.add_argument("--instruct", default="female, young adult, moderate pitch", help="voix à concevoir sans --ref (omnivoice)")
p.add_argument("--seulement", default="")
p.add_argument("--vitesse", type=float, default=1.0)
p.add_argument("--fils", type=int, default=max(1, (os.cpu_count() or 4) - 2))
p.add_argument("--graine", type=int, default=11)
p.add_argument("--etapes", type=int, default=16, help="omnivoice : 32 donne la qualité maximale, deux fois plus lentement")
p.add_argument("--vivante", action="store_true", help="omnivoice : intonation plus libre, à contrôler avec mots.py")
a = p.parse_args()

import numpy as np
import soundfile as sf

rep = {k: (v if isinstance(v, dict) else {"texte": v}) for k, v in json.loads(a.repliques.read_text("utf-8")).items()}
seuls = {x for x in a.seulement.split(",") if x}
if seuls - set(rep):
    raise SystemExit(f"réplique inconnue : {', '.join(sorted(seuls - set(rep)))}")
if a.moteur == "kokoro" and a.ref:
    raise SystemExit("kokoro ne reprend pas une voix : prendre --moteur chatterbox")
if a.moteur == "omnivoice":
    print("omnivoice : modèle CC BY-NC, interdit pour une publicité, un produit vendu ou un client", flush=True)
a.sortie.mkdir(parents=True, exist_ok=True)
MODELES = Path(os.environ.get("STUDIO_DEV_DOSSIER") or Path.home() / ".studio-dev") / "atelier" / "modeles"
DEPOT = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
t0 = time.time()


def telecharger(nom):
    """Range un modèle une fois pour toutes. Le fichier n’apparaît qu’entier."""
    f = MODELES / nom
    if not f.exists():
        MODELES.mkdir(parents=True, exist_ok=True)
        print(f"téléchargement de {nom}", flush=True)
        brouillon = f.with_suffix(".partiel")
        urllib.request.urlretrieve(DEPOT + nom, brouillon)
        brouillon.replace(f)
    return str(f)


def moteur_kokoro():
    from kokoro_onnx import Kokoro
    m = Kokoro(telecharger("kokoro-v1.0.onnx"), telecharger("voices-v1.0.bin"))
    return lambda v: m.create(v["texte"], voice="ff_siwis", speed=v.get("vitesse", a.vitesse), lang="fr-fr")


def moteur_chatterbox():
    import torch
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    torch.set_num_threads(a.fils)
    ou = "cuda" if torch.cuda.is_available() else "cpu"
    m = ChatterboxMultilingualTTS.from_pretrained(device=ou)
    if any("vitesse" in v for v in rep.values()) or a.vitesse != 1.0:
        print("chatterbox n’a pas de réglage de vitesse : jouer sur la ponctuation", flush=True)

    def dire(v):
        torch.manual_seed(a.graine)
        w = m.generate(v["texte"], language_id="fr", **({"audio_prompt_path": str(a.ref)} if a.ref else {}))
        return w.squeeze().cpu().float().numpy(), m.sr
    return dire


def moteur_omnivoice():
    import torch
    from omnivoice import OmniVoice
    torch.set_num_threads(a.fils)
    m = OmniVoice.from_pretrained("k2-fsa/OmniVoice")

    def generer(v, **voix):
        extra = {"speed": v.get("vitesse", a.vitesse)} if v.get("vitesse", a.vitesse) != 1.0 else {}
        if a.vivante:
            extra["class_temperature"] = 0.3
        torch.manual_seed(a.graine)
        x = m.generate(text=v["texte"], language="French", num_step=a.etapes, **voix, **extra)[0]
        x = x.detach().cpu().float().numpy() if hasattr(x, "detach") else x
        return np.asarray(x, dtype=np.float32).squeeze(), m.sampling_rate

    ref, texte = a.ref, a.ref_texte
    if ref is None:
        # La première réplique est conçue d’après la description, puis reprise par toutes les suivantes.
        cle = next(iter(rep))
        ref, texte = a.sortie / f"{cle}.wav", rep[cle]["texte"]
        if not ref.exists() or cle in seuls:
            ecrire(cle, *generer(rep[cle], instruct=a.instruct))
            seuls.discard(cle)
    elif not texte:
        raise SystemExit("omnivoice a besoin de --ref-texte : ce que dit la voix de référence")
    clone = m.create_voice_clone_prompt(ref_audio=str(ref), ref_text=texte)
    return lambda v: generer(v, voice_clone_prompt=clone)


def rogner(w, sr, seuil=0.006, marge=0.06):
    """Retire les blancs de début et de fin (garde 60 ms), pour caler l’image sur la voix."""
    fort = np.flatnonzero(np.abs(w) > seuil)
    if not len(fort):
        raise SystemExit("le moteur a rendu un silence : changer --graine ou reformuler la réplique")
    k = int(marge * sr)
    return w[max(0, fort[0] - k): fort[-1] + k]


def ecrire(cle, w, sr):
    w = rogner(np.asarray(w, dtype=np.float32), sr)
    sf.write(a.sortie / f"{cle}.wav", w, sr)
    print(f"{cle} : {len(w) / sr:.2f} s ({time.time() - t0:.0f} s écoulées)", flush=True)


reste = set(seuls)
a_faire = lambda k: k in seuls if reste else not (a.sortie / f"{k}.wav").exists()
if any(a_faire(k) for k in rep):
    dire = {"kokoro": moteur_kokoro, "chatterbox": moteur_chatterbox, "omnivoice": moteur_omnivoice}[a.moteur]()
    for cle, v in rep.items():
        if a_faire(cle):
            ecrire(cle, *dire(v))
durees = {k: round(sf.info(str(a.sortie / f"{k}.wav")).duration, 3) for k in rep if (a.sortie / f"{k}.wav").exists()}
(a.sortie / "durees.json").write_text(json.dumps(durees, indent=1), "utf-8")
print("fini")
