#!/usr/bin/env python3
"""Fabrique les deux versions du catalogue à partir de catalogue/catalogue.json.

    python3 outils/catalogue.py                 réécrit les deux fichiers
    python3 outils/catalogue.py --verifier      échoue s'ils ne sont pas à jour
    python3 outils/catalogue.py --actualiser    relève étoiles, licences et dates sur GitHub
                                                (programme « gh » connecté), puis réécrit les fichiers

--actualiser signale ce qui demande une décision : dépôt disparu, renommé ou archivé, licence
modifiée, aucune activité depuis six mois, plugin absent de l'annuaire d'Anthropic.
"""

import base64
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

from typographie import corriger

RACINE = Path(__file__).resolve().parent.parent
SOURCE = RACINE / "catalogue/catalogue.json"
RELEVE = RACINE / "catalogue/releve.json"
POUR_CLAUDE = RACINE / "plugins/dev/skills/trouver-un-skill/catalogue.md"
POUR_TOUS = RACINE / "CATALOGUE.md"
ANNUAIRE = "anthropics/claude-plugins-official"
NIVEAUX = {"officiel": "officiel", "repere": "repéré"}
FABRIQUE = "<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->"


def lire(chemin):
    return json.loads(chemin.read_text(encoding="utf-8")) if chemin.exists() else {}


def controler(catalogue):
    problemes, vus = [], set()
    for fiche in catalogue["fiches"]:
        nom = fiche.get("nom", "?")
        manquants = {"nom", "depot", "sujet", "niveau", "quoi", "installer"} - fiche.keys()
        if manquants:
            problemes.append(f"{nom} : il manque {', '.join(sorted(manquants))}")
            continue
        if nom in vus:
            problemes.append(f"{nom} : présent deux fois")
        vus.add(nom)
        if fiche["sujet"] not in catalogue["sujets"] or fiche["niveau"] not in NIVEAUX:
            problemes.append(f"{nom} : sujet ou niveau inconnu")
    return problemes


def precisions(fiche):
    morceaux = []
    if fiche.get("compte"):
        morceaux.append(f"Compte {fiche['compte']}.")
    if fiche.get("besoin"):
        morceaux.append(f"Demande {fiche['besoin']}.")
    if fiche.get("attention"):
        morceaux.append(fiche["attention"])
    return " ".join(morceaux)


def par_sujet(catalogue):
    for cle, titre in catalogue["sujets"].items():
        yield titre, [f for f in catalogue["fiches"] if f["sujet"] == cle]


def installation(fiche):
    commande = fiche["installer"]
    return f"`/plugin install {commande}`" if re.fullmatch(r"[\w-]+@[\w-]+", commande) else commande


def version_claude(catalogue):
    lignes = [
        "# Catalogue du studio", "", FABRIQUE, "",
        "- **officiel** : publié par l’éditeur du service, ou présent dans l’annuaire d’Anthropic.",
        "- **repéré** : existence, licence et activité relevées, **pas lu**. Applique le contrôle du skill avant de proposer l’installation.", "",
        "Propose une extension quand le projet en a besoin, une ou deux au plus. Presque tout est en anglais ; réponds en français.",
    ]
    for titre, fiches in par_sujet(catalogue):
        lignes += ["", f"## {titre}", ""]
        for f in fiches:
            details = precisions(f)
            lignes.append(f"- **{f['nom']}** ({NIVEAUX[f['niveau']]}, [{f['depot']}](https://github.com/{f['depot']})) : "
                          f"{f['quoi']}{' ' + details if details else ''} → {installation(f)}")
    lignes += ["", "## À ne pas proposer", ""] + [f"- {h['depot']} : {h['pourquoi']}." for h in catalogue["ecartes"]]
    return "\n".join(lignes) + "\n"


def version_publique(catalogue, releve):
    depots = releve.get("depots", {})
    lignes = [
        "# Le catalogue", "", FABRIQUE, "",
        f"{len(catalogue['fiches'])} extensions faites par d’autres, utiles à côté du studio. Rien ici n’est obligatoire. "
        "Pas besoin de tout lire : dis ce que tu veux faire, Claude cherche ici et propose.", "",
        "| Niveau | Ce que ça veut dire |", "|---|---|",
        "| **officiel** | Publié par l’éditeur du service, ou présent dans l’annuaire d’Anthropic |",
        "| **repéré** | Existence, licence et activité relevées, mais **pas lu**. Claude le lit avant de l’installer |", "",
        f"Étoiles, licences et dates relevées sur GitHub le {en_francais(releve.get('date', ''))}. "
        "Un grand nombre d’étoiles ne garantit pas la sécurité. Chaque extension pèse au démarrage : garde celles qui servent.",
    ]
    for titre, fiches in par_sujet(catalogue):
        lignes += ["", f"## {titre}", "", "| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |", "|---|---|---|---|---|---|---|"]
        for f in fiches:
            d = depots.get(f["depot"], {})
            etoiles = f"{d['etoiles']:,}".replace(",", "\u202f") if "etoiles" in d else "inconnu"
            lignes.append(f"| [{f['nom']}](https://github.com/{f['depot']}) | {f['quoi']} | {precisions(f) or 'rien de particulier'} | "
                          f"{NIVEAUX[f['niveau']]} | {etoiles} | {d.get('licence') or 'à vérifier'} | {en_francais(d.get('maj', ''))} |")
    lignes += ["", "Une extension manque, ou l’une d’elles pose problème ? Ouvre une demande dans l’onglet **Issues** du dépôt."]
    return "\n".join(lignes) + "\n"


