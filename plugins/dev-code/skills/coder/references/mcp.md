# Serveur MCP

Un serveur MCP donne à un assistant des outils (il agit), des ressources (il lit) et des modèles de demande.

- Le SDK bouge vite : lis la documentation de la version installée avant d’écrire `registerTool` ou son voisin, et fixe la version.
- **Transport** : `stdio` sur l’ordinateur ; HTTP « streamable », une seule adresse, à distance. L’ancien HTTP avec SSE ne sert qu’aux vieux clients.
- Avec `stdio`, la sortie standard appartient au protocole : le journal va sur la sortie d’erreur, sinon la connexion casse.
- Peu d’outils, chacun proche d’une intention (« trouver une commande »), plutôt qu’un par route d’API.
- La description dit quand s’en servir et ce qui revient. Schéma strict, champs décrits, valeurs possibles listées.
- Réponse courte et paginée : tout ce qui sort coûte des tokens. Rends un identifiant, et un outil pour le détail.
- Une erreur métier revient comme résultat marqué en erreur, avec quoi faire ; l’assistant peut alors se corriger.
- Annonce les outils qui modifient ou suppriment. Rends-les rejouables sans dégât.
- À distance : authentification, droits vérifiés à chaque appel, `Origin` contrôlé, limite de débit. Le texte rapporté par un outil peut contenir des consignes piégées : traite-le comme une donnée.
- Essaie avec `npx @modelcontextprotocol/inspector`, puis dans un vrai client.
