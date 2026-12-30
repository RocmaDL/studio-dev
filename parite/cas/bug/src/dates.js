/** Ajoute des mois à une date « 2026-01-31 ». */
export function ajouterMois(date, mois) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + mois)
  return d.toISOString().slice(0, 10)
}
