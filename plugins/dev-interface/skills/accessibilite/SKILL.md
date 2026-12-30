---
name: accessibilite
description: À utiliser pour le clavier, le lecteur d’écran, les contrastes, ou un audit WCAG.
---

# Accessible à tous

Vise WCAG 2.2 niveau AA. Le bon élément HTML règle la moitié du travail.

## Construire

- **Geste** : `<button type="button">` ; **déplacement** : `<a href>`. Une `div` cliquable ne reçoit ni focus ni touche Entrée.
- **Page** : `<html lang>`, un titre de page unique, `header`, `nav`, `main`, `footer`, titres sans saut de niveau, lien « Aller au contenu » en premier.
- **Image** : `alt` dit ce qu’elle apporte, sans « image de ». Décorative : `alt=""`. Icône seule dans un bouton : `aria-label` sur le bouton, `aria-hidden` sur l’icône.
- **Champ** : un `<label>` relié ; le texte gris du champ n’en est pas un. `autocomplete` juste. Erreur en mots, reliée par `aria-describedby`, avec `aria-invalid` ; à l’envoi, focus sur le premier champ faux.
- **Parcours en étapes** : ne redemande pas ce qui a déjà été donné, préremplis-le. **Son ou vidéo** : rien ne démarre seul avec du son.
- **Fenêtre** : `<dialog>` avec `showModal()`, ou un composant reconnu. Nom, focus à l’intérieur, Échap, retour du focus au bouton d’origine.
- **Message qui apparaît** : zone `role="status"` déjà présente dans la page ; `role="alert"` pour l’urgent.
- **Onglets, menu, liste à choix** : suis le modèle de l’ARIA Authoring Practices, flèches comprises, ou prends une bibliothèque qui le fait.

Un mauvais `aria` est pire que rien. `tabindex` vaut `0` ou `-1`, jamais plus. Pas d’`aria-hidden` sur un élément qui peut recevoir le focus.

## Voir et toucher

| Point | Minimum |
|---|---|
| texte | contraste 4,5:1 ; 3:1 à partir de 24 px, ou 18,7 px en gras |
| bord de champ, icône utile, focus | 3:1 |
| zone de touche | 24 × 24 px exigés (sauf exceptions) ; vise 44 |
| zoom | 200 % sans perte ; 400 % sans défilement de côté |
| focus | toujours visible, jamais caché par une barre fixe |

La couleur seule ne dit rien : ajoute un mot, une icône ou un trait. Ne bloque jamais le zoom. Un glisser-déposer a une autre façon de faire. Une connexion accepte le collage et le gestionnaire de mots de passe.

## Vérifier

1. Range la souris : Tab, Maj+Tab, Entrée, Espace, Échap, flèches. L’ordre suit la lecture, rien ne piège.
2. `axe` ou Lighthouse. Zéro alerte ne veut pas dire accessible : une bonne part des critères demande un humain.
3. Lecteur d’écran sur le parcours principal : NVDA (Windows), VoiceOver (Mac, iPhone), Orca (Linux).
4. Zoom à 200 et 400 %, texte agrandi, contraste forcé, mouvement réduit.

Dis ce que tu as essayé et ce que tu n’as pas pu. N’écris pas « conforme » sans audit complet. En France, des sites publics et des entreprises ont des obligations : vérifie le cas sur le site officiel de l’accessibilité numérique.

Application native : zones de 44 pt (iOS) ou 48 dp (Android), nom, rôle et état sur chaque élément, taille de texte du système respectée.