def en_francais(date):
    return "/".join(reversed(date.split("-"))) if date else "inconnue"


def github(*arguments):
    fini = subprocess.run(["gh", "api", *arguments], capture_output=True, text=True)
    try:
        return json.loads(fini.stdout)
    except json.JSONDecodeError:
        sys.exit(f"Relevé impossible : {(fini.stderr or fini.stdout).strip()[:400]}")


def actualiser(catalogue):
    """Relève l'état des dépôts en une requête et renvoie (relevé, points à décider)."""
    ancien = lire(RELEVE).get("depots", {})
    liste = sorted({f["depot"] for f in catalogue["fiches"]})
    champs = "nameWithOwner stargazerCount isArchived pushedAt licenseInfo { spdxId }"
    morceaux = [f'r{i}: repository(owner: "{d.split("/")[0]}", name: "{d.split("/")[1]}") {{ {champs} }}' for i, d in enumerate(liste)]
    donnees = github("graphql", "-f", "query={" + " ".join(morceaux) + "}").get("data") or {}
    limite = (datetime.date.today() - datetime.timedelta(days=183)).isoformat()
    depots, points = {}, []
    for i, depot in enumerate(liste):
        r = donnees.get(f"r{i}")
        if not r:
            points.append(f"{depot} : introuvable, à retirer ou à remplacer")
            continue
        licence = (r["licenseInfo"] or {}).get("spdxId")
        licence = None if licence == "NOASSERTION" else licence
        depots[depot] = {"etoiles": r["stargazerCount"], "licence": licence, "maj": r["pushedAt"][:10]}
        if r["nameWithOwner"].lower() != depot.lower():
            points.append(f"{depot} : s'appelle maintenant {r['nameWithOwner']}")
        if r["isArchived"]:
            points.append(f"{depot} : archivé par son auteur")
        if r["pushedAt"][:10] < limite:
            points.append(f"{depot} : aucune activité depuis le {en_francais(r['pushedAt'][:10])}")
        if depot in ancien and ancien[depot].get("licence") != licence:
            points.append(f"{depot} : licence passée de {ancien[depot].get('licence')} à {licence}")
    fichier = github(f"repos/{ANNUAIRE}/contents/.claude-plugin/marketplace.json")
    # Au-delà de 1 Mo, GitHub ne donne plus le contenu ici, seulement l'adresse du bloc.
    if not fichier.get("content"):
        fichier = github(f"repos/{ANNUAIRE}/git/blobs/{fichier['sha']}")
    connus = {p["name"] for p in json.loads(base64.b64decode(fichier["content"]))["plugins"]}
    for f in catalogue["fiches"]:
        if f["installer"].endswith("@claude-plugins-official") and f["installer"].split("@")[0] not in connus:
            points.append(f"{f['nom']} : absent de l'annuaire d'Anthropic")
    return {"date": datetime.date.today().isoformat(), "depots": depots}, points


def main():
    options = set(sys.argv[1:])
    if options - {"--verifier", "--actualiser"}:
        sys.exit(__doc__)
    catalogue = lire(SOURCE)
    problemes = controler(catalogue)
    if problemes:
        sys.exit("Catalogue à corriger :\n- " + "\n- ".join(problemes))
    points = []
    if "--actualiser" in options:
        releve, points = actualiser(catalogue)
        RELEVE.write_text(json.dumps(releve, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    fichiers = {POUR_CLAUDE: version_claude(catalogue), POUR_TOUS: version_publique(catalogue, lire(RELEVE))}
    fichiers = {chemin: corriger(texte)[0] for chemin, texte in fichiers.items()}
    if "--verifier" in options:
        perimes = [str(c.relative_to(RACINE)) for c, t in fichiers.items() if not c.exists() or c.read_text(encoding="utf-8") != t]
        if perimes:
            sys.exit("À régénérer avec « python3 outils/catalogue.py » : " + ", ".join(perimes))
    else:
        for chemin, texte in fichiers.items():
            chemin.write_text(texte, encoding="utf-8")
    print(f"Catalogue : {len(catalogue['fiches'])} fiches, {len(POUR_CLAUDE.read_text(encoding='utf-8'))} caractères pour Claude.")
    for point in points:
        print("À DÉCIDER : " + point)


if __name__ == "__main__":
    main()
