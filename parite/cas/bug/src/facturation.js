import { echeances } from './abonnement.js'

/** Une facture par mois. */
export function factures(client) {
  return echeances(client.debut, 12).map(date => ({ client: client.nom, date, mois: date.slice(0, 7), montant: client.prix }))
}

export function facturesDuMois(clients, mois) {
  return clients.flatMap(factures).filter(f => f.mois === mois)
}
