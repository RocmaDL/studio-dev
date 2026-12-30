# À exécuter dans le notebook Colab (colab.py lancer) : lance voix_gpu.py en fond et range le résultat dans /content/voix.zip.
# Voix à reprendre, facultative : reference.wav, et reference.txt qui dit ce qu’elle prononce.
# Options de voix_gpu.py : les écrire dans /content/options.txt (« --seulement r3 --graine 61 »). Le fichier sert une fois.
import glob, os, site, subprocess
os.chdir("/content")
lire = lambda f: open(f, encoding="utf-8").read().strip() if os.path.exists(f) else ""
options = lire("options.txt")
for ancien in ("options.txt", "voix.zip", "voix.log"):
    if os.path.exists(ancien):
        os.remove(ancien)
nvidia = ":".join(p for s in site.getsitepackages() for p in glob.glob(s + "/nvidia/*/lib"))
env = dict(os.environ, LD_LIBRARY_PATH=nvidia + ":" + os.environ.get("LD_LIBRARY_PATH", ""), REF_TEXTE=lire("reference.txt"), HF_HUB_DISABLE_PROGRESS_BARS="1", TQDM_DISABLE="1")
reference = '--ref reference.wav --ref-texte "$REF_TEXTE"' if os.path.exists("reference.wav") else ""
ordre = f'python3 voix_gpu.py repliques.json voix {reference} {options}'
subprocess.Popen(f"({ordre} && zip -qrj voix.zip voix && echo VOIX_PRETE || echo VOIX_EN_ECHEC) > voix.log 2>&1", shell=True, env=env, start_new_session=True)
print("voix lancée", options)
