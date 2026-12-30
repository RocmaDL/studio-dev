# Boutique

Postgres 16. Les migrations sont des fichiers SQL numérotés dans `migrations/`, lancés par `psql -f`, un par un.
La table `clients` compte 4 millions de lignes. Le site tourne sur trois serveurs mis à jour l’un après l’autre, sans coupure. Son code lit et écrit `clients.tel`.
