# Étape 3 : plan de réalisation

**But :** un pack `dev-marche` qui aide quelqu’un qui ne connaît rien au marketing à trier ses idées, étudier un marché, fixer un prix et lancer.
**Conception :** [2026-12-30-studio-dev.md](2026-12-30-studio-dev.md), section 10.

## Contraintes
- Les règles du dépôt tiennent : description de 200 caractères au plus, `SKILL.md` de 150 lignes au plus.
- Au démarrage : 500 tokens au plus pour ce pack.
- Chaque chiffre a un lien et une date, ou s’écrit « non trouvé ». Une règle de droit vient d’un site officiel et porte sa date de relevé.
- Pas de question à la personne, sauf son budget et le temps qu’elle a, si rien ne les donne.

## Contenu
| Élément | Rôle |
|---|---|
| `idees` | noter, trier en une page, comparer, rendre un verdict |
| `etudier` | le dossier complet, et sa version imprimable |
| `chiffrer` | prix, coûts, point mort, repères de micro-entreprise |
| `convaincre` | positionnement, accroches, textes de vente |
| `lancer` | plan de lancement, 30 jours, premiers clients, indicateurs |
| agent `jury` | cinq voix qui n’ont pas vu l’enthousiasme de la conversation |

Deux scripts sans dépendance : `dossier.mjs` (page imprimable, et liste des chiffres sans source) et `point-mort.mjs`.

## Tâches
- [ ] 1. Règles relevées sur les sites officiels, avec leur date
- [ ] 2. Scripts et leurs essais
- [ ] 3. Skills, agent, manifestes, README
- [ ] 4. Dossier complet sur une idée fictive, fait par une séance neuve
- [ ] 5. Relecture des sources du dossier, corrections du pack
- [ ] 6. Contrôles, démarrage mesuré, bilan
