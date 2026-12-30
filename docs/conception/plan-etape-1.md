# Étape 1 : plan de réalisation

**But :** un plugin `dev` installable qui apporte la méthode, le cerveau, les cartes, les garde-fous et les panneaux, plus l’inventaire de parité.
**Conception :** [2026-12-30-studio-dev.md](2026-12-30-studio-dev.md) · **Exécution :** directement dans la session, puis une relecture par un agent neuf.

## Contraintes
- Hooks en Node 20 ou plus, sans dépendance, lancés sans coquille (`"command": "node", "args": […]`) pour Windows, macOS et Linux.
- Le mod ne porte que l’affichage.
- Partie fixe au démarrage : 4 000 tokens au plus pour `dev-complet` ; pour `dev` seul, 1 200 pour la méthode et 400 pour les notions vues.
- Descriptions de skill : 200 caractères au plus, commencent par « À utiliser ». `SKILL.md` : 150 lignes au plus.
- Aucun secret, nom, adresse ni chemin personnel dans le dépôt.

## Constat acquis
Essai du 30/12/2026, Claude Code 2.1.353 : `modules` et `hooks` cohabitent dans un même `hooks.json`. `Stop` reçoit `last_assistant_message` et `stop_hook_active`.

## Fichiers
| Fichier | Rôle |
|---|---|
| `plugins/dev/hooks/entree.mjs` | seule porte d’entrée ; lit l’évènement, appelle les modules, décide quoi faire en cas de panne |
| `hooks/lib/commandes.mjs` | `segments(texte)`, `destructrice(texte)`, `commitDans(texte)`, `installations(texte)` |
| `hooks/lib/secrets.mjs` | `secretsDans(texte)` |
| `hooks/lib/essais.mjs` | `affaiblit(chemin, avant, apres)` |
| `hooks/lib/motifs.mjs` | `remarques(chemin, texte)` |
| `hooks/lib/paquets.mjs` | `verifier(paquet, chercher)` |
| `hooks/lib/cartes.mjs` | `cartesDans(message)`, `ranger(cartes, …)`, `dejaVues()` |
| `hooks/lib/cerveau.mjs` | `contexte(projet)`, `ignorerDansGit(projet)` |
| `hooks/lib/preuve.mjs` | `noter(etat, outil)`, `manque(etat)` |
| `hooks/lib/etat.mjs` | état par session, lecture et écriture sûres, réglages |
| `hooks/methode.md` | texte donné à Claude |
| `hooks/register.tsx`, `ligne.tsx`, `equipage.tsx`, `carnet.tsx` | panneaux |
| `outils/inventaire.mjs`, `parite/parite.json`, `outils/controler.py` | parité et contrôle du dépôt |

## Tâches
- [x] 1. **Dépôt et parité.** L’inventaire lit `~/.claude` et n’écrit que des noms, tailles et versions. Le contrôle échoue si un élément n’a pas de destination.
- [x] 2. **Commandes et secrets.** Essais : `rm -rf src`, `git push --force`, `git reset --hard`, `psql -c "DROP TABLE x"`, `prisma migrate reset` demandent ; `rm -rf node_modules`, `git commit -m "drop table"`, `echo "rm -rf /"` passent.
- [x] 3. **Essais affaiblis, motifs, paquets.** `.skip` ajouté, assertion retirée, fichier d’essai supprimé demandent. Paquet inconnu (404) refusé ; hors ligne, il passe et c’est dit.
- [x] 4. **Preuve.** Du code changé sans contrôle ensuite : un renvoi, deux au plus. Un document seul ne déclenche rien.
- [x] 5. **Cerveau et cartes.** `index.md` lu au démarrage, coupé à 60 lignes ; cartes rangées sans doublon ; 40 notions rappelées.
- [x] 6. **Entrée et `hooks.json`.** Essais de bout en bout par processus, puis dans une vraie session.
- [x] 7. **Méthode, skills et agents** du noyau.
- [x] 8. **Panneaux** : ligne de projet, équipage, carnet, repris de `metro` et `equipage`, avec leurs essais.
- [x] 9. **CI** sur trois systèmes, mesure du démarrage (trois essais), relecture par un agent neuf.

## Points à surveiller, chacun avec son essai
1. Texte qui parle d’une commande sans la lancer (`git commit -m`, heredoc, `echo`) : ne pas alerter.
2. `.env.example` et fausses clés de documentation : ne pas refuser.
3. Projet sans Git, dossier personnel comme dossier de travail, fichier d’état abîmé : ne jamais planter.
4. Chemins Windows et outil PowerShell : mêmes protections.
5. Deux sessions en même temps : aucune notion perdue, état séparé.

## Résultat au 30/12/2026

- **Essais** : 30 pour les garde-fous et la mémoire, 8 pour les panneaux, tous réussis sous Linux, macOS et Windows, avec Node 20 et 24 pour les garde-fous.
- **Poids au démarrage** : 2 503 tokens pour le noyau (34 255 avec, 31 752 sans, trois mesures identiques, modèle Haiku, sans connecteur). Il reste environ 1 500 tokens pour les trois autres packs de `dev-complet`.
- **Relecture** : dix défauts signalés par un agent neuf, neuf corrigés avec leur essai. `git push --force-with-lease` reste permis : cette option refuse d’écraser le travail d’un autre.
- **Parité** : 191 éléments relevés, tous avec une destination. 48 éléments livrés restent à comparer avec l’ancien outil, à l’étape 2.
- **Reste ouvert** : essai dans T3 Code ; refus et demandes d’accord à voir dans une vraie séance.
