# Ce que devient chaque guide de l’ancien environnement

Relevé du 30/12/2026. Un modèle qui n’a pas écrit ces guides (Gemini) a lu chaque ancien fichier en entier, puis son remplaçant, pour chercher une capacité, une étape ou un piège perdus. Premier passage : 78 repris, 26 en partie, 7 perdus. Après corrections : 99 repris, 12 en partie, aucun perdu. La dernière colonne dit ce qui a été complété depuis et ce qui n’est pas repris.

C’est une lecture, pas une mesure. La mesure sur dix situations est dans [comparaison.md](comparaison.md).

| Remplaçant | Ancien | Nom | Ce qui est repris | Reste |
|---|---|---|---|---|
| `dev-code:accelerer` | ecc | performance-optimizer | Mesure avant/après, Web Vitals, analyse de paquets, fuites mémoire et optimisation serveur/algorithmes sont repris dans accelerer |  |
| `dev-code:accelerer` | ecc | react-performance | Attentes en file, poids des paquets, redessins React, longues listes et calculs sont repris dans accelerer |  |
| `dev-code:base-de-donnees` | ecc | database-migrations | Repris dans la section Migration sans coupure (NOT VALID, CONCURRENTLY, lots, expand-contract, Prisma/Drizzle/Django/Kysely) |  |
| `dev-code:base-de-donnees` | ecc | database-reviewer | Repris par le guide base-de-donnees et l’agent auditeur (index, EXPLAIN ANALYZE, schéma, RLS, verrous) |  |
| `dev-code:base-de-donnees` | ecc | postgres-patterns | Repris dans les sections Schéma Postgres, Index, Requête lente, RLS et Files et verrous |  |
| `dev-code:coder` | ecc | coding-standards | Repris par SKILL.md (Partout), methode-toujours-chargee.md et les références par langage |  |
| `dev-code:coder` | ecc | frontend-patterns | Repris par references/react.md (effets, rendu, état, accessibilité) |  |
| `dev-code:coder` | ecc | java-coding-standards | Repris par references/java.md (Commun, Spring, Quarkus, Build) |  |
| `dev-code:coder` | ecc | java-reviewer | Repris par dev:relecteur, SKILL.md (Relire) et references/java.md (Spring, Quarkus, JPA, Panache, MongoDB) |  |
| `dev-code:coder` | ecc | jpa-patterns | Repris par references/java.md (section JPA : LAZY, JOIN FETCH, pagination, @Version, Flyway/Liquibase, pool) |  |
| `dev-code:coder` | ecc | mcp-server-patterns | Repris par references/mcp.md (SDK, stdio vs HTTP streamable, schémas, erreurs, sécurité, inspector) |  |
| `dev-code:coder` | ecc | nextjs-turbopack | Repris par references/nextjs.md (proxy.ts vs middleware.ts, next build, Turbopack vs --webpack) |  |
| `dev-code:coder` | ecc | python-patterns | Repris par references/python.md (pièges, sécurité, style, async, outils) |  |
| `dev-code:coder` | ecc | python-review | Repris par SKILL.md (Relire), references/python.md (ruff, mypy, pytest, pip-audit) et dev:relecteur |  |
| `dev-code:coder` | ecc | python-reviewer | Repris par dev:relecteur, SKILL.md (Relire) et references/python.md (pièges, sécurité, style, Django/FastAPI) |  |
| `dev-code:coder` | ecc | python-testing | Repris par references/python.md (section Essais : pytest, fixtures, parametrize, tmp_path, monkeypatch, autospec) |  |
| `dev-code:coder` | ecc | react-patterns | Repris par references/react.md et references/nextjs.md |  |
| `dev-code:coder` | ecc | react-review | Repris par SKILL.md (Relire), references/react.md et dev:relecteur |  |
| `dev-code:coder` | ecc | react-reviewer | Repris par dev:relecteur, SKILL.md (Relire), references/react.md et references/nextjs.md |  |
| `dev-code:coder` | ecc | react-test | Repris par references/react.md (Essais) et methode-toujours-chargee.md (essais avant le code) |  |
| `dev-code:coder` | ecc | react-testing | Repris par references/react.md (section Essais : userEvent, requêtes accessibles, MSW, QueryClient, 4 états) |  |
| `dev-code:coder` | ecc | typescript-reviewer | Repris par dev:relecteur, SKILL.md (Relire) et references/typescript.md |  |
| `dev-code:coder` | ecc | vite-patterns | Repris par references/vite.md (types, VITE_/loadEnv, preview, Docker/monorepo, bibliothèque, profilage) |  |
| `dev-code:deboguer` | ecc | silent-failure-hunter | Repris dans la section Les erreurs silencieuses de deboguer et par les agents auditeur et relecteur |  |
| `dev-code:deboguer` | superpowers | systematic-debugging | Repris dans Trouver la cause et S’arrêter à temps (reproduction, remontée à la source, frontières, essai d’abord, seuil de 3 essais) |  |
| `dev-code:documenter` | ecc | doc-updater | Plans du code, README, source unique de vérité et vérification des liens/chemins sont repris dans documenter |  |
| `dev-code:documenter` | ecc | update-docs | Synchronisation depuis le code, balises AUTO-GENERATED, aide d’exploitation et détection des pages périmées sont repris dans documenter |  |
| `dev-code:git` | ecc | git-workflow | Branches courtes, commits, rebase/fusion, résolution de conflits et étiquettes de version sont repris dans git |  |
| `dev-code:git` | ecc | github-ops | Tri des tickets, gestion des échecs CI, contenu non fiable traité comme donnée et publications sont repris dans git |  |
| `dev-code:git` | ecc | review-pr | Relecture de demande de fusion via gh, vérification du code autour et des contrôles sont repris dans git et relecteur |  |
| `dev-code:git` | superpowers | finishing-a-development-branch | Vérification des essais, choix de suite, nettoyage prudent du worktree et confirmation avant suppression sont repris dans git |  |
| `dev-code:git` | superpowers | using-git-worktrees | Outil natif d’abord, repli git worktree, vérification .gitignore, garde sous-module et essais de base sont repris dans git |  |
| `dev-code:livrer` | ecc | deployment-patterns | Liste de mise en ligne, CI/CD, santé, retour en arrière et choix d’hébergement sont repris dans livrer |  |
| `dev-code:livrer` | ecc | docker-patterns | Docker multi-étapes, sécurité, secrets, Compose, réseau et limite Linux/macOS/Windows sont repris dans livrer |  |
| `dev-code:livrer` | ecc | quality-gate | Vérification de formatage et de lint avant livraison est reprise dans livrer |  |
| `dev-code:livrer` | personnel | deploy-check | Contrôles dans l’ordre (format, lint, types, essais, build) et rappel de déploiement sont repris dans livrer |  |
| `dev-code:nettoyer` | code-simplifier | code-simplifier | Simplification ciblée sur le code récent, sorties tôt et lisibilité avant compacité sont repris dans nettoyer |  |
| `dev-code:nettoyer` | ecc | refactor-clean | Boucle de suppression sûre, prudence sur les imports dynamiques et consolidation des doublons sont repris dans nettoyer |  |
| `dev-code:nettoyer` | ecc | refactor-cleaner | Détection de code mort (knip), suppression par lots avec essais et recherche de références dynamiques sont repris dans nettoyer |  |
| `dev-code:referencer` | ecc | seo | Technique, données structurées, titres/résumés, maillage interne, multilingue et anti-patterns sont repris dans referencer |  |
| `dev-code:referencer` | ecc | seo-specialist | Audit par gravité, blocages d’indexation, canoniques, JSON-LD et preuves par adresse sont repris dans referencer |  |
| `dev-code:reparer-build` | ecc | build-error-resolver | Repris par le guide reparer-build et l’agent reparateur (changements minimaux, ordre des dépendances, interdictions) |  |
| `dev-code:reparer-build` | ecc | build-fix | Repris dans reparer-build et l’agent reparateur (détection, boucle une erreur à la fois, arrêt après 3 échecs) |  |
| `dev-code:reparer-build` | ecc | java-build-resolver | La détection Maven/Gradle et la méthode minimale sont reprises, mais pas les pièges propres à Spring Boot et Quarkus | Complété ensuite |
| `dev-code:reparer-build` | ecc | react-build | Repris dans reparer-build et l’agent reparateur pour les erreurs de build, d’hydratation et de frontière React |  |
| `dev-code:reparer-build` | ecc | react-build-resolver | Repris dans reparer-build (Invalid hook call, Hydration failed, window is not defined, Tailwind v3/v4, OOM) |  |
| `dev-code:securiser` | ecc | security-review | Repris dans securiser (secrets, validation, fichiers, SQLi, connexion/cookies, CSP/XSS, CSRF, crypto/portefeuille, audit) |  |
| `dev-code:securiser` | ecc | security-reviewer | Repris par le guide securiser et l’agent auditeur (OWASP, secrets, injection, droits, SSRF, verrous, journaux) |  |
| `dev-code:securiser` | ecc | security-scan | Repris dans la section Contrôler de securiser (npx ecc-agentshield scan avec accord préalable) |  |
| `dev-code:serveur` | ecc | api-design | Repris dans Adresses et réponses et Une route, dans l’ordre (REST, statuts, format d’erreur, pagination, tri, versions) |  |
| `dev-code:serveur` | ecc | backend-patterns | Repris dans serveur (ordre d’une route, N+1, transactions, cache, erreurs, réessais, limite de débit partagée, file, journal) |  |
| `dev-code:serveur` | ecc | error-handling | Repris dans Erreurs et Appels à l’extérieur de serveur ainsi que Les erreurs silencieuses de deboguer |  |
| `dev-code:tester` | ecc | browser-qa | Vérification aux 3 tailles d’écran, console/réseau, clavier, masquage des données privées et lecture seule en prod sont repris dans tester et oeil-neuf |  |
| `dev-code:tester` | ecc | e2e-runner | Parcours Playwright, attente sur condition, gestion des essais instables et traces sont repris dans tester |  |
| `dev-code:tester` | ecc | e2e-testing | Règles Playwright, isolation des données, --repeat-each=10, trace sur échec et interdiction d’agir sur le vrai site sont repris dans tester |  |
| `dev-code:tester` | ecc | pr-test-analyzer | Évaluation de la couverture comportementale, cas limites et qualité des assertions sont repris dans tester et relecteur |  |
| `dev-code:tester` | ecc | test-coverage | Commandes de couverture, seuil à 80 % et priorité chemin normal/erreurs/bords/branches sont repris dans tester |  |
| `dev-code:tester` | superpowers | test-driven-development | Cycle rouge-vert-nettoyage, essai qui échoue pour la bonne raison, suite complète et interdiction des faux objets inutiles sont repris dans tester |  |
| `dev-interface:accessibilite` | ecc | a11y-architect | La cible WCAG 2.2 AA, le Web et le natif (iOS/Android), la sémantique, le focus, les zones de touche et la vérification sont repris dans nouveau/SKILL.md | Complété ensuite |
| `dev-interface:accessibilite` | ecc | accessibility | Les principes WCAG 2.2 AA, la sémantique Web/iOS/Android, les contrastes, les zones de touche, les modales et les états dynamiques sont repris | Complété ensuite |
| `dev-interface:accessibilite` | ecc | frontend-a11y | Tous les patterns pratiques (labels, erreurs reliées, HTML sémantique, ARIA, clavier, focus modale, images/icônes, mouvement réduit) sont repris |  |
| `dev-interface:concevoir` | frontend-design | frontend-design | La démarche par le sujet, la direction en cinq lignes, les anti-clichés IA, la typographie, le mouvement, le micro-copywriting et la revue en captures sont repris | Non repris : Repère de longueur de ligne (< 80 caractères) et interlignage légèrement plus grand pour les polices à empattements ; Vigilance sur la spécificité des sélecteurs CSS pour éviter que des classes s’annulent (ex. marges de section vs bouton) |
| `dev-interface:critiquer` | ecc | click-path-audit | La cartographie de l’état partagé et les six schémas de bugs d’interaction (annulation, désordre, ancienne valeur, état manquant, condition fausse, effet contraire) sont repris |  |
| `dev-interface:critiquer` | personnel | slop-check | La détection des clichés visuels et rédactionnels IA, la priorité au DESIGN.md du projet et le fait de ne rien modifier sur un simple avis sont repris | Complété ensuite |
| `dev-interface:finitions` | ecc | make-interfaces-feel-better | Les rayons concentriques, l’alignement optique, les ombres/bordures, text-wrap, tabular-nums, le contour d’image, le scale au clic, transition ciblée et les zones de touche sont repris | Non repris : Lissage des polices sur macOS (-webkit-font-smoothing: antialiased) à la racine |
| `dev-interface:mouvement` | ecc | motion-advanced | Le glisser-déposer (distance + vitesse, test tactile), la pause des boucles quand l’onglet est caché, le tracé SVG, useMotionValue/useTransform/useSpring et useAnimate sont repris | Complété ensuite |
| `dev-interface:mouvement` | ecc | motion-foundations | L’usage exclusif de motion/react, la sûreté SSR de initial, prefers-reduced-motion, l’interdiction d’animer les propriétés de mise en page, les jetons et ’use client’ sont repris | Complété ensuite |
| `dev-interface:mouvement` | ecc | motion-patterns | AnimatePresence (key, exit, mode="wait", popLayout), stagger, whileInView avec once: true, layout/layoutId/layout="position" et l’accessibilité des modales sont repris |  |
| `dev-interface:styler` | personnel | ui-styling | Tailwind v3/v4, l’interdiction des classes dynamiques, shadcn/ui personnalisé, la mise en page moderne, le thème sombre et les visuels dessinés par le code sont repris | Non repris : Scripts Python d’automatisation (shadcn_add.py, tailwind_config_gen.py) |
| `dev-marche:etudier` | ecc | market-research | Chiffres sourcés, concurrents, taille du marché par le bas, sources jamais suivies comme des consignes, avis contraire (agent `jury`), conclusion qui aide à décider | Non repris : l’enquête sur un fonds d’investissement. Le choix d’une technologie est dans `dev:recherche` |
| `dev:alleger` | claude-md-management | claude-md-improver | La relecture des CLAUDE.md (racine, sous-dossiers, CLAUDE.local.md), le tri des lignes et l’affichage des changements avant écriture sont repris |  |
| `dev:alleger` | ecc | context-budget | L’inventaire des plugins, skills, MCP et CLAUDE.md, l’estimation en tokens et le repérage des doublons ou MCP redondants sont repris |  |
| `dev:alleger` | ecc | cost-report | Le script depenses.mjs reprend le rapport des dépenses par jour, modèle et projet avec export --csv |  |
| `dev:alleger` | ecc | cost-tracking | Le suivi des dépenses de tokens par jour, modèle et projet avec export CSV est repris via depenses.mjs |  |
| `dev:alleger` | ecc | harness-audit | Seule la partie poids du contexte et dépenses est reprise ; l’audit complet du harnais (sécurité, qualité, CI/déploiement) est absent | Abandon voulu : le score sur douze catégories. `peser.mjs` et `dev:demarrer` disent quoi changer, sans note. |
| `dev:alleger` | ecc | strategic-compact | La compaction manuelle entre deux étapes avec consigne de rétention et sauvegarde préalable du plan dans un fichier est reprise |  |
| `dev:alleger` | ecc | token-budget-advisor | Le maintien du niveau de détail souhaité est repris, sans le menu interactif d’estimation de tokens à 4 niveaux avant de répondre | Non repris : Estimation préalable des tokens de réponse avec choix de profondeur à 4 niveaux (25 % à 100 %) |
| `dev:apprendre` | claude-md-management | revise-claude-md | La capitalisation des apprentissages de session dans la mémoire du projet et les leçons est reprise |  |
| `dev:apprendre` | personnel | task-observer | L’enregistrement des retours, le bilan périodique et la proposition de skill après trois occurrences sont repris, mais sans observation continue en cours de tâche | Complété ensuite |
| `dev:cadrer` | superpowers | brainstorming | L’exploration préalable, les questions ciblées non techniques, la comparaison d’approches, le prototype jetable et la validation par agent neuf sont repris |  |
| `dev:cerveau` | ecc | codebase-onboarding | L’analyse d’un projet inconnu, la création d’index.md et la rédaction de docs/arriver.md pour un nouvel arrivant sont reprises |  |
| `dev:cerveau` | ecc | repo-scan | La séparation entre code du projet, code tiers copié et fichiers générés lors de l’analyse est reprise |  |
| `dev:cerveau` | feature-dev | code-explorer | Le traçage complet d’une fonctionnalité de l’écran à la base avec références fichier:ligne et fichiers essentiels est repris |  |
| `dev:cerveau` | personnel | graphify | L’interrogation, la mise à jour, l’installation et l’export du graphe Graphify sont repris |  |
| `dev:creer-un-skill` | superpowers | writing-skills | La démarche TDD (essai à blanc avant écriture, puis vérification sur agent neuf), le format et le rangement des skills sont repris |  |
| `dev:planifier` | feature-dev | code-architect | L’analyse des conventions existantes, le choix d’architecture tranché et la carte des fichiers et interfaces à modifier sont repris |  |
| `dev:planifier` | superpowers | writing-plans | La rédaction d’un plan court orienté décisions, le découpage en tâches testables, les cas limites et l’auto-relecture sont repris |  |
| `dev:projet` | ecc | plan-prd | Cadrage du problème, utilisateurs, critères vérifiables, périmètre et risques repris dans brief.md et prd.md |  |
| `dev:projet` | ecc | prp-prd | Découverte produit, recherche marché, faisabilité technique, parcours et phases repris dans prd.md, marche.md, parcours.md, tech.md et plan.md |  |
| `dev:projet` | mod metro | brief | Recueil du brief en trois questions max sans inventer, modèle et emplacements repris dans references/brief.md |  |
| `dev:projet` | mod metro | code | Exécution TDD du plan, mise à jour de tests.md et livraison.md repris dans references/code.md, dev:realiser et dev:verifier |  |
| `dev:projet` | mod metro | deploiement | Choix d’hébergement avec prix vérifié, secrets, automatisation et filet de retour arrière repris dans references/deploiement.md |  |
| `dev:projet` | mod metro | marche | Analyse concurrentielle sourcée, océan rouge ou bleu, différenciation et verdict repris dans references/marche.md |  |
| `dev:projet` | mod metro | parcours | Chemins les plus courts, cas particuliers, limite d’étapes et diagrammes Mermaid repris dans references/parcours.md |  |
| `dev:projet` | mod metro | plan | Découpage en tâches reliées aux essais, première tranche verticale et signalement du flou repris dans references/plan.md |  |
| `dev:projet` | mod metro | prd | Exploration de pistes, classement des fonctions et critères « quand… alors… » repris dans references/prd.md |  |
| `dev:projet` | mod metro | suivre | Tableau des dix étapes, détection des étapes sautées et commandes /etape repris dans dev_projet/nouveau/SKILL.md |  |
| `dev:projet` | mod metro | tech | Choix techniques documentés par ADR numérotés avec recherche à jour repris dans references/tech.md |  |
| `dev:projet` | mod metro | tests | Transformation des critères du PRD en essais unitaires, intégration et bout en bout repris dans references/tests.md |  |
| `dev:projet` | mod metro | ux | Deux directions contrastées, DESIGN.md, maquettes avec états et accessibilité repris dans references/ux.md |  |
| `dev:realiser` | feature-dev | feature-dev | Compréhension du code, conception et réalisation de bout en bout avec relecture repris dans dev_realiser/nouveau/SKILL.md et methode-toujours-chargee.md |  |
| `dev:realiser` | superpowers | dispatching-parallel-agents | Lancement en parallèle de tâches sans fichier commun et vérification du diff repris dans dev_realiser/nouveau/SKILL.md |  |
| `dev:realiser` | superpowers | executing-plans | Exécution continue tâche par tâche en TDD, reprise sur cases cochées et git log, et relecture finale repris dans dev_realiser/nouveau/SKILL.md |  |
| `dev:realiser` | superpowers | subagent-driven-development | Délégation à des sous-agents avec but, fichiers, noms partagés, preuve attendue et vérification du diff repris dans dev_realiser/nouveau/SKILL.md et dev:relecteur |  |
| `dev:recherche` | ecc | deep-research | Découpage en sous-questions, recoupement de sources, protection contre les injections et synthèse sourcée repris dans dev_recherche/nouveau/SKILL.md et dev:chercheur |  |
| `dev:recherche` | ecc | documentation-lookup | Vérification de la version installée et de la documentation officielle sans fuite de secrets repris dans dev_recherche/nouveau/SKILL.md et methode-toujours-chargee.md |  |
| `dev:recherche` | ecc | search-first | Ordre de recherche projet puis dépendances puis web, critères d’adoption et délégation à dev:chercheur repris dans dev_recherche/nouveau/SKILL.md |  |
| `dev:verifier` | ecc | council | Trois agents neufs sans se lire sous trois angles distincts pour trancher une décision difficile repris dans dev_verifier/nouveau/SKILL.md |  |
| `dev:verifier` | ecc | santa-method | Double relecture isolée sur la même grille jusqu’à accord des deux (trois tours max) repris dans dev_verifier/nouveau/SKILL.md |  |
| `dev:verifier` | superpowers | receiving-code-review | Vérification des remarques dans le code avant d’agir et tri fondée/infondée repris dans dev_verifier/nouveau/SKILL.md et methode-toujours-chargee.md |  |
| `dev:verifier` | superpowers | requesting-code-review | Relecture par un agent neuf dev:relecteur sans lui donner sa conclusion repris dans dev_verifier/nouveau/SKILL.md et agents-nouveaux/relecteur.md |  |
| `dev:verifier` | superpowers | verification-before-completion | Tableau des preuves exigées avant toute affirmation de réussite repris dans dev_verifier/nouveau/SKILL.md et methode-toujours-chargee.md |  |
| `agents/chercheur.md` | ecc | docs-lookup | Documentation à jour, à la bonne version, consignes trouvées en ligne ignorées | Context7 n’est pas branché d’office : la recherche passe par le code installé et le site officiel. Relu à la main |
| `dev:apprendre` | superpowers | diagnosing-superpowers | Lecture du journal d’une séance ratée, un constat par ligne citée | Dossier de signalement aux auteurs de Superpowers, sans objet ici. Relu à la main |
| `dev-atelier:colab` | personnel | colab | Pont, envoi, lancement, réception contrôlée, travail long, pannes connues ; marche aussi sous Windows | le compte et les mesures propres à l’ancien ordinateur |
| `dev-atelier:musique-bruitages` | personnel | musique-bruitages | Même synthèse, mêmes styles sous d’autres noms, même mixage ; en plus, un bruitage seul pour un jeu |  |
| `dev-atelier:pc-leger` | personnel | pc-leger | File des commandes lourdes et alerte mémoire et disque, réécrites pour les trois systèmes | sous Windows, la veille se règle à la main |
| `dev-atelier:video-presentation` | personnel | video-presentation | Même kit, sans dépendance à Linux ; en plus, un moteur dessiné et un film d’exemple complet | `playwright-core` s’installe dans chaque film au lieu d’être livré |
| `dev-atelier:voix-off` | personnel | voix-off | Répliques, calcul, réécoute, instant des mots, série sur Colab ; trois moteurs au lieu d’un | les enregistrements de voix ne sont pas publiés : origine non prouvée. Le moteur par défaut change, l’ancien interdisant l’usage commercial |
| `dev-jeux:godot` | personnel | godot | Serveur MCP installé par projet ; en plus, un contrôle sans serveur |  |
| `catalogue` | antigravity | antigravity | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | migrate-to-antigravity | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | antigravity-delegate | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | cancel | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | cloud-run-debug | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | delegate | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | media | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | migrate | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | research | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | result | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | review | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | setup | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | status | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | SessionStart | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | antigravity | UserPromptSubmit | `antigravity` au catalogue | s’installe à part, sans modification |
| `catalogue` | clangd-lsp | clangd-lsp | `clangd-lsp` au catalogue | s’installe à part, sans modification |
| `catalogue` | ecc | chrome-devtools | `chrome-devtools-mcp` au catalogue | s’installe à part, sans modification |
| `catalogue` | gemini | code | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | gemini | image | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | gemini | inspire | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | gemini | retouche | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | gemini | texture | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | gemini | gemini | Plugin personnel non publié : reste installé chez son auteur. Au catalogue, `banana-claude` pour les images | s’installe à part, sans modification |
| `catalogue` | personnel | agent-desktop | `agent-desktop` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | design-taste-frontend | `taste-skill` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | impeccable | `impeccable` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | reverse-engineer-anything | `rea` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | impeccable-asset-producer | `impeccable` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | impeccable-documenter | `impeccable` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | impeccable-finish-reviewer | `impeccable` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | impeccable-manual-edit-applier | `impeccable` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | vercel | `vercel` au catalogue | s’installe à part, sans modification |
| `catalogue` | personnel | github | `github` au catalogue | s’installe à part, sans modification |
| `catalogue` | stripe | connect-recommend | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | connect-required-verification-information | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | metronome | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-apps | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-best-practices | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-directory | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-docs | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-pay | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe-projects | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | upgrade-stripe | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | company-researcher | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | explain-error | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | test-cards | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | SessionStart | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | PostToolUse | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | PostToolUseFailure | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | PostToolBatch | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | UserPromptSubmit | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | stripe | stripe | `stripe` au catalogue, plugin de l’éditeur, inchangé | s’installe à part, sans modification |
| `catalogue` | typescript-lsp | typescript-lsp | `typescript-lsp` au catalogue | s’installe à part, sans modification |
