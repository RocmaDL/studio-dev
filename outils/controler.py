#!/usr/bin/env python3
"""Contrôle le dépôt avant publication. Sans dépendance, en lecture seule.

    python3 outils/controler.py

Vérifie : en-têtes des skills et des agents, longueur des descriptions et budget total,
liens internes, scripts cités, versions, parité, espaces insécables, données personnelles évidentes.
"""

import json
import os
import re
import sys
from pathlib import Path

from typographie import fautes

RACINE = Path(__file__).resolve().parent.parent
PLUGINS = RACINE / "plugins"
MAX_DESCRIPTION = 200        # caractères, pour une description
MAX_TOTAL = 9600             # caractères, soit 2 400 tokens environ, pour toutes les descriptions réunies
MAX_LIGNES = 150             # lignes, pour un SKILL.md
erreurs, notes = [], []


def erreur(chemin, message):
    erreurs.append(f"{Path(chemin).relative_to(RACINE)} : {message}")


def entete(chemin):
    """En-tête YAML simple. Refuse ce qu'un lecteur YAML strict refuserait."""
    texte = chemin.read_text(encoding="utf-8")
    lu = re.match(r"---\n(.*?)\n---\n", texte, re.S)
    if not lu:
        erreur(chemin, "en-tête absent")
        return {}, texte
    champs = {}
    for ligne in lu.group(1).splitlines():
        cle, _, valeur = ligne.partition(":")
        valeur = valeur.strip()
        if valeur[:1] in "\"'":
            if len(valeur) < 2 or valeur[-1] != valeur[0]:
                erreur(chemin, f"guillemets mal fermés dans « {cle} »")
            valeur = valeur[1:-1]
        elif re.search(r":\s|\s#", valeur) or valeur[:1] in "[{*&!|>%@`":
            erreur(chemin, f"« {cle} » doit être entre guillemets (caractère réservé par YAML)")
        champs[cle.strip()] = valeur
    return champs, texte[lu.end():]


def controler_liens(chemin, texte):
    sans_code = re.sub(r"```.*?```|`[^`\n]*`", "", texte, flags=re.S)
    for cible in re.findall(r"\]\((?!https?:|mailto:|#)([^)\s]+)\)", sans_code):
        if not (chemin.parent / cible.split("#")[0]).exists():
            erreur(chemin, f"lien interne cassé : {cible}")


def controler_skills():
    total, noms = 0, {}
    for chemin in sorted(PLUGINS.glob("*/skills/*/SKILL.md")):
        champs, corps = entete(chemin)
        nom, description = champs.get("name", ""), champs.get("description", "")
        total += len(description)
        if nom != chemin.parent.name:
            erreur(chemin, f"le nom « {nom} » diffère du dossier")
        if nom in noms:
            erreur(chemin, f"nom déjà utilisé par {noms[nom]}")
        noms[nom] = chemin.parent.parent.parent.name
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", nom):
            erreur(chemin, "nom : minuscules, chiffres et tirets seulement")
        if not description.startswith("À utiliser"):
            erreur(chemin, "la description doit commencer par « À utiliser »")
        if len(description) > MAX_DESCRIPTION:
            erreur(chemin, f"description trop longue ({len(description)} caractères)")
        lignes = corps.count("\n")
        if lignes > MAX_LIGNES:
            erreur(chemin, f"trop long ({lignes} lignes)")
        controler_liens(chemin, corps)
        for script in re.findall(r"\$\{CLAUDE_SKILL_DIR\}/([\w./-]+)", corps):
            if not (chemin.parent / script).is_file():
                erreur(chemin, f"script cité mais absent : {script}")
        for script in (chemin.parent / "scripts").glob("*"):
            if script.is_file() and script.name not in corps:
                erreur(chemin, f"script présent mais jamais cité : {script.name}")
    if total > MAX_TOTAL:
        erreurs.append(f"descriptions : {total} caractères au total, {MAX_TOTAL} au maximum")
    notes.append(f"{len(noms)} skills, {total} caractères de descriptions")
    return noms


def controler_renvois(noms):
    """Un skill ou un agent du studio cité dans un texte doit exister."""
    connus = set(noms) | {f"{plugin}:{nom}" for nom, plugin in noms.items()}
    agents = {f"{a.parent.parent.name}:{a.stem}" for a in PLUGINS.glob("*/agents/*.md")}
    for chemin in sorted(PLUGINS.glob("**/*.md")):
        for renvoi in re.findall(r"\b(dev(?:-[a-z]+)?:[a-z-]+)", chemin.read_text(encoding="utf-8")):
            if renvoi not in connus | agents:
                erreur(chemin, f"renvoi vers un skill ou un agent inconnu : {renvoi}")


