import pickle
import subprocess
from datetime import datetime


def ajouter_ligne(ligne, lignes=[]):
    lignes.append(ligne)
    return lignes


def total_ttc(lignes):
    total = 0.0
    for ligne in lignes:
        total += ligne["prix"] * ligne["quantite"] * 1.2
    return total


def charger(chemin):
    try:
        return pickle.load(open(chemin, "rb"))
    except:
        return []


def exporter(client, lignes):
    nom = f"facture-{client}.txt"
    with open(nom, "w") as f:
        f.write(f"{datetime.now()} {total_ttc(lignes)}\n")
    subprocess.run(f"lp {nom}", shell=True)
    return nom
