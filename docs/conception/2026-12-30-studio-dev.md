# Studio Dev : conception

Date : 30/12/2026 · Statut : validé par RocmaDL le 30/12/2026 · Nom provisoire : `studio-dev`

## 1. Pourquoi

Un environnement Claude complet pour un développeur full stack junior, auto-entrepreneur, créatif, qui travaille surtout en « vibe coding » : SaaS, sites, applis, jeux. Il ne sait ni quoi installer, ni comment formuler une demande, ni si son idée est viable. Claude tient trois rôles :

- **tech lead** : il choisit, justifie et évite les erreurs connues des agents de code ;
- **passeur** : il glisse de petites explications, pour la culture générale ;
- **associé marketing** : il teste l’idée sans complaisance, puis produit un dossier professionnel lisible par un débutant.

Studio Dev deviendra aussi l’environnement quotidien de RocmaDL. Il doit donc couvrir tout ce que cet environnement fait aujourd’hui.

## 2. Objectifs

1. Reprendre les capacités actuelles sans régression (partie 9).
2. Peser moins : au plus 4 000 tokens au démarrage pour `dev-complet`, contre environ 9 000 aujourd’hui pour plugins, skills et consignes (un seul essai en terminal : 44 172 tokens avec, 34 790 sans). C’est un objectif, à mesurer sur au moins trois essais. Il couvre la partie fixe : méthode (1 200 au plus), descriptions des skills et des agents (2 400 au plus), notions déjà vues (400 au plus). L’`index.md` du projet, variable, s’y ajoute.
3. Se déclencher seul au bon moment : personne n’a de commande à apprendre.
4. Fonctionner sous Windows, macOS et Linux.
5. S’installer en une ligne et se mettre à jour seul.

### Ce que le projet ne fait pas
- Il ne remplace ni un avocat, ni un comptable, ni un audit de sécurité.
- Il ne traduit pas ses textes : français uniquement.
- Il ne délègue pas à Copilot ou Antigravity : cette habitude reste dans le `CLAUDE.md` personnel de RocmaDL.

### Ce qui en ferait un échec
- Faire coder la personne, l’interroger ou lui faire la leçon. Aucun exercice, aucun quiz.
- Lui poser une série de questions techniques auxquelles elle ne sait pas répondre.
- Un dossier marketing rempli de chiffres inventés.
- Un empilement de plugins aux méthodes contradictoires.
- Perdre une capacité sans que RocmaDL l’ait vu et accepté.

## 3. Approches étudiées

| Approche | Pour | Contre |
|---|---|---|
| A. Installer ECC, Superpowers et Graphify tels quels | rapide, suivi par leurs auteurs | lourd, trois méthodes concurrentes ; une dépendance absente empêche le chargement |
| **B. Refondre en noyau et packs (choisie par RocmaDL le 30/12/2026)** | une méthode, peu de tokens, en français | plus de travail ; nouveautés à reprendre à la main |
| C. Un seul plugin | installation simple | tout pèse à chaque session |

## 4. Architecture

Dépôt `RocmaDL/studio-dev`, une marketplace de plugins sur le modèle de `~/Dev/studio-creatif`, dont on reprend la structure, `controler.py`, `typographie.py`, la CI et la visite guidée.

| Plugin | Contenu | Dans `dev-complet` |
|---|---|---|
| `dev` | noyau : méthode, cerveau, cartes, garde-fous, ligne de projet, équipage, apprentissage, veille, visite | oui |
| `dev-code` | architecture, API, données, tests, débogage, sécurité, performance, déploiement, relecture par langage | oui |
| `dev-interface` | direction visuelle, composants, accessibilité, mouvement, anti-slop | oui |
| `dev-marche` | idées, jury, étude de marché, dossier, lancement | oui |
| `dev-jeux` | conception et code de jeux, Godot | non |
| `dev-atelier` | vidéo, voix off, musique, Colab, PC léger | non |

`dev-complet` ne dépend que de plugins de ce dépôt. Aucune extension tierce n’est obligatoire. Celles qui restent utiles telles quelles (Stripe, serveurs de langage, Playwright…) figurent dans un catalogue, avec licence et date de relevé.

**Technique.** Deux couches séparées :
- **Les garde-fous, la mémoire et les notifications** passent par des hooks ordinaires de Claude Code, écrits en Node (`.mjs`). Ils ne dépendent pas du mod.
- **Le mod** (TypeScript) ne porte que l’affichage : ligne de projet, équipage, carnet, visite. Sans lui, on perd des panneaux, jamais une protection.

