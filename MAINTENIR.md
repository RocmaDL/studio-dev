# Entretenir Studio Dev

## Avant d’envoyer

```bash
python3 outils/controler.py
python3 outils/catalogue.py --verifier
node --test plugins/dev/essais/*.test.mjs
claude plugin test plugins/dev
for p in plugins/*/; do claude plugin validate --strict $p; done
```

Une espace insécable manque ? `python3 outils/typographie.py --corriger`.

## Où est quoi

- `plugins/dev/hooks/entree.mjs` : seule porte d’entrée des hooks. Chaque protection est un module de `hooks/lib/`, avec ses essais dans `essais/`.
- `plugins/dev/hooks/*.tsx` : l’affichage. Aucune protection ne doit en dépendre. Un évènement partagé s’écoute dans `register.tsx`, une seule fois.
- `plugins/dev/hooks/methode.md` : lu à chaque séance. 1 200 tokens au plus avec les cartes ; un essai mesure sa longueur.
- `plugins/dev-code`, `plugins/dev-interface` : les guides de métier. Un guide qui ne s’ouvre pas ne sert à rien : `methode.md` nomme les cinq principaux.
- `plugins/dev-jeux`, `plugins/dev-atelier` : à la carte, hors de `dev-complet`, pour ne pas alourdir chaque démarrage. `plugins/dev-atelier/outils/python.mjs` tient la liste des paquets Python ; changer une version là réinstalle au prochain usage. Le film d’exemple sert d’essai : le monter en entier après toute retouche du kit.
- `plugins/dev-complet` : seulement des dépendances. Un pack utile à presque tous les projets s’y ajoute.
- `installer.sh`, `installer.ps1` : les mêmes étapes des deux côtés. La modification des réglages vit dans `demarrer/scripts/regler.mjs`, une seule fois. `STUDIO_DEV_SOURCE=.` les essaie depuis ce dossier. `installer.ps1` évite certains caractères, un essai le vérifie.
- `catalogue/catalogue.json` : la source du catalogue ; `outils/catalogue.py` fabrique `CATALOGUE.md` et la version que lit Claude.
- `parite/parite.json` : ce que l’ancien environnement savait faire et où c’est passé.

## Règles

- Un comportement obligatoire est un hook ; un jugement est un skill.
- Un garde-fou qui se trompe agace, puis se fait couper. Chaque fausse alerte devient un cas dans `essais/gardes.test.mjs`.
- Une panne laisse passer en le disant, sauf pour les secrets et les commandes destructrices, qui demandent.
- Augmenter `version` dans `plugin.json` à chaque envoi : sans cela, personne ne reçoit la mise à jour.
- Un chiffre ou un incident n’entre dans un texte qu’après lecture de sa page d’origine.

## Chaque lundi

Une action GitHub relève l’état des extensions du catalogue et visite les liens. Elle ne change rien : s’il y a une décision à prendre, elle échoue et GitHub prévient. `python3 outils/catalogue.py --actualiser` et `python3 outils/liens.py` font la même chose ici.

## Parité

```bash
node outils/inventaire.mjs --prive mot1,mot2
```

Relève les noms et les tailles de `~/.claude`. Les nouveautés arrivent sans destination et le contrôle échoue jusqu’à ce qu’on en choisisse une. `livrees` est le numéro de la dernière étape livrée. `preuve` cite l’essai, ou la comparaison entre l’ancien outil et le nouveau.

`parite/capacites.md` relie chaque ancien guide à son remplaçant. `parite/comparaison.md` donne les mesures et leurs limites ; `outils/comparer.py` les refait, en consommant des tokens.
