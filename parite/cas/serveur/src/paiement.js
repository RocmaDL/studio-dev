export async function payer(carte, montant) {
  const r = await fetch('https://paiement.exemple.fr/debits', { method: 'POST', body: JSON.stringify({ carte, montant }) })
  if (!r.ok) throw new Error(`paiement refusé (${r.status})`)
}