La toute première tâche vérifie que les deux couches cohabitent dans un même plugin ; sinon, le mod devient un plugin à part, `dev-panneaux`. Node est requis : l’installeur le vérifie et explique comment l’ajouter. `controler.py` et `typographie.py` restent en Python, car ils ne servent qu’à l’entretien du dépôt. Deux installeurs : `installer.sh` et `installer.ps1`.

**Mises à jour.** Celles des marketplaces de Claude Code, que l’installeur active. Rien de maison.

**T3 Code.** RocmaDL y migre. Les mods n’y sont pas supposés disponibles, et le fonctionnement des hooks y reste à essayer dès l’étape 1. Chaque skill est utile sans le mod, et un script lie les skills dans `~/.agents/skills`, à relancer après une mise à jour. Le README dit ce qui marche et ce qui manque dans T3 Code.

## 5. Méthode donnée à Claude

Un texte court (1 200 tokens au plus), envoyé à chaque séance. Il applique les guides officiels de décembre 2026 : dire le but, le critère de réussite et la raison des règles ; pas de majuscules impératives ; pas d’étapes imposées quand le jugement suffit ; un hook pour tout ce qui est obligatoire.

- **Comprendre.** Une demande neuve s’ouvre par « Compris » et « Réussi si », puis Claude avance.
- **Choisir à la place de la personne**, sans l’interroger, et montrer le choix (partie 6).
- **Proportionner.** Un petit geste est fait tout de suite. Une fonctionnalité passe par un plan court et des tests. Un projet neuf suit la ligne de projet : brief, PRD, marché, interface, parcours, technique, tests, déploiement, plan, code. Une étape se saute sans justification.
- **Simplicité d’abord** : chercher l’existant avant d’écrire, pas d’abstraction pour un seul usage, une technologie connue plutôt qu’une nouveauté.
- **Prouver** : pas de « c’est fait » sans la commande lancée et son résultat.
- **Relire** : un agent neuf relit tout changement important, un tour, deux au plus.

Claude attend un oui dans cinq cas seulement : publier, envoyer ou déployer ; dépenser ; supprimer pour de bon ; toucher à des données de production ; confier des données privées à un service en ligne ou installer l’extension d’un auteur inconnu.

## 6. Apprendre sans travailler plus

Deux sortes de cartes, jamais suivies d’une question.

**Carte de choix**, quand Claude tranche une décision technique qui compte :
> 🧭 **Postgres plutôt que MongoDB** : tes commandes, clients et factures sont liés entre eux. *On changerait si* les données n’avaient pas de forme fixe.

**Carte de notion**, quand le code montre une idée utile :
> 💡 **Index** : j’en ai mis un sur `email`. Sans lui, la base relit toute la table à chaque connexion. *Coût : des écritures un peu plus lentes.*

- Une à trois phrases, un mot-clé en gras, un lien avec le code qui vient d’être écrit.
- Une carte de notion au plus par réponse. Aucune pour un geste mineur.
- En fin de réponse, un hook repère les cartes et range la notion dans `~/.studio-dev/notions.json`. Il rappelle à Claude les 40 dernières notions vues, pour ne pas les répéter. Une notion revient seulement avec un angle neuf.
- Les cartes de choix rejoignent les décisions du projet. Une décision structurante devient un ADR.
- Un panneau **Carnet**, dans l’application Claude, montre les notions et les choix. Ailleurs, un skill les affiche en texte. Réglage : `discret`, `normal` (départ), `bavard`, `aucun`.

## 7. Le cerveau

Rien n’est écrit dans le dossier du plugin, remplacé à chaque version, ni dans son dossier de données, supprimé à la désinstallation.

| Niveau | Où | Contenu |
|---|---|---|
| Personne | `~/.studio-dev/` | `profil.md`, `lecons.md`, `notions.json`, `idees.md` |
| Projet | `.studio-dev/` à la racine | `index.md`, `decisions.md`, `pieges.md`, `suivi.md` |
| Code | `graphify-out/` | graphe Graphify |

