#!/usr/bin/env node
// Surveille la mémoire et le disque ; écrit une ligne et s’arrête à la première alerte. À lancer en arrière-plan.
//   node garde.mjs [mémoire minimale en Mo] [disque minimal en Mo]     par défaut 1200 et 5000
//   node garde.mjs --maintenant                                       donne l’état et sort
import { disqueLibre, memoireLibre, plusGros } from './machine.mjs'

const args = process.argv.slice(2), maintenant = args.includes('--maintenant')
const [memoire = 1200, disque = 5000] = args.filter(a => !a.startsWith('--')).map(Number)
if (![memoire, disque].every(Number.isFinite)) { console.error('Usage : node garde.mjs [mémoire en Mo] [disque en Mo]'); process.exit(64) }

for (;;) {
  const m = memoireLibre(), d = disqueLibre()
  if (maintenant || m < memoire || d < disque) {
    console.log(`${m < memoire || d < disque ? 'ALERTE : ' : ''}mémoire libre ${m} Mo, disque libre ${d} Mo. Les plus gros :\n${plusGros().map(l => `  ${l}`).join('\n')}`)
    break
  }
  await new Promise(ok => setTimeout(ok, 15_000))
}
