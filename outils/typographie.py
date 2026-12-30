#!/usr/bin/env python3
"""Pose les espaces insécables du français dans tous les textes Markdown du dépôt.

    python3 outils/typographie.py              liste les endroits à reprendre
    python3 outils/typographie.py --corriger   les corrige

Le code, les adresses, les balises et les en-têtes des skills restent tels quels.
"""

import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
INSECABLE = "\u00a0"

PROTEGE = re.compile(
    r"\A---\n.*?\n---\n"                                    # en-tête d’un skill
    r"|^[ \t>]*(`{3,}|~{3,})[^\n]*\n.*?^[ \t>]*\1[ \t]*$"   # bloc de code
    r"|`[^`\n]+`"                                           # code dans une phrase
    r"|<!--.*?-->|</?[a-zA-Z][^>\n]*>"                      # commentaire, balise
    r"|\]\([^)\n]*\)|https?://[^\s)]+",                     # adresse
    re.S | re.M)
UNITES = "%|€|h|mm|cm|m|km|g|kg|Ko|Mo|Go|To|px|ppp"
REGLES = [
    r"(?<=\S) (?=[:;?!»](?![\w\[/=-]))",       # avant : ; ? ! »
    r"(?<=«) ",                                # après «
    rf"(?<=\d) (?=(?:{UNITES})(?!\w))",        # 24 €, 17 h, 3 mm
    rf"(?<=\d[ {INSECABLE}]h) (?=\d\d(?!\d))",  # 16 h 30
    r"(?<=\d) (?=\d{3}(?!\d))",                # 1 000
    r"(?<=n°) (?=\d)",                         # n° 12
]


def corriger(texte):
    """Rend le texte corrigé et la position de chaque correction."""
    fixes = [m.span() for m in PROTEGE.finditer(texte)]
    endroits = []

    def poser(trouve):
        debut = trouve.start()
        if any(a <= debut < b for a, b in fixes):
            return trouve.group(0)
        endroits.append(debut)
        return INSECABLE

    for motif in REGLES:   # une espace en remplace une autre : les positions protégées ne bougent pas
        texte = re.sub(motif, poser, texte)
    return texte, endroits


def textes():
    return [p for p in sorted(RACINE.rglob("*.md")) if ".git" not in p.relative_to(RACINE).parts]


def fautes(chemin):
    texte = chemin.read_text(encoding="utf-8")
    return sorted({texte.count("\n", 0, position) + 1 for position in corriger(texte)[1]})


def main():
    total = 0
    for chemin in textes():
        texte = chemin.read_text(encoding="utf-8")
        nouveau, endroits = corriger(texte)
        if not endroits:
            continue
        total += len(endroits)
        if "--corriger" in sys.argv[1:]:
            chemin.write_text(nouveau, encoding="utf-8")
        else:
            lignes = ", ".join(str(n) for n in fautes(chemin)[:12])
            print(f"{chemin.relative_to(RACINE)} : {len(endroits)} à poser (lignes {lignes}…)")
    if "--corriger" in sys.argv[1:]:
        print(f"{total} espaces insécables posées.")
        return 0
    print(f"{total} espaces insécables à poser." if total else "Typographie en ordre.")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
