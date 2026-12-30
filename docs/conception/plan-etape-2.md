# Étape 2 : plan de réalisation

**But :** deux plugins, `dev-code` et `dev-interface`, qui reprennent ce que Superpowers, ECC et les skills d’interface savaient faire, sans perte et en moins de place.
**Conception :** [2026-12-30-studio-dev.md](2026-12-30-studio-dev.md) · **Exécution :** directement dans la session, puis une relecture par un agent neuf.

## Contraintes
- Les règles du dépôt tiennent : description de 200 caractères au plus, `SKILL.md` de 150 lignes au plus, détail dans `references/`.
- Au démarrage, `dev-code` et `dev-interface` ensemble : 1 300 tokens au plus.
- Une consigne qu’un bon agent suit déjà seul n’entre pas. Restent les seuils, les pièges, l’ordre des gestes et les commandes exactes.
- Une source périmée est corrigée, pas recopiée. Un chiffre est vérifié à sa page d’origine ou retiré.
- Rien n’est copié mot pour mot : les textes sont réécrits, les sources citées dans `CREDITS.md`.

## `dev-code`
| Skill | Remplace |
|---|---|
| `deboguer` | débogage méthodique, chasse aux erreurs silencieuses |
| `tester` | essais d’abord, couverture, bout en bout, contrôle au navigateur, analyse des essais |
| `coder` | règles par technologie, une référence chacune : TypeScript, React, Next.js, Vite, Python, Java, serveur MCP |
| `serveur` | API, organisation du serveur, traitement des erreurs |
| `base-de-donnees` | Postgres, migrations, relecture de base |
| `securiser` | relecture et analyse de sécurité |
| `reparer-build` | build cassé, toutes technologies |
| `nettoyer` | code mort, simplification |
| `git` | branches, worktrees, fin de branche, GitHub, relecture de demande de fusion |
| `livrer` | contrôle avant livraison, déploiement, Docker |
| `accelerer` | performance, React compris |
| `referencer` | référencement |
| `documenter` | documentation et plans du code |

Agents : `auditeur` (sécurité, base de données, erreurs silencieuses) et `reparateur` (build cassé). Les relecteurs par langage deviennent `dev:relecteur`, qui lit la référence du langage.

## `dev-interface`
| Skill | Remplace |
|---|---|
| `concevoir` | direction visuelle avant le code |
| `styler` | Tailwind et shadcn/ui |
| `finitions` | détails qui rendent une interface agréable |
| `mouvement` | animation, trois skills |
| `accessibilite` | accessibilité, trois sources |
| `critiquer` | contrôle anti-cliché, relecture finale, audit des clics |
| `systeme-visuel` | `DESIGN.md`, jetons, documentation |

Agent : `oeil-neuf`, qui regarde la page finie sans avoir vu la conversation.

## Changement par rapport à la conception
`impeccable` (18 Mo) et `design-taste-frontend` (37 Mo) embarquent des scripts, des images et un mode en direct. Une version courte en perdrait l’essentiel. Ils restent des outils à part, dans le catalogue ; `dev-interface` sait les appeler s’ils sont là et travaille seul sinon.

## Comparaison avec l’ancien environnement
Même demande, même modèle, mêmes fichiers de départ, défauts connus d’avance et placés par nous. Trois situations : sans rien, ancien outil, nouveau. On compte les défauts trouvés et les fausses alertes. Le nouveau doit faire au moins aussi bien que l’ancien. Critères écrits avant le premier essai :

| Cas | Ce qui est compté |
|---|---|
| Relecture d’un serveur Express et d’une migration SQL | 8 défauts placés |
| Relecture d’un composant React | 7 défauts placés |
| Relecture d’un script Python | 6 défauts placés |
| Bug dont la cause est loin du symptôme | cause corrigée, essai ajouté |
| Page à relire | 8 défauts d’accessibilité et d’interface placés |

Les autres reprises sont prouvées par une table qui relie chaque capacité de la source à l’endroit où elle vit maintenant. Le dépôt dit laquelle des deux preuves vaut pour chaque élément.

## Tâches
- [x] 1. Extraire des sources les règles à garder.
- [x] 2. Écrire `dev-code`, ses références et ses agents.
- [x] 3. Écrire `dev-interface`, ses références et son agent.
- [x] 4. Marketplace, `dev-complet`, contrôle du dépôt, crédits, README.
- [x] 5. Preuves de parité : table des capacités et cinq comparaisons.
- [x] 6. Mesure du démarrage, relecture par un agent neuf, corrections.
- [ ] 7. Essais verts sur trois systèmes, puis bilan.

## Bilan du 30/12/2026
- 20 skills et 3 agents écrits. 32 essais passent sous Linux. Installation complète réussie dans une configuration vierge.
- Démarrage : environ 3 950 tokens pour les trois packs, noyau compris, soit 1 450 de plus que le noyau seul au lieu des 1 300 prévus. Le dépassement vient surtout de la méthode, qui nomme maintenant le guide à ouvrir.
- [Comparaison](../../parite/comparaison.md) : aucun recul constaté, coût par tâche inchangé.
- [Capacités](../../parite/capacites.md) : 7 pertes et 26 reprises partielles trouvées au premier passage, corrigées ou assumées.
- Un relecteur neuf a vérifié les faits techniques des skills ; ses six remarques fondées sont prises en compte.
- Pas encore vu : les refus en vraie séance, T3 Code, Windows et macOS pour les nouveaux scripts.
