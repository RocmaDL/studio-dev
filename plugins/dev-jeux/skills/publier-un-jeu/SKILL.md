---
name: publier-un-jeu
description: À utiliser pour mettre un jeu en ligne ou en vente, préparer sa page itch.io ou Steam, sa version d’essai, ses images de magasin, son prix ou sa date de sortie.
---

# Publier un jeu

La page de magasin travaille des mois avant la sortie. Ouvre-la dès que le jeu a une vraie image à montrer.

## Où ?

| Endroit | Pour | Ce que ça demande (relevé le 30/12/2026) |
|---|---|---|
| Un lien à soi | montrer, faire essayer | un hébergement statique : `dev-code:livrer` |
| itch.io | premiers joueurs, jeux courts, prix libre | gratuit ; ZIP avec `index.html` à la racine, 1 000 fichiers, 500 Mo extraits, 200 Mo par fichier au plus |
| Steam | vendre sur ordinateur | 100 $ par jeu, non remboursables, récupérés à partir de 1 000 $ de revenu brut ajusté |

Sources : [itch.io, jeux HTML5](https://itch.io/docs/creators/html5), [Steam, frais](https://partner.steamgames.com/doc/gettingstarted/appfee), [Steam, page à venir](https://partner.steamgames.com/doc/store/coming_soon). Relis-les avant d’annoncer un montant ou une date : ces règles changent.

## Le calendrier Steam

Pars de la date de sortie et remonte :

1. **Page « à venir »** en ligne au moins **deux semaines** avant, c’est la règle. Vise plusieurs mois : c’est là que s’accumulent les listes de souhaits.
2. **Demande d’examen de la page** au moins **sept jours ouvrés** avant de la vouloir en ligne. Le jeu lui-même est examiné aussi : garde de la marge.
3. **Next Fest**, le festival des versions d’essai, n’accepte que des jeux pas encore sortis. Vérifie les dates d’inscription.
4. **Contenu fait par IA** : le questionnaire demande de déclarer ce qui a été produit d’avance et ce qui est généré pendant le jeu. Réponds juste, et garde une liste depuis le début.

## La page

- **Première image et cinq premières secondes de vidéo : du jeu**, pas un logo. Film : `dev-atelier:video-presentation`, si ce pack est installé.
- **Phrase courte** : ce qu’on fait, et ce qui change des autres. Sans « épique », « unique » ni « immersif ».
- **Cinq captures** qui montrent cinq choses différentes, prises en jeu.
- **Petite vignette lisible** : le titre se lit encore à 120 pixels de large.
- **Étiquettes** choisies d’après trois jeux proches dont le public ressemble au tien.
- Rien que le jeu ne fasse déjà. Une fonction prévue s’écrit « prévue », sans date promise.

Prix et concurrents : `dev-marche:chiffrer` et `dev-marche:etudier`. Premiers joueurs : `dev-marche:lancer`.

## Avant d’appuyer

- [ ] La version exportée a été jouée du début à la fin, sur une autre machine que la sienne.
- [ ] Première partie sans explication orale ; quitter, reprendre et sauvegarder fonctionnent.
- [ ] Clavier AZERTY et QWERTY, manette si elle est annoncée, volume réglable, plein écran.
- [ ] Crédits et licences de chaque image, son, police et moteur, visibles dans le jeu.
- [ ] Nom cherché sur les magasins et dans les bases de marques. Ce n’est pas un avis juridique.
- [ ] Données de joueurs : aucune, ou dites clairement.
- [ ] Une version précédente gardée, pour revenir en arrière.

**C’est la personne qui ouvre le compte, signe, paie, répond aux questions fiscales et publie.** Toi, tu prépares les fichiers, les textes et l’ordre des gestes.

## Le premier mois

Réserve la première semaine aux corrections. Réponds aux avis avec calme et des faits. Regroupe les petits correctifs, annonce-les en une phrase, et note dans `docs/jeu.md` ce que les joueurs demandent vraiment.
