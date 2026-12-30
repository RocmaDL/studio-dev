---
name: concevoir
description: À utiliser pour créer ou refondre une page, un site ou un écran, et décider de son allure avant de coder.
---

# Concevoir une interface

Un `DESIGN.md` dans le projet a le dernier mot. Sinon, décide, montre, avance.

## 1. Partir de la matière

Avant toute couleur, écris en trois lignes : à qui, pour faire quoi, dans quelle situation (pressé sur un téléphone, assis huit heures devant). Puis regarde ce que ce sujet a de concret : objets, outils, papiers, lieux, mots du métier. C’est de là que vient l’allure, pas d’une tendance.

Pour un client, prends ses vraies photos, son vrai texte, son vrai logo. Une information manque ? Laisse une place marquée « à fournir » ; n’invente ni avis, ni chiffre, ni logo, ni promesse. « Devis gratuit » ou « vous savez tout avant de commencer » engage la personne : elle doit l’avoir dit.

## 2. Une direction, en cinq lignes

- **Idée** : une phrase qui ne marcherait pour aucun autre projet.
- **Couleurs** : une dominante, des neutres teintés vers elle, un accent rare. Avec leurs valeurs.
- **Lettres** : une police de caractère pour les titres, une très lisible pour le texte. Vérifie la licence.
- **Structure** : ce qui est grand, ce qui est petit, ce qui casse la grille, une fois.
- **Geste signature** : un seul détail dont on se souvient.

## 3. Relire le plan avant de coder

Écris-le, puis compare-le à ce que tu produis par réflexe, quel que soit le sujet :

- fond crème, titre à empattements, accent terre cuite ou brun ; ou fond presque noir et accent vif ;
- un mot du titre en italique ou d’une autre couleur ;
- petite étiquette en capitales espacées au-dessus d’un titre, mentions reliées par des points médians ;
- sections empilées, une sur deux teintée, puis deux ou trois colonnes identiques ;
- filet, dégradé ou trait coloré qui décore sans rien dire ;
- Georgia ou la police du système faute d’en avoir choisi une.

Chaque ligne qui correspond à ton plan est un défaut, sauf si le brief la demande. « C’est du bois, donc du brun » est le premier réflexe de tout le monde : cherche le deuxième. Change la ligne, dis en une phrase ce que tu as changé, et garde l’audace pour un seul endroit.

**Charge la police choisie, sans demander.** Dans un projet : fichiers servis par le site, avec `@fontsource/…` ou `next/font`. Page en un seul fichier : lien Google Fonts avec un secours proche, et signale en une ligne que la version publique gagne à héberger la police elle-même (l’adresse des visiteurs ne part plus chez Google). Nommer une police sans la charger, ou se rabattre sur celle du système, c’est laisser l’appareil choisir l’allure.

Pour un choix d’allure important, montre deux pistes en image plutôt qu’en mots.

## 4. Site ou outil ?

| Page qui présente | Écran où l’on travaille |
|---|---|
| une idée par écran, du rythme, de grandes images | dense mais calme, repères fixes |
| la promesse et le geste principal visibles tout de suite | la tâche fréquente en un geste |
| mouvement à un ou deux moments | mouvement seulement pour expliquer un changement |
| voix de la marque | mots simples, toujours les mêmes |

Un écran de travail se dessine avec ses **états** : premier jour vide, chargement, erreur, une ligne, mille lignes, nom très long, droits insuffisants.

## 5. Construire

Contenu réel d’abord, puis structure, puis lettres, puis couleur, puis finitions (`dev-interface:finitions`). Jetons dans un seul fichier (`dev-interface:systeme-visuel`). Socle sans l’annoncer : contraste de 4,5:1 même pour le texte discret ou « fermé », focus visible, animation et défilement doux seulement sous `prefers-reduced-motion: no-preference`. Téléphone dès le début : à 375 px, rien ne déborde et le geste principal est à portée de pouce.

Refonte : garde ce qui marche et ce que les gens connaissent, les adresses des pages et le référencement. Dis ce que tu changes et pourquoi.

Un outil d’interface plus complet est installé, comme `impeccable` ou `design-taste-frontend` ? Sers-t’en pour une page qui compte, avec la direction ci-dessus.

## 6. Regarder

Ouvre la page à 375, 768 et 1 440 px. Fais des captures, regarde-les vraiment, corrige. Reprends la liste du point 3 devant l’image, et retire un ornement. Puis `dev-interface:critiquer`.

## Les mots

- Un bouton dit ce qui va se passer : « Réserver ma place », pas « En savoir plus ». Même mot du bouton jusqu’au message final.
- Une erreur dit quoi faire : « Cette carte a expiré. Essaie-en une autre. »
- Un écran vide invite au premier geste.
- Un titre dit ce que la personne obtient. Coupe la moitié du texte, puis relis.