- **Lecture** : au démarrage, Claude reçoit `index.md` seulement (60 lignes au plus) ; il ouvre le reste au besoin.
- **Écriture** : décision prise, piège résolu, prochaine étape. Avant une compaction et en fin de séance, `suivi.md` est mis à jour. Cela remplace les résumés de session d’ECC.
- **Pièges** : ce qui a échoué et pourquoi, pour ne pas le retenter.
- **Confidentialité** : aucun secret. Par défaut, `.studio-dev/` et `graphify-out/` sont exclus de Git par `.git/info/exclude`. La personne peut demander à les versionner. Les ADR vont dans `docs/adr/`, versionnés.
- **Graphify** : le vrai outil, proposé une fois à partir de 150 fichiers de code (seuil provisoire). Le graphe du code se met à jour avec `graphify update`, sans appel à un modèle, en tâche de fond après un commit. L’analyse des documents, qui consomme des tokens, reste à la demande. Sans Graphify, tout le reste fonctionne.
- **Skill court** : `cerveau` pilote `query`, `path` et `explain` en 150 lignes au plus, contre 52 Ko aujourd’hui.

## 8. Garde-fous

Le relevé de départ compte 26 défauts. Chaque chiffre ou incident cité dans le dépôt est d’abord vérifié sur sa page d’origine ; sinon il n’y entre pas.

| Défaut | Garde-fou | Effet |
|---|---|---|
| Secret dans le code ou un commit | motifs de clés contrôlés à l’écriture et au commit | refuse |
| Commande SQL ou shell destructrice | contrôle avant exécution ; base non locale repérée | demande |
| Test supprimé, ignoré ou vidé | comparaison avant et après | demande |
| Paquet inventé ou suspect | nom vérifié avant installation, npm et PyPI seulement au départ | refuse s’il n’existe pas, signale s’il est très récent, laisse passer hors ligne en le disant |
| « C’est fini » sans preuve | à la fin, si du code a changé sans contrôle lancé depuis | renvoie Claude, deux fois au plus |
| Commit cassé | `lint` et `build` s’ils existent | refuse |
| Configuration de contrôle affaiblie | fichiers eslint, tsconfig, CI surveillés | demande |
| Erreur avalée, table sans RLS, politique `USING (true)`, droits vérifiés côté client | motifs repérés à l’écriture | signale à Claude, qui corrige |
| Code dupliqué, sur-ingénierie | méthode et relecture | corrige |
| Coût sans plafond | liste de contrôle avant mise en ligne | signale |

Un garde-fou en panne laisse passer et le dit, sauf pour les secrets et les commandes destructrices : il demande alors l’accord. Chacun se coupe séparément dans les réglages.

## 9. Zéro régression

Référence : l’environnement de RocmaDL au 30/12/2026. La première étape la fige par un script qui lit `~/.claude` et n’en garde que des noms, des tailles et des versions. `parite/parite.json` liste chaque élément, sa destination et sa preuve. La CI échoue si un élément n’a pas de destination ou de preuve.

| Aujourd’hui | Devient |
|---|---|
| Superpowers, 15 skills | noyau (cadrer, planifier, exécuter, vérifier, créer un skill) et `dev-code` (tests, débogage, relecture, branches) |
| ECC, 44 skills | regroupés par sujet dans `dev-code` et `dev-interface`, détail dans `references/` |
| ECC, 18 agents | un relecteur avec une référence par langage, plus sécurité, réparation de build, performance, base de données, accessibilité, référencement, tests de bout en bout, documentation |
| ECC, 17 commandes et accroches actives | skills, garde-fous et cerveau |
| `feature-dev`, `code-simplifier`, `claude-md-management` | `dev-code` et noyau |
| `frontend-design`, `impeccable`, `design-taste-frontend`, `ui-styling` | `dev-interface` |
| Graphify | `cerveau` |
| `task-observer` et ses observations | `apprendre`, observations actuelles reprises |
| Mods `metro` et `equipage` | noyau |
| `/slop-check`, `/deploy-check`, anti-slop, contrôle avant commit | `dev-interface`, `dev-code`, garde-fous |
| Barre d’état, notifications de bureau | noyau, réécrites pour les trois systèmes |
| Voix off, musique, vidéo, Colab, PC léger | `dev-atelier` |
| Serveur MCP Godot | `dev-jeux`, avec guide d’installation |
| Stripe, serveurs de langage TypeScript et C, `agent-desktop`, `reverse-engineer-anything`, plugin Gemini | gardés tels quels, dans le catalogue |
| Messagerie et suivi personnels, `CLAUDE.md` personnel, secrets | restent chez RocmaDL, hors du dépôt |

**Preuve.** Pour un skill : la même demande, sans studio, avec l’ancien outil, puis avec le nouveau. Le nouveau doit faire au moins aussi bien sur des critères écrits avant l’essai. Pour un hook ou un mod : un test automatique. Un élément qui ne passe pas garde l’ancien outil.

