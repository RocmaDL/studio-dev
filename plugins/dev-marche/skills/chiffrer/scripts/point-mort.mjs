#!/usr/bin/env node
// Point mort : combien de ventes par mois pour ne plus perdre d'argent, puis pour se payer.
// Les cotisations portent sur les ventes, comme en micro-entreprise.
const AIDE = 'Usage : point-mort.mjs --prix 19 --fixes 60 [--variable 0.8] [--frais 1.5] [--frais-fixe 0.25] [--cotisations 21.2] [--revenu 1500] [--perte 5]'
const CONNUS = ['prix', 'fixes', 'variable', 'frais', 'frais-fixe', 'cotisations', 'revenu', 'perte']

const v = {}
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i += 2) {
  const nom = args[i].replace(/^--/, '')
  const nombre = Number(String(args[i + 1] ?? '').replace(',', '.'))
  if (!CONNUS.includes(nom) || args[i + 1] === undefined || args[i + 1] === '' || !Number.isFinite(nombre) || nombre < 0) {
    console.error(`Valeur refusée : ${args[i]} ${args[i + 1] ?? ''}\n${AIDE}`)
    process.exit(1)
  }
  v[nom] = nombre
}
if (!v.prix || v.fixes === undefined) {
  console.error(AIDE)
  process.exit(1)
}

const euro = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 })
const lire = nom => v[nom] ?? 0
const absents = CONNUS.filter(n => v[n] === undefined && n !== 'revenu' && n !== 'perte')
// La marge vient d'une soustraction de décimaux : on évite qu'un 10,0000001 donne 11 clients.
const ventes = (somme, marge) => Math.ceil(Number((somme / marge).toFixed(6)))

console.log('Par mois, prix hors taxes\n')
console.log('| Prix (calcul) | Reste par client | Pour couvrir les coûts | Pour garder ' + euro(lire('revenu')) + ' | Ventes par an | À retrouver chaque mois |')
console.log('|---|---|---|---|---|---|')
let impossible = false
for (const [nom, facteur] of [['bas', 0.8], ['choisi', 1], ['haut', 1.2]]) {
  const prix = v.prix * facteur
  const marge = prix * (1 - (lire('cotisations') + lire('frais')) / 100) - lire('frais-fixe') - lire('variable')
  if (marge <= 0) {
    impossible = true
    console.log(`| ${euro(prix)} (${nom}) | ${euro(marge)} | jamais | jamais | – | – |`)
    continue
  }
  const vivre = ventes(v.fixes + lire('revenu'), marge)
  console.log(`| ${euro(prix)} (${nom}) | ${euro(marge)} | ${ventes(v.fixes, marge)} | ${vivre} | ${euro(vivre * prix * 12)} | ${v.perte === undefined ? '–' : Math.ceil(vivre * v.perte / 100)} |`)
}
console.log('\nVentes par an : à comparer aux seuils de TVA et de micro-entreprise. Impôt sur le revenu non compté.')
if (impossible) console.log('« Jamais » : chaque vente coûte plus qu’elle ne rapporte. Vendre plus aggrave la perte.')
if (absents.length) console.log(`Comptés à zéro faute de valeur : ${absents.join(', ')}.`)
