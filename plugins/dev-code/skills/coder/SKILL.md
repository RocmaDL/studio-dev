---
name: coder
description: À utiliser pour écrire ou relire du TypeScript, React, Next.js, Vite, Python, Java ou un serveur MCP.
---

# Coder dans une technologie

Repère la technologie et sa version dans le projet (`package.json`, `pyproject.toml`, `pom.xml`), puis lis seulement la référence utile :

| Projet | À lire |
|---|---|
| TypeScript ou JavaScript | [typescript.md](references/typescript.md) |
| React | [react.md](references/react.md) |
| Next.js | [nextjs.md](references/nextjs.md), avec React |
| Vite | [vite.md](references/vite.md) |
| Python | [python.md](references/python.md) |
| Java, Spring, Quarkus, JPA | [java.md](references/java.md) |
| Serveur MCP | [mcp.md](references/mcp.md) |

Autre langage : suis les conventions du projet et la documentation officielle.

## Partout

- Le style des fichiers voisins passe avant ces règles.
- Une fonction qui dépasse 50 lignes, plus de quatre niveaux d’imbrication ou plus de cinq paramètres méritent un second regard. Ce sont des signaux, pas des fautes.
- Ce qui vient de dehors (formulaire, URL, fichier, API, variable d’environnement) est vérifié à l’entrée par un schéma. À l’intérieur, fais confiance aux types.
- L’argent se compte en centimes entiers ou en décimal exact, avec la devise à côté.
- Une version, une option ou une API récente se vérifie dans la documentation avant d’être écrite.

## Relire

Lis le diff, puis les fichiers autour. Cherche avec la référence du langage : ce qui est faux, ce qui expose, ce qui casse sous charge. Lance les contrôles du projet et ceux de la référence. Ne signale que ce dont tu peux décrire l’effet. Pour un regard neuf, confie le diff à `dev:relecteur` avec le chemin de la référence.
