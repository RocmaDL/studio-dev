"""Voix off sur une machine à carte graphique (Colab) : plusieurs versions de chaque réplique, réécoutées, la meilleure est gardée.

    python3 voix_gpu.py repliques.json sortie [--moteur chatterbox|omnivoice] [--ref reference.wav --ref-texte "…"]
                        [--versions 6] [--seulement r1,r2] [--graine 41]

omnivoice : modèle CC BY-NC, usage commercial interdit ; il demande --ref et --ref-texte.

repliques.json : {"r1": "Texte."} ou {"r1": {"texte": "Texte.", "vitesse": 0.9}}
Écrit <id>.wav, durees.json, mots.json (instant de chaque mot du texte voulu) et controle.json (note, texte entendu, graine).
Repart de zéro à chaque lancement, sauf avec --seulement : les autres répliques déjà faites sont alors gardées.
Une réplique sous 0,9 est annoncée « À ÉCOUTER » : nom propre mal compris par la transcription, ou vraie faute de la voix."""
import argparse, json, subprocess, time
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument("repliques", type=Path); p.add_argument("sortie", type=Path)
p.add_argument("--moteur", choices=["chatterbox", "omnivoice"], default="chatterbox")
p.add_argument("--ref"); p.add_argument("--ref-texte")
p.add_argument("--versions", type=int, default=6); p.add_argument("--graine", type=int, default=41)
p.add_argument("--seulement", default="")
a = p.parse_args()
if a.moteur == "omnivoice" and not (a.ref and a.ref_texte):
    raise SystemExit("omnivoice demande --ref et --ref-texte")

import numpy as np, soundfile as sf, torch
from faster_whisper import WhisperModel

from accord import caler, ressemblance

ESSAIS_MAX = 2  # séries de versions, si aucune ne dépasse 0,9


def rogner(y, hz):
    """Retire les blancs des bords, avec un fondu court pour ne pas claquer."""
    force = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, "same"))
    fort = np.flatnonzero(force > 0.02 * force.max())
    y = y[max(0, fort[0] - int(0.03 * hz)): fort[-1] + int(0.12 * hz)].copy()
    n = int(0.012 * hz); y[:n] *= np.linspace(0, 1, n)
    n = int(0.05 * hz); y[-n:] *= np.linspace(1, 0, n)
    return y


rep = {k: v if isinstance(v, dict) else {"texte": v} for k, v in json.loads(a.repliques.read_text("utf-8")).items()}
seuls = [x for x in a.seulement.split(",") if x] or list(rep)
a.sortie.mkdir(parents=True, exist_ok=True)
if a.moteur == "omnivoice":
    from omnivoice import OmniVoice
    voix = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16)
    hz = voix.sampling_rate
    clone = voix.create_voice_clone_prompt(ref_audio=a.ref, ref_text=a.ref_texte)
    parler = lambda v: voix.generate(text=v["texte"], language="French", voice_clone_prompt=clone, num_step=32, class_temperature=0.3, **({"speed": v["vitesse"]} if "vitesse" in v else {}))[0]
else:
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    voix = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
    hz = voix.sr
    parler = lambda v: voix.generate(v["texte"], language_id="fr", **({"audio_prompt_path": a.ref} if a.ref else {}))
oreille = WhisperModel("large-v3", device="cuda", compute_type="float16")


def dire(v, graine):
    torch.manual_seed(graine)
    y = parler(v)
    return rogner(np.asarray(y.detach().cpu().float().numpy() if hasattr(y, "detach") else y, dtype=np.float32).squeeze(), hz)


def entendre(y):
    sf.write("/tmp/ecoute.wav", y, hz)
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", "/tmp/ecoute.wav", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    morceaux, _ = oreille.transcribe(np.frombuffer(brut, np.float32), language="fr", beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    return [w for m in morceaux for w in m.words]


def lire(nom):
    f = a.sortie / nom
    return json.loads(f.read_text("utf-8")) if f.exists() else {}


if not a.seulement:
    for reste in [*a.sortie.glob("*.wav"), *a.sortie.glob("*.json")]:
        reste.unlink()
durees, mots, controle = lire("durees.json"), lire("mots.json"), lire("controle.json")
debut = time.time()
for cle in seuls:
    texte, essais = rep[cle]["texte"], []
    for serie in range(ESSAIS_MAX):
        for graine in range(a.graine + serie * a.versions, a.graine + (serie + 1) * a.versions):
            y = dire(rep[cle], graine)
            w = entendre(y)
            dit = "".join(x.word for x in w).strip()
            note = ressemblance(texte, dit)
            # À note égale, la durée la plus proche d’un débit naturel (15 caractères par seconde).
            essais.append((round(note, 2), -abs(len(y) / hz - len(texte) / 15), graine, dit, y, w))
        if max(e[0] for e in essais) >= 0.9:
            break
    note, _, graine, dit, y, w = max(essais, key=lambda e: e[:2])
    sf.write(a.sortie / f"{cle}.wav", y, hz)
    durees[cle] = round(len(y) / hz, 3)
    mots[cle] = caler(texte, w, y, hz)
    controle[cle] = {"note": note, "voulu": texte, "entendu": dit, "graine": graine}
    for nom, d in (("durees.json", durees), ("mots.json", mots), ("controle.json", controle)):
        (a.sortie / nom).write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
    print(f"{'À ÉCOUTER' if note < 0.9 else 'ok       '} {note:.2f} {cle} : {durees[cle]} s, graine {graine} | {dit}", flush=True)
print(f"voix faite : {len(seuls)} répliques en {time.time() - debut:.0f} s", flush=True)