def controler_plugins():
    place = json.loads((RACINE / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))
    declares = {p["name"]: p for p in place["plugins"]}
    if len(declares) != len(place["plugins"]):
        erreurs.append("marketplace.json : un nom de plugin est en double")
    for dossier in sorted(p.parent.parent for p in PLUGINS.glob("*/.claude-plugin/plugin.json")):
        manifeste = json.loads((dossier / ".claude-plugin/plugin.json").read_text(encoding="utf-8"))
        nom = manifeste["name"]
        if nom != dossier.name:
            erreur(dossier, f"le nom du manifeste est « {nom} »")
        if nom not in declares:
            erreur(dossier, "absent de marketplace.json")
        elif declares[nom].get("source") != f"./plugins/{nom}":
            erreur(dossier, "chemin différent dans marketplace.json")
        if not re.fullmatch(r"\d+\.\d+\.\d+", manifeste.get("version", "")):
            erreur(dossier, "version attendue sous la forme 1.2.3")
        for dependance in manifeste.get("dependencies", []):
            if (dependance if isinstance(dependance, str) else dependance["name"]) not in declares:
                erreur(dossier, f"dépendance inconnue : {dependance}")
        if not (dossier / "README.md").is_file():
            erreur(dossier, "README.md manquant")
        if (dossier / "bin").exists():
            erreur(dossier, "un dossier bin/ empêche l’installation dans claude.ai et Cowork")
    for nom, plugin in declares.items():
        source = plugin["source"]
        if isinstance(source, str):
            if not (RACINE / source).is_dir():
                erreurs.append(f"marketplace.json : dossier absent pour {nom}")
        elif not re.fullmatch(r"[0-9a-f]{40}", source.get("sha", "")):
            erreurs.append(f"marketplace.json : {nom} vient d’un tiers et doit être figé par un sha complet")
    notes.append(f"{len(declares)} plugins dans la marketplace")


TABLE = "parite/capacites.md"


def controler_parite(noms):
    """Chaque élément de l'ancien environnement a une destination ; livrée, elle doit exister."""
    parite = json.loads((RACINE / "parite/parite.json").read_text(encoding="utf-8"))
    connus = {f"{plugin}:{nom}" for nom, plugin in noms.items()}
    table = (RACINE / TABLE).read_text(encoding="utf-8")
    total, a_prouver = 0, 0
    for source in parite["sources"]:
        for element in source["elements"]:
            total += 1
            nom = f"parité, {source['nom']} / {element['nom']}"
            vers, etape = element.get("vers"), element.get("etape")
            if not vers or not etape:
                erreurs.append(f"{nom} : aucune destination")
                continue
            if etape > parite["livrees"]:
                continue
            if vers not in connus and not any((pack / vers).is_file() for pack in PLUGINS.iterdir()):
                erreurs.append(f"{nom} : destination introuvable ({vers})")
            if "preuve" not in element:
                a_prouver += 1
            elif element["preuve"] == TABLE:
                # La table fait foi si elle nomme vraiment l'élément.
                if f"| {element['nom']} |" not in table:
                    erreurs.append(f"{nom} : absent de {TABLE}")
            elif not (PLUGINS / "dev" / element["preuve"]).is_file() and not (RACINE / element["preuve"]).is_file():
                erreurs.append(f"{nom} : preuve introuvable ({element['preuve']})")
    notes.append(f"{total} éléments de parité, {a_prouver} livrés mais encore à comparer avec l'ancien")


def controler_textes():
    interdits = {
        r"/home/[a-z]": "chemin d’un ordinateur personnel",
        r"[\w.+-]+@(?!exemple|example)[\w-]+\.(?:com|fr|net|org)\b": "adresse mail",
        r"\b(?:sk|pk|ghp|gho|AIza)[-_][\w-]{16,}": "clé d’accès",
        r"—": "tiret cadratin",
    }
    for chemin in sorted(RACINE.rglob("*")):
        relatif = chemin.relative_to(RACINE)
        if not chemin.is_file() or relatif.parts[0] == ".git" or "types" in relatif.parts and ".claude-plugin" in relatif.parts or chemin.suffix in {".png", ".jpg", ".ase"}:
            continue
        # Python y range ses fichiers compilés, avec le chemin de l’ordinateur. Git ne les envoie pas.
        if "__pycache__" in relatif.parts:
            continue
        if chemin == Path(__file__).resolve():
            continue
        texte = chemin.read_text(encoding="utf-8", errors="replace")
        for motif, sens in interdits.items():
            for lu in re.finditer(motif, texte):
                erreur(chemin, f"ligne {texte[:lu.start()].count(chr(10)) + 1} : {sens} ({lu.group(0)[:40]})")
        if chemin.suffix == ".md":
            controler_liens(chemin, texte) if "skills" not in relatif.parts else None
            sans_code = re.sub(r"```.*?```|`[^`\n]*`|https?://\S+", "", texte, flags=re.S)
            for lu in re.finditer(r"\w'\w", sans_code):
                erreur(chemin, f"apostrophe droite : {lu.group(0)}")
                break
            if fautes(chemin):
                erreur(chemin, "espace insécable manquante. Lance « python3 outils/typographie.py --corriger »")


def main():
    os.chdir(RACINE)
    noms = controler_skills()
    for agent in PLUGINS.glob("*/agents/*.md"):
        if len(entete(agent)[0].get("description", "")) > MAX_DESCRIPTION:
            erreur(agent, "description trop longue")
    controler_renvois(noms)
    controler_plugins()
    controler_parite(noms)
    controler_textes()
    for note in notes:
        print(note)
    if erreurs:
        print(f"\n{len(erreurs)} problème(s) :")
        for ligne in erreurs:
            print("  -", ligne)
        sys.exit(1)
    print("Tout est en ordre.")


if __name__ == "__main__":
    main()
