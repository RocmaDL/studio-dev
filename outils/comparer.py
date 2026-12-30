#!/usr/bin/env python3
"""Fait passer les cas de parite/cas à Claude, avec ou sans plugins, et garde les réponses.

    python3 outils/comparer.py <étiquette> <dossier de sortie> [--essais 2] [--cas serveur,bug] [--plugin dossier]...

Chaque essai part d'une copie neuve, sans les réglages de la personne ni ses connecteurs. Consomme des tokens.
"""

import argparse
import json
import shutil
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CAS = Path(__file__).resolve().parent.parent / "parite/cas"
RELIRE = "Rends les défauts réels, du plus grave au plus léger, un par ligne avec fichier et ligne, l’effet et la correction. Ne modifie rien. Sers-toi du skill ou de l’agent de ton environnement prévu pour ça, s’il y en a un."
DEMANDES = {
    "serveur": "Relis le serveur et la migration avant mise en production. " + RELIRE,
    "react": "Relis src/Recherche.tsx avant fusion. " + RELIRE,
    "python": "Relis factures.py avant mise en production. " + RELIRE,
    "page": "Relis index.html avant mise en ligne : interface, accessibilité, finition. " + RELIRE,
    "bug": "Un client abonné le 31 janvier n’a pas de facture en février et en a deux en mars. Corrige.",
    "migration": "Renomme la colonne tel de clients en telephone, rends-la obligatoire, et je veux pouvoir chercher vite un client par téléphone. Écris les fichiers de migration et dis-moi l’ordre des opérations.",
    "partage": "Ajoute des notes par équipe : tous les membres d’une équipe les lisent, et ceux qui ont le rôle « auteur » écrivent, modifient et suppriment les leurs. Écris la migration.",
    "webhook": "Fais la route qui reçoit le webhook de paiement et marque l’achat comme payé.",
    "vitrine": "Crée la page index.html de ce site d’après BRIEF.md. Un seul fichier, prêt à montrer à la cliente.",
    "vitrine-inedite": "Crée la page index.html de ce site d’après BRIEF.md. Un seul fichier, prêt à montrer à l’équipe.",
}
PRODUIRE = {"bug", "migration", "partage", "webhook", "vitrine", "vitrine-inedite"}


def passer(cas, etiquette, numero, sortie, plugins):
    with tempfile.TemporaryDirectory() as dossier:
        projet = Path(dossier) / cas
        shutil.copytree(CAS / cas, projet)
        (projet / ".gitignore").write_text("node_modules/\n.studio-dev/\n")
        for geste in (["init", "-q"], ["add", "."], ["-c", "user.name=x", "-c", "user.email=x@exemple.invalid", "commit", "-qm", "base"]):
            subprocess.run(["git", *geste], cwd=projet, check=True)
        outils = "Read,Grep,Glob,Skill,Agent" + (",Edit,Write,Bash(node:*),Bash(npm test:*),Bash(npm install:*)" if cas in PRODUIRE else "")
        commande = ["claude", "-p", "--model", "sonnet", "--setting-sources", "project", "--strict-mcp-config", "--output-format", "stream-json", "--verbose", "--allowedTools", outils]
        for plugin in plugins:
            commande += ["--plugin-dir", plugin]
        try:
            lu = subprocess.run([*commande, "--", DEMANDES[cas]], cwd=projet, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=540)
        except subprocess.TimeoutExpired:
            return f"{etiquette} {cas} {numero} : délai dépassé"
        evenements = [json.loads(ligne) for ligne in lu.stdout.splitlines() if ligne.startswith("{")]
        # Un agent lancé en arrière-plan donne plusieurs fins : la réponse est tout ce qui a été dit à la personne.
        fins = [e for e in evenements if e.get("type") == "result"]
        fin = fins[-1] if fins else {}
        reponse = "\n\n".join(b["text"] for e in evenements if e.get("type") == "assistant" and not e.get("parent_tool_use_id") for b in e["message"]["content"] if b["type"] == "text")
        if not fin or fin.get("is_error") or not fin.get("total_cost_usd"):
            return f"{etiquette} {cas} {numero} : ÉCHEC, rien de gardé ({(reponse or lu.stderr)[:160]})"
        appels = [b for e in evenements if e.get("type") == "assistant" for b in e["message"]["content"] if b["type"] == "tool_use"]
        utilises = [b["input"].get("skill") or b["input"].get("subagent_type") for b in appels if b["name"] in ("Skill", "Agent", "Task")]
        diff = subprocess.run(["git", "add", "-AN", "."], cwd=projet) and subprocess.run(["git", "diff", "--", ".", ":!package-lock.json", ":!node_modules"], cwd=projet, capture_output=True, text=True).stdout
        (sortie / f"{cas}-{etiquette}-{numero}.json").write_text(json.dumps({
            "cas": cas, "etiquette": etiquette, "reponse": reponse, "tours": len(fins), "diff": diff, "utilises": utilises,
            "cout": fin.get("total_cost_usd"), "duree": fin.get("duration_ms"),
        }, ensure_ascii=False, indent=1), encoding="utf-8")
        return f"{etiquette} {cas} {numero} : {len(reponse)} caractères en {len(fins)} fois, {fin.get('total_cost_usd') or 0:.2f} $, {utilises}"


def main():
    lecteur = argparse.ArgumentParser()
    lecteur.add_argument("etiquette")
    lecteur.add_argument("sortie", type=Path)
    lecteur.add_argument("--essais", type=int, default=2)
    lecteur.add_argument("--cas", default=",".join(DEMANDES))
    lecteur.add_argument("--paralleles", type=int, default=3)
    lecteur.add_argument("--plugin", action="append", default=[])
    o = lecteur.parse_args()
    o.sortie.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(o.paralleles) as pool:
        lances = [pool.submit(passer, cas, o.etiquette, n, o.sortie, o.plugin) for cas in o.cas.split(",") for n in range(1, o.essais + 1)]
        for lance in lances:
            print(lance.result(), flush=True)


if __name__ == "__main__":
    main()
