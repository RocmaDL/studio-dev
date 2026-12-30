# Le catalogue

<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->

38 extensions faites par d’autres, utiles à côté du studio. Rien ici n’est obligatoire. Pas besoin de tout lire : dis ce que tu veux faire, Claude cherche ici et propose.

| Niveau | Ce que ça veut dire |
|---|---|
| **officiel** | Publié par l’éditeur du service, ou présent dans l’annuaire d’Anthropic |
| **repéré** | Existence, licence et activité relevées, mais **pas lu**. Claude le lit avant de l’installer |

Étoiles, licences et dates relevées sur GitHub le 30/12/2026. Un grand nombre d’étoiles ne garantit pas la sécurité. Chaque extension pèse au démarrage : garde celles qui servent.

## Écrire et comprendre le code

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [typescript-lsp](https://github.com/anthropics/claude-plugins-official) | Montre à Claude les vraies erreurs de types et les définitions en TypeScript et JavaScript, sans tout relire. | Demande `npm install -g typescript-language-server typescript`. | officiel | 50 957 | Apache-2.0 | 25/12/2026 |
| [pyright-lsp](https://github.com/anthropics/claude-plugins-official) | La même chose pour Python. | Demande `npm install -g pyright`. | officiel | 50 957 | Apache-2.0 | 25/12/2026 |
| [clangd-lsp](https://github.com/anthropics/claude-plugins-official) | La même chose pour C et C++. | Demande clangd, fourni par LLVM. | officiel | 50 957 | Apache-2.0 | 25/12/2026 |
| [context7](https://github.com/upstash/context7) | Va chercher la documentation à jour d’une bibliothèque, à la bonne version. | Les questions partent vers le service Context7 : n’y mets rien de confidentiel. | officiel | 67 169 | MIT | 30/12/2026 |
| [github](https://github.com/github/github-mcp-server) | Issues, relectures et recherche de code sur GitHub. | Compte GitHub. Demande un jeton : le limiter aux dépôts utiles. La commande `gh` suffit souvent et ne pèse rien au démarrage. | officiel | 35 647 | MIT | 30/12/2026 |
| [security-guidance](https://github.com/anthropics/claude-plugins-official) | Relit chaque modification pour y chercher des failles. | Recoupe en partie les garde-fous du studio et consomme des tokens à chaque relecture. | officiel | 50 957 | Apache-2.0 | 25/12/2026 |

## Bases de données

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [supabase](https://github.com/supabase-community/supabase-plugin) | Tables, migrations, comptes et fichiers d’un projet Supabase. | Compte Supabase. Le brancher sur un projet d’essai, jamais sur la base des vrais clients. | officiel | 78 | à vérifier | 16/10/2026 |
| [neon](https://github.com/neondatabase/agent-skills) | Bases Postgres Neon, avec une copie de la base par branche. | Compte Neon. Travailler sur une branche de la base, pas sur la principale. | officiel | 132 | Apache-2.0 | 30/12/2026 |
| [prisma](https://github.com/prisma/claude-plugin) | Schéma et migrations avec Prisma. | Aucune licence indiquée dans son dépôt. | officiel | 0 | à vérifier | 30/12/2026 |
| [mongodb](https://github.com/mongodb/agent-skills) | Explorer et modéliser une base MongoDB. | Lui donner un compte en lecture seule. | officiel | 225 | Apache-2.0 | 30/12/2026 |
| [dbhub](https://github.com/bytebase/dbhub) | Un seul serveur léger pour interroger Postgres, MySQL, SQLite et d’autres bases. | Lui donner un compte en lecture seule. | repéré | 4 225 | MIT | 30/12/2026 |

## Mettre en ligne et surveiller

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [vercel](https://github.com/vercel/vercel-plugin) | Déployer sur Vercel, lire les journaux, régler un domaine. | Compte Vercel. | officiel | 386 | à vérifier | 29/12/2026 |
| [cloudflare](https://github.com/cloudflare/skills) | Workers, bases D1, stockage R2 et outil Wrangler. | Compte Cloudflare. | officiel | 3 823 | Apache-2.0 | 17/12/2026 |
| [netlify-skills](https://github.com/netlify/context-and-tools) | Sites, fonctions et formulaires sur Netlify. | Compte Netlify. | officiel | 66 | MIT | 30/12/2026 |
| [railway](https://github.com/railwayapp/railway-skills) | Serveur et base de données chez Railway. | Compte Railway. | officiel | 350 | MIT | 18/12/2026 |
| [sentry](https://github.com/getsentry/plugin-claude) | Lit les erreurs que rencontrent les vrais utilisateurs et aide à les corriger. | Compte Sentry. | officiel | 5 | MIT | 29/12/2026 |
| [posthog](https://github.com/PostHog/ai-plugin) | Mesure d’usage, tests A/B et mises en service progressives. | Compte PostHog. Dès qu’il suit des visiteurs, le site peut devoir demander leur consentement. | officiel | 109 | MIT | 30/12/2026 |

## Paiements et mails

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [stripe](https://github.com/stripe/ai) | Paiements, abonnements et cartes d’essai, d’après les consignes de Stripe. | Compte Stripe. Rester en mode test ; le passage aux vrais paiements se fait à la main. Il ajoute ses propres hooks. | officiel | 2 179 | MIT | 24/12/2026 |
| [resend](https://github.com/resend/resend-skills) | Envoyer les mails d’une application : bienvenue, facture, mot de passe oublié. | Compte Resend. | officiel | 229 | MIT | 29/12/2026 |

## Interface et navigateur

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [playwright](https://github.com/microsoft/playwright-mcp) | Pilote un navigateur pour essayer une page comme le ferait quelqu’un. | rien de particulier | officiel | 41 678 | Apache-2.0 | 28/12/2026 |
| [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Vitesse, réseau et erreurs d’une page, dans Chrome. | Demande Chrome. Plus de trente outils ajoutés : l’activer seulement quand on s’en sert. | officiel | 65 007 | BSD-3-Clause | 30/12/2026 |
| [figma](https://github.com/figma/mcp-server-guide) | Passer d’une maquette Figma au code, et l’inverse. | Compte Figma. Aucune licence indiquée dans son dépôt. | officiel | 2 680 | à vérifier | 17/12/2026 |
| [impeccable](https://github.com/pbakaus/impeccable) | Vocabulaire et critiques pour pousser une interface plus loin que `dev-interface`. | Long à charger. | repéré | 133 681 | Apache-2.0 | 29/12/2026 |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Direction artistique très poussée pour sites d’entreprise, avec contrôle dans le navigateur. | Impose un style marqué : le réserver aux pages vitrines. | repéré | 135 321 | MIT | 28/12/2026 |
| [shadcn](https://github.com/shadcn-ui/ui) | Composants accessibles à copier dans son projet React. | rien de particulier | repéré | 132 057 | MIT | 29/12/2026 |

## Jeux et mobile

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [expo](https://github.com/expo/skills) | Applications iPhone et Android avec React Native. | Demande Node. | officiel | 4 491 | MIT | 18/12/2026 |
| [unity](https://github.com/Unity-Technologies/unity-agent-plugin) | Créer des jeux avec Unity. | Demande Unity. | officiel | 781 | à vérifier | 19/12/2026 |
| [godot-mcp-runtime](https://github.com/Erodenn/godot-mcp-runtime) | Pilote l’éditeur Godot : scènes, partie lancée, captures. | Demande Godot 4.5 ou plus. Beaucoup d’outils : le brancher par projet de jeu. | repéré | 129 | MIT | 13/11/2026 |

## Autour de Claude

| Extension | À quoi ça sert | À savoir | Niveau | Étoiles | Licence | Activité |
|---|---|---|---|---|---|---|
| [graphify](https://github.com/Graphify-Labs/graphify) | Carte d’un gros projet, pour répondre sans tout relire. | rien de particulier | repéré | 166 984 | Apache-2.0 | 29/12/2026 |
| [antigravity](https://github.com/yuting0624/antigravity-for-claude-code) | Confie des tâches délimitées à Gemini, pour économiser les tokens de Claude. | Compte Google. Demande Antigravity CLI. Le code envoyé part chez Google. | repéré | 612 | MIT | 29/12/2026 |
| [banana-claude](https://github.com/AgriciDaniel/banana-claude) | Créer des images avec Gemini. | Demande Python 3.11 et une clé d’API Gemini. La clé est facturée à part d’un abonnement Google. | repéré | 1 354 | MIT | 25/12/2026 |
| [agent-desktop](https://github.com/vercel-labs/agent-desktop) | Fait cliquer et taper Claude dans les logiciels de l’ordinateur. | Il agit pour de vrai dans tes logiciels : le surveiller. | repéré | 29 757 | Apache-2.0 | 29/12/2026 |
| [rea](https://github.com/morluto/rea) | Étudie un programme sans son code source. | Seulement sur un logiciel que tu as le droit d’étudier. | repéré | 516 769 | MIT | 30/12/2026 |
| [huggingface-skills](https://github.com/huggingface/skills) | Trouver, essayer et adapter des modèles d’IA ouverts. | Compte Hugging Face. | officiel | 11 593 | Apache-2.0 | 29/12/2026 |
| [plugin-dev](https://github.com/anthropics/claude-plugins-official) | Fabriquer ses propres plugins pour Claude Code. | rien de particulier | officiel | 50 957 | Apache-2.0 | 25/12/2026 |
| [mcp-server-dev](https://github.com/anthropics/claude-plugins-official) | Fabriquer un serveur MCP. | rien de particulier | officiel | 50 957 | Apache-2.0 | 25/12/2026 |
| [superpowers](https://github.com/obra/superpowers) | Méthode de travail complète pour agents de code, en anglais. | Fait double emploi avec le studio : choisir l’un ou l’autre. | repéré | 345 920 | MIT | 25/12/2026 |
| [ecc](https://github.com/affaan-m/ECC) | Très grande collection de skills et d’agents, en anglais. | Pèse lourd au démarrage et recoupe le studio : n’en prendre que des morceaux. | repéré | 332 051 | MIT | 30/12/2026 |

Une extension manque, ou l’une d’elles pose problème ? Ouvre une demande dans l’onglet **Issues** du dépôt.
