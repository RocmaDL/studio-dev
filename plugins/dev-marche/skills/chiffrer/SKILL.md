---
name: chiffrer
description: À utiliser pour fixer un prix, choisir abonnement ou achat unique, calculer coûts, marge et point mort, savoir combien de clients il faut, ou connaître les seuils de micro-entreprise.
---

# Chiffrer

La question derrière toutes les autres : combien de clients faut-il, et est-ce atteignable ?

## Le prix

1. **Ce que ça rapporte au client** : temps gagné, erreur évitée, vente en plus, plaisir. Montre le calcul.
2. **Ce qu’il paie déjà** pour s’en sortir : trois prix relevés aujourd’hui, avec leur lien.
3. **Ce que ça te coûte** : le plancher, jamais le prix.

Le premier est le plafond, le deuxième un repère. S’ils s’en sortent gratuitement (tableur, rien), appuie-toi sur le premier seul. Un débutant vend souvent trop bas : un client à 5 € demande autant d’aide qu’un client à 29 €. Baisser un prix est facile, le monter auprès de clients en place l’est moins.

- **SaaS** : une offre, deux au plus. L’annuel à prix réduit fait rentrer l’argent tôt. L’essai gratuit suffit souvent ; une formule gratuite à vie coûte de l’aide et des serveurs.
- **Site ou mission** : un prix pour un résultat décrit, avec ce qui n’est pas compris. Acompte au départ. Le prix de journée se calcule sur les jours vraiment vendus, pas sur ceux du calendrier.
- **Jeu** : regarde le prix et le nombre d’avis de dix jeux proches. La commission du magasin et les remises passent avant ton revenu.
- **Vendre hors de France** : la TVA suit souvent le pays du client. Un vendeur intermédiaire qui facture à sa place (magasin d’applications, Steam, service de type *merchant of record*) s’en charge contre une commission ; un simple service de paiement, non. Lis ses conditions, compare les deux coûts.
- **API d’IA ou coût à l’usage** : calcule le client le plus gourmand, pas le moyen, et pose une limite.

Propose **un** prix, sa raison, et ce qui le ferait changer.

## Le point mort

C’est le nombre de ventes à partir duquel on ne perd plus d’argent.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/point-mort.mjs" --prix 19 --fixes 60 --variable 0.8 --frais 1.5 --frais-fixe 0.25 --cotisations 21.2 --revenu 1500 --perte 5
```

`--prix` hors taxes, par client et par mois ; `--fixes` coûts du mois ; `--variable` coût d’un client ; `--frais` et `--frais-fixe` commission de paiement (% et €) ; `--cotisations` taux sur le chiffre d’affaires ; `--revenu` ce qu’elle veut garder ; `--perte` part des clients qui partent chaque mois. Ces valeurs sont un exemple : remplace chacune par une valeur relevée, ou marque-la « hypothèse ».

Le script rend trois scénarios de prix. Traduis en clair : « Il te faut 5 clients pour rembourser l’hébergement, 115 pour garder 1 500 €. À 5 % de départs par mois, tu dois en trouver 6 nouveaux chaque mois rien que pour ne pas reculer. »

Achat unique ou mission : retire `--perte`, le résultat devient un nombre de ventes par mois.

Le temps passé se compte à part, jamais dans `--fixes` : heures × ce qu’elle gagnerait en mission. Il sert à comparer ce projet à un autre.

## Micro-entreprise

[Repères datés](references/micro-entreprise.md) : plafonds, TVA, cotisations, Acre, factures. **Rouvre la page officielle avant de t’en servir** : ces montants changent, parfois au 1er janvier. Donne la date de la page.

En micro-entreprise, les cotisations se paient sur les ventes, pas sur le bénéfice : un produit à grosses dépenses (publicité, API, sous-traitance) peut perdre de l’argent tout en payant. Le script en tient compte ; dis-le quand c’est le cas.

Tu donnes des repères, pas un avis de comptable. Choix de statut, TVA à l’étranger, salarié qui crée à côté, dépassement de seuil : prépare la question exacte à poser à l’Urssaf, aux impôts ou à un comptable.
