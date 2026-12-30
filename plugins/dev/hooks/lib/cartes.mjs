// Les petites cartes de culture : 💡 une notion, 🧭 un choix technique.
import path from 'node:path'
import { avecVerrou, dossierPersonne, ecrire, lire, lireJson } from './etat.mjs'

const CARTE = /^[ \t>*-]*(💡|🧭)\s*\*\*(.+?)\*\*\s*:?\s*(.*(?:\n[ \t]*>[ \t]*(?!💡|🧭)\S.*)*)/gmu
const RAPPEL = 40
const cle = nom => nom.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()
const fichierNotions = () => path.join(dossierPersonne(), 'notions.json')

export function cartesDans(message) {
  const sansCode = String(message ?? '').replace(/```[\s\S]*?```/g, '')
  return [...sansCode.matchAll(CARTE)]
    .map(m => ({ sorte: m[1] === '💡' ? 'notion' : 'choix', nom: m[2].replace(/\s*:\s*$/, '').trim(), texte: m[3].replace(/\n[ \t]*>[ \t]*/g, ' ').replace(/^:\s*/, '').trim() }))
    .filter(c => c.nom && c.texte && c.nom.length <= 120)
}

export function toutesLesNotions() {
  const lues = lireJson(fichierNotions(), { notions: [] })
  return Array.isArray(lues.notions) ? lues.notions.filter(n => typeof n?.nom === 'string') : []
}
export const dejaVues = () => toutesLesNotions().slice(-RAPPEL).map(n => n.nom)

/** Range les notions chez la personne et les choix dans les décisions du projet. */
export function ranger(cartes, projet) {
  const date = new Date().toLocaleDateString('fr-FR')
  const notions = cartes.filter(c => c.sorte === 'notion')
  if (notions.length) {
    avecVerrou(fichierNotions(), () => {
      const toutes = toutesLesNotions()
      for (const { nom, texte } of notions) {
        const place = toutes.findIndex(n => cle(n.nom) === cle(nom))
        const ancienne = place === -1 ? undefined : toutes.splice(place, 1)[0]
        toutes.push({ nom, texte, date, vues: ancienne?.texte === texte ? ancienne.vues : (ancienne?.vues ?? 0) + 1 })
      }
      ecrire(fichierNotions(), `${JSON.stringify({ notions: toutes }, null, 2)}\n`)
    })
  }
  const choix = cartes.filter(c => c.sorte === 'choix')
  if (choix.length && projet) {
    const fichier = path.join(projet, '.studio-dev', 'decisions.md')
    avecVerrou(fichier, () => {
      const avant = lire(fichier) ?? '# Décisions\n\nLes choix techniques faits par Claude, avec leur raison. Une décision structurante a son ADR dans `docs/adr/`.\n\n'
      const neufs = choix.filter(c => !avant.includes(`**${c.nom}**`))
      if (neufs.length) ecrire(fichier, `${avant.replace(/\n*$/, avant.trimEnd().split('\n').at(-1).startsWith('- ') ? '\n' : '\n\n')}${neufs.map(c => `- ${date} · **${c.nom}** : ${c.texte}\n`).join('')}`)
    })
  }
}
