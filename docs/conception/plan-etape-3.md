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
- [x] 1. Règles relevées sur les sites officiels, avec leur date
- [x] 2. Scripts et leurs essais
- [x] 3. Skills, agent, manifestes, README
- [x] 4. Dossier complet sur une idée fictive, fait par une séance neuve
- [x] 5. Relecture des sources du dossier, corrections du pack
- [x] 6. Contrôles, démarrage mesuré, bilan

## Bilan du 30/12/2026
- Cinq skills, un agent, deux scripts. 38 essais passent sous Linux.
- Démarrage : 500 tokens de plus (35 042 puis 35 542, une mesure chacun).
- **Épreuve : un outil de suivi de matériel pour clubs d’escalade, idée inventée, une phrase dictée, séance neuve, Sonnet.**
  - Premier essai raté : bonnes recherches, mais une page écrite à la main hors du projet, sans contrôle des sources ni jury. Le guide annonce maintenant les quatre livrables en tête et écarte la mise en ligne.
  - Second essai : douze parties, contrôle des sources passé, avis du jury repris, verdict « on teste d’abord ». Coût affiché : 4,35 $.
  - Relecture à la main : les 40 liens répondent, et les chiffres décisifs relus à leur page sont exacts. Une erreur : l’offre d’un concurrent faite pour les clubs (100 € par an) a été manquée, et le dossier citait ses offres pour indépendants. Le guide demande maintenant de lire en entier la page de tarifs des deux concurrents les plus proches.
- Le contrôle automatique vérifie qu’un chiffre **a** une source, pas que la source **dit** ce chiffre. Cette vérification reste à faire à la main.
- Pas encore vu : cette dernière consigne en séance, les skills `idees`, `convaincre` et `lancer` seuls, un jeu ou une mission à la place d’un SaaS.
- Règles de droit relevées sur les sites officiels ; restent marquées « à vérifier » : montants de 2027, mention de TVA de 2027, appels vers des professionnels.
