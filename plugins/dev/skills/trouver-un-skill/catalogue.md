# Catalogue du studio

<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->

- **officiel** : publié par l’éditeur du service, ou présent dans l’annuaire d’Anthropic.
- **repéré** : existence, licence et activité relevées, **pas lu**. Applique le contrôle du skill avant de proposer l’installation.

Propose une extension quand le projet en a besoin, une ou deux au plus. Presque tout est en anglais ; réponds en français.

## Écrire et comprendre le code

- **typescript-lsp** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Montre à Claude les vraies erreurs de types et les définitions en TypeScript et JavaScript, sans tout relire. Demande `npm install -g typescript-language-server typescript`. → `/plugin install typescript-lsp@claude-plugins-official`
- **pyright-lsp** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : La même chose pour Python. Demande `npm install -g pyright`. → `/plugin install pyright-lsp@claude-plugins-official`
- **clangd-lsp** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : La même chose pour C et C++. Demande clangd, fourni par LLVM. → `/plugin install clangd-lsp@claude-plugins-official`
- **context7** (officiel, [upstash/context7](https://github.com/upstash/context7)) : Va chercher la documentation à jour d’une bibliothèque, à la bonne version. Les questions partent vers le service Context7 : n’y mets rien de confidentiel. → `/plugin install context7@claude-plugins-official`
- **github** (officiel, [github/github-mcp-server](https://github.com/github/github-mcp-server)) : Issues, relectures et recherche de code sur GitHub. Compte GitHub. Demande un jeton : le limiter aux dépôts utiles. La commande `gh` suffit souvent et ne pèse rien au démarrage. → `/plugin install github@claude-plugins-official`
- **security-guidance** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Relit chaque modification pour y chercher des failles. Recoupe en partie les garde-fous du studio et consomme des tokens à chaque relecture. → `/plugin install security-guidance@claude-plugins-official`

## Bases de données

- **supabase** (officiel, [supabase-community/supabase-plugin](https://github.com/supabase-community/supabase-plugin)) : Tables, migrations, comptes et fichiers d’un projet Supabase. Compte Supabase. Le brancher sur un projet d’essai, jamais sur la base des vrais clients. → `/plugin install supabase@claude-plugins-official`
- **neon** (officiel, [neondatabase/agent-skills](https://github.com/neondatabase/agent-skills)) : Bases Postgres Neon, avec une copie de la base par branche. Compte Neon. Travailler sur une branche de la base, pas sur la principale. → `/plugin install neon@claude-plugins-official`
- **prisma** (officiel, [prisma/claude-plugin](https://github.com/prisma/claude-plugin)) : Schéma et migrations avec Prisma. Aucune licence indiquée dans son dépôt. → `/plugin install prisma@claude-plugins-official`
- **mongodb** (officiel, [mongodb/agent-skills](https://github.com/mongodb/agent-skills)) : Explorer et modéliser une base MongoDB. Lui donner un compte en lecture seule. → `/plugin install mongodb@claude-plugins-official`
- **dbhub** (repéré, [bytebase/dbhub](https://github.com/bytebase/dbhub)) : Un seul serveur léger pour interroger Postgres, MySQL, SQLite et d’autres bases. Lui donner un compte en lecture seule. → serveur MCP, à brancher par projet

## Mettre en ligne et surveiller

- **vercel** (officiel, [vercel/vercel-plugin](https://github.com/vercel/vercel-plugin)) : Déployer sur Vercel, lire les journaux, régler un domaine. Compte Vercel. → `/plugin install vercel@claude-plugins-official`
- **cloudflare** (officiel, [cloudflare/skills](https://github.com/cloudflare/skills)) : Workers, bases D1, stockage R2 et outil Wrangler. Compte Cloudflare. → `/plugin install cloudflare@claude-plugins-official`
- **netlify-skills** (officiel, [netlify/context-and-tools](https://github.com/netlify/context-and-tools)) : Sites, fonctions et formulaires sur Netlify. Compte Netlify. → `/plugin install netlify-skills@claude-plugins-official`
- **railway** (officiel, [railwayapp/railway-skills](https://github.com/railwayapp/railway-skills)) : Serveur et base de données chez Railway. Compte Railway. → `/plugin install railway@claude-plugins-official`
- **sentry** (officiel, [getsentry/plugin-claude](https://github.com/getsentry/plugin-claude)) : Lit les erreurs que rencontrent les vrais utilisateurs et aide à les corriger. Compte Sentry. → `/plugin install sentry@claude-plugins-official`
- **posthog** (officiel, [PostHog/ai-plugin](https://github.com/PostHog/ai-plugin)) : Mesure d’usage, tests A/B et mises en service progressives. Compte PostHog. Dès qu’il suit des visiteurs, le site peut devoir demander leur consentement. → `/plugin install posthog@claude-plugins-official`

## Paiements et mails

- **stripe** (officiel, [stripe/ai](https://github.com/stripe/ai)) : Paiements, abonnements et cartes d’essai, d’après les consignes de Stripe. Compte Stripe. Rester en mode test ; le passage aux vrais paiements se fait à la main. Il ajoute ses propres hooks. → `/plugin install stripe@claude-plugins-official`
- **resend** (officiel, [resend/resend-skills](https://github.com/resend/resend-skills)) : Envoyer les mails d’une application : bienvenue, facture, mot de passe oublié. Compte Resend. → `/plugin install resend@claude-plugins-official`

## Interface et navigateur

- **playwright** (officiel, [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)) : Pilote un navigateur pour essayer une page comme le ferait quelqu’un. → `/plugin install playwright@claude-plugins-official`
- **chrome-devtools-mcp** (officiel, [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)) : Vitesse, réseau et erreurs d’une page, dans Chrome. Demande Chrome. Plus de trente outils ajoutés : l’activer seulement quand on s’en sert. → `/plugin install chrome-devtools-mcp@claude-plugins-official`
- **figma** (officiel, [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide)) : Passer d’une maquette Figma au code, et l’inverse. Compte Figma. Aucune licence indiquée dans son dépôt. → `/plugin install figma@claude-plugins-official`
- **impeccable** (repéré, [pbakaus/impeccable](https://github.com/pbakaus/impeccable)) : Vocabulaire et critiques pour pousser une interface plus loin que `dev-interface`. Long à charger. → dossier de skill
- **taste-skill** (repéré, [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)) : Direction artistique très poussée pour sites d’entreprise, avec contrôle dans le navigateur. Impose un style marqué : le réserver aux pages vitrines. → dossier de skill
- **shadcn** (repéré, [shadcn-ui/ui](https://github.com/shadcn-ui/ui)) : Composants accessibles à copier dans son projet React. → programme : `npx shadcn@latest init`

## Jeux et mobile

- **expo** (officiel, [expo/skills](https://github.com/expo/skills)) : Applications iPhone et Android avec React Native. Demande Node. → `/plugin install expo@claude-plugins-official`
- **unity** (officiel, [Unity-Technologies/unity-agent-plugin](https://github.com/Unity-Technologies/unity-agent-plugin)) : Créer des jeux avec Unity. Demande Unity. → `/plugin install unity@claude-plugins-official`
- **godot-mcp-runtime** (repéré, [Erodenn/godot-mcp-runtime](https://github.com/Erodenn/godot-mcp-runtime)) : Pilote l’éditeur Godot : scènes, partie lancée, captures. Demande Godot 4.5 ou plus. Beaucoup d’outils : le brancher par projet de jeu. → serveur MCP ; suivre le guide du skill `godot` du pack `dev-jeux`

## Autour de Claude

- **graphify** (repéré, [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify)) : Carte d’un gros projet, pour répondre sans tout relire. → programme ; le skill `cerveau` du studio l’installe et s’en sert
- **antigravity** (repéré, [yuting0624/antigravity-for-claude-code](https://github.com/yuting0624/antigravity-for-claude-code)) : Confie des tâches délimitées à Gemini, pour économiser les tokens de Claude. Compte Google. Demande Antigravity CLI. Le code envoyé part chez Google. → plugin `antigravity`, marketplace `yuting0624/antigravity-for-claude-code`
- **banana-claude** (repéré, [AgriciDaniel/banana-claude](https://github.com/AgriciDaniel/banana-claude)) : Créer des images avec Gemini. Demande Python 3.11 et une clé d’API Gemini. La clé est facturée à part d’un abonnement Google. → plugin, marketplace `AgriciDaniel/banana-claude`
- **agent-desktop** (repéré, [vercel-labs/agent-desktop](https://github.com/vercel-labs/agent-desktop)) : Fait cliquer et taper Claude dans les logiciels de l’ordinateur. Il agit pour de vrai dans tes logiciels : le surveiller. → programme et dossier de skill
- **rea** (repéré, [morluto/rea](https://github.com/morluto/rea)) : Étudie un programme sans son code source. Seulement sur un logiciel que tu as le droit d’étudier. → programme et dossier de skill
- **huggingface-skills** (officiel, [huggingface/skills](https://github.com/huggingface/skills)) : Trouver, essayer et adapter des modèles d’IA ouverts. Compte Hugging Face. → `/plugin install huggingface-skills@claude-plugins-official`
- **plugin-dev** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Fabriquer ses propres plugins pour Claude Code. → `/plugin install plugin-dev@claude-plugins-official`
- **mcp-server-dev** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Fabriquer un serveur MCP. → `/plugin install mcp-server-dev@claude-plugins-official`
- **superpowers** (repéré, [obra/superpowers](https://github.com/obra/superpowers)) : Méthode de travail complète pour agents de code, en anglais. Fait double emploi avec le studio : choisir l’un ou l’autre. → `/plugin install superpowers@claude-plugins-official`
- **ecc** (repéré, [affaan-m/ECC](https://github.com/affaan-m/ECC)) : Très grande collection de skills et d’agents, en anglais. Pèse lourd au démarrage et recoupe le studio : n’en prendre que des morceaux. → plugin `ecc`, marketplace `affaan-m/ECC`

## À ne pas proposer

- semgrep/mcp : archivé ; le plugin `semgrep` de l’annuaire officiel le remplace.
- PostHog/mcp : archivé ; prendre `posthog`.
- prisma/mcp : archivé ; prendre `prisma`.
- docker/mcp-gateway : archivé.