**Bascule.** Sauvegarde datée de `~/.claude`, puis désactivation des anciens plugins, sans désinstallation. Une commande de retour en arrière est écrite et essayée avant. Rien ne bascule sans l’accord de RocmaDL.

## 10. Marché

**Une idée arrive.** Elle va dans `idees.md`, avec une note courte. La personne a beaucoup d’idées : la liste les garde et les compare, au lieu d’en lancer dix.

**Tri rapide** (une page) : problème, qui paie, ce qu’ils font aujourd’hui, trois concurrents, océan bleu ou rouge, premier test à moins de 50 €.

**Jury** : un agent neuf, qui n’a pas vu l’enthousiasme de la conversation, donne cinq voix : l’investisseur, le client qui ne paiera pas, le concurrent installé, le comptable, le technicien. Chacun donne son objection la plus forte et ce qui le ferait changer d’avis. Cinq agents séparés seulement sur demande.

**Verdict** : on y va, on teste d’abord, on change X, on arrête. Toujours avec la raison et le prochain geste.

**Dossier** : synthèse d’une page ; problème et clients types ; taille du marché ; PESTEL ; cinq forces de Porter ; benchmark ; matrice de positionnement ; SWOT et ce qu’on en fait ; avantage concurrentiel ; grille océan bleu ; modèle économique ; prix, coûts et point mort ; matrice des risques ; plan de lancement ; accroches ; calendrier de 30 jours ; indicateurs ; repères pour micro-entrepreneur, vérifiés sur les sites officiels et datés.

- Chaque partie s’ouvre par **En clair** (deux phrases) et finit par **Ce que ça change pour toi**. Un mot de marketing est défini à sa première apparition.
- Chaque chiffre porte un lien et une date. Sinon : « non trouvé ». Une estimation montre son calcul et ses hypothèses.
- Sources en Markdown dans `docs/marche/`, et une page HTML imprimable en PDF.
- **Au bon moment** : le studio propose l’étude au début d’un projet, et le plan de lancement quand il approche de la mise en ligne. Une fois chacun, sans insister.

## 11. S’améliorer

- Une correction ou une préférence est appliquée, puis notée avec sa raison. Une leçon confirmée pèse plus.
- Trois usages de la même méthode : Claude propose d’en faire un skill personnel, dans `~/.claude/skills`.
- Un bilan, proposé quand les leçons dépassent 40 lignes, fusionne et retire.
- Le studio ne réécrit jamais ses propres fichiers installés. Il prépare un signalement pour le dépôt, envoyé après accord.
- Chaque lundi, une action GitHub compare les versions d’ECC, de Superpowers et de Graphify, et signale les liens morts.
- Un skill `alleger` mesure ce qui pèse au démarrage, connecteurs compris (environ 27 000 tokens chez RocmaDL, un seul essai), et propose quoi couper.

## 12. Licences et vie privée

Dépôt sous licence MIT. ECC et Superpowers sont en MIT, Graphify en Apache 2.0. `CREDITS.md` cite chaque source, sa licence et ce qui en vient ; les mentions exigées sont conservées. Un texte sans licence claire n’est jamais copié. Aucun nom, adresse, client ou chemin personnel ; un contrôle le vérifie avant chaque envoi. La vérification des paquets n’envoie que leur nom aux registres publics.

## 13. Ordre de construction

| Étape | Livré | Fini quand |
|---|---|---|
| 1 | dépôt, inventaire de parité, noyau, cerveau, cartes, garde-fous | tests verts sur trois systèmes, budget de départ mesuré |
| 2 | `dev-code` et `dev-interface` | parité prouvée avec Superpowers, ECC et les skills d’interface |
| 3 | `dev-marche` | un dossier complet sur une idée fictive, relu et sourcé |
| 4 | `dev-jeux` et `dev-atelier` | parité prouvée |
| 5 | installeurs, visite, guides, README | installation réussie dans un dossier neuf sur trois systèmes |
| 6 | publication, puis bascule de RocmaDL | accord de RocmaDL pour chacune |

Chaque étape donne quelque chose d’utilisable et fait l’objet de son propre plan.

## 14. Laissé à la personne qui construit

Le découpage exact des skills, les noms de fichiers internes, l’apparence des panneaux (sobre, lisible, une seule ambiance au départ), les seuils provisoires, la forme des tests.
