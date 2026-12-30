# Les parties du dossier

Les parties marquées d’une étoile forment l’essentiel. Garde ces noms de fichiers : ils donnent l’ordre.

Gabarit de chaque partie :

```markdown
# <Titre>

**En clair.** Deux phrases que comprend quelqu’un qui n’a jamais fait de marketing.

…

**Ce que ça change pour toi.** Une décision ou un geste.
```

## `00-synthese.md` *
S’écrit en dernier et tient sur une page (300 mots) : la décision, le verdict, trois constats avec leur preuve, le plus gros risque, le premier test, la date du dossier.

## `01-clients.md` *
Le problème, vu par ceux qui le vivent : quelques mots exacts trouvés en ligne, avec leur lien. Deux clients types au plus, chacun tiré de ces preuves : situation, ce qui l’agace, ce qu’il utilise, ce qui le ferait changer, ce qui le retiendrait, où on le trouve. Pas de prénom ni d’âge inventés pour faire vrai. Dis lequel servir d’abord.

## `02-taille.md`
Trois cercles : tous ceux qui pourraient acheter ; ceux que ce produit peut servir (langue, pays, métier) ; ceux qu’on peut atteindre la première année avec ses moyens. Pars du bas : nombre d’entreprises ou de joueurs × part concernée × prix. Une fourchette et ses hypothèses. Compare à ce qu’il lui faut pour en vivre : c’est la seule taille qui compte au départ.

## `03-contexte.md`
PESTEL (ce qui vient de l’extérieur et qu’on ne contrôle pas) : politique, économique, social, technique, écologique, légal. Une ligne par point utile, avec son effet : aide, freine, à surveiller.

## `04-rapport-de-force.md`
Porter (qui a le pouvoir sur le marché) : concurrents en place, nouveaux entrants, produits de remplacement, clients, fournisseurs. Pour un logiciel, les fournisseurs sont l’hébergeur, l’API d’IA, le magasin d’applications. Pour chacun : faible, moyen ou fort, la preuve, ce qu’on peut y faire.

## `05-concurrents.md` *
| Concurrent | Promesse | Prix (lien, date) | Fait bien | Reproche qui revient (lien) |
|---|---|---|---|---|

Trois directs, deux indirects, et « ne rien faire ». Puis le reproche commun à plusieurs : c’est la place à prendre.

Carte de positionnement, avec deux axes qui comptent **pour le client** et qui ne disent pas la même chose (prix et qualité vont ensemble : mauvais choix). Les notes vont de 0 à 10 et se justifient sous la carte :

````markdown
```carte
x: usage simple -> usage expert
y: travail seul -> travail en équipe
Concurrent A: 7, 8
Nous: 2, 3 *
```
````

La place vide l’est-elle parce que personne n’y a pensé, ou parce que personne n’en veut ?

## `06-swot.md`
SWOT : forces et faiblesses (chez nous), occasions et menaces (dehors). Trois points au plus par case, chacun vrai et vérifiable : « motivé » n’est pas une force. Puis l’utile : quelle force pour quelle occasion, quelle faiblesse à couvrir face à quelle menace.

## `07-difference.md`
Pourquoi nous et pas un autre, et combien de temps un concurrent mettrait à copier. Tiennent dans la durée : des données propres, un public déjà là, une spécialité étroite, un coût plus bas. « Plus simple » et « avec de l’IA » se copient en un mois.

Océan bleu : ce qu’on **supprime**, **réduit**, **renforce** et **crée** par rapport aux autres. Rien à supprimer veut dire qu’on fait la même chose en plus petit.

## `08-modele.md`
Qui paie, pour quoi, à quel rythme ; ce que coûte un client à trouver et à servir ; de quoi on dépend. Achat unique, abonnement, à l’usage, commission, licence : un seul au lancement, avec la raison.

## `09-prix.md` *
Sort de `dev-marche:chiffrer` : prix, coûts, point mort, plafonds.

## `10-risques.md` *
| Risque | Probable ? | Grave ? | Premier signe | Ce qu’on fait |
|---|---|---|---|---|

Cinq au plus, du pire au moindre. Toujours examiner : personne n’en veut, une plateforme change ses règles, une seule personne fait tout, une règle de droit, l’argent manque. Les objections du jury restées sans réponse vont ici.

## `11-lancement.md`
Sort de `dev-marche:lancer` et `dev-marche:convaincre` : canaux, accroches, 30 jours, indicateurs.
