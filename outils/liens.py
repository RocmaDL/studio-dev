#!/usr/bin/env python3
"""Vérifie que les adresses web citées dans le dépôt répondent encore.

Usage : python3 outils/liens.py [--tout]
Sans option, les dépôts du catalogue sont laissés de côté : catalogue.py --actualiser les contrôle déjà.
Code de sortie 1 si une adresse est morte. Un site qui refuse les robots est signalé, sans faire échouer.
"""
import concurrent.futures
import pathlib
import re
import sys
import urllib.error
import urllib.request

RACINE = pathlib.Path(__file__).resolve().parent.parent
ADRESSE = re.compile(r"https?://[^\s<>\"'`)\]}|\\]+")
# Adresses d'exemple, de protocole ou de connexion : elles ne se visitent pas.
A_PART = re.compile(r"example\.(com|org)|localhost|127\.0\.0\.1|www\.w3\.org/(2000|1999)|/mcp$|\$|…|\{|raw\.githubusercontent\.com/RocmaDL|exemple\.(com|fr)|//x\.y/|//local$")
# Le site répond, mais refuse les robots (400 : une API qui attend des paramètres).
REFUS = {400, 401, 403, 405, 406, 429, 451, 999}
NOTRE_DEPOT = "https://github.com/RocmaDL/studio-dev"
AGENT = "Mozilla/5.0 (compatible; controle-de-liens)"


def adresses(tout):
    trouvees = {}
    for chemin in sorted(RACINE.rglob("*")):
        if chemin.suffix not in {".md", ".json", ".ts", ".tsx", ".mjs", ".sh", ".ps1", ".html"} or ".git" in chemin.parts:
            continue
        du_catalogue = chemin.name in {"CATALOGUE.md", "catalogue.md", "catalogue.json", "releve.json"}
        if du_catalogue and not tout:
            continue
        for adresse in ADRESSE.findall(chemin.read_text(encoding="utf-8")):
            adresse = adresse.rstrip(".,;:!?*»").split("#")[0]
            if not A_PART.search(adresse):
                trouvees.setdefault(adresse, set()).add(str(chemin.relative_to(RACINE)))
    return trouvees


def etat(adresse):
    for methode in ("HEAD", "GET"):
        demande = urllib.request.Request(adresse, method=methode, headers={"User-Agent": AGENT, "Accept-Language": "fr"})
        try:
            with urllib.request.urlopen(demande, timeout=20) as reponse:
                return reponse.status, reponse.geturl()
        except urllib.error.HTTPError as erreur:
            if methode == "GET":
                return erreur.code, adresse
        except (OSError, ValueError) as erreur:
            if methode == "GET":
                return 0, str(getattr(erreur, "reason", erreur))
    return 0, "aucune réponse"


def main():
    if set(sys.argv[1:]) - {"--tout"}:
        sys.exit(__doc__)
    liste = adresses("--tout" in sys.argv)
    mortes, muettes = [], []
    with concurrent.futures.ThreadPoolExecutor(12) as equipe:
        for adresse, (code, detail) in zip(liste, equipe.map(etat, liste)):
            ou = ", ".join(sorted(liste[adresse]))
            if code in REFUS or (code == 404 and adresse.startswith(NOTRE_DEPOT)):
                muettes.append(f"{adresse} ({code}) : {ou}")
            elif code == 0 or code >= 400:
                mortes.append(f"{adresse} ({code or detail}) : {ou}")
    print(f"{len(liste)} adresses, {len(mortes)} mortes, {len(muettes)} à ouvrir à la main")
    for titre, lignes in (("Mortes", mortes), ("Refusent les robots, ou pas encore publiées : à ouvrir à la main", muettes)):
        if lignes:
            print(f"\n{titre} :\n- " + "\n- ".join(lignes))
    sys.exit(1 if mortes else 0)


if __name__ == "__main__":
    main()
