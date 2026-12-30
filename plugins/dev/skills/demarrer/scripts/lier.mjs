// Rend les skills du studio visibles dans T3 Code et les autres agents qui lisent ~/.agents/skills.
//   node lier.mjs             relie les skills des packs installés
//   node lier.mjs --retirer   enlève les liens du studio
// Ce sont des liens vers la copie que Claude Code met à jour : rien à refaire ensuite,
// sauf quand un skill est ajouté. Un dossier qui porte déjà le même nom n’est jamais touché.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const cible = process.env.STUDIO_DEV_AGENTS || path.join(os.homedir(), '.agents', 'skills')
const lire = nom => {
  try {
    return JSON.parse(fs.readFileSync(path.join(claude, 'plugins', nom), 'utf8'))
  } catch {
    return undefined
  }
}

const depot = lire('known_marketplaces.json')?.['studio-dev']?.installLocation
if (!depot || !fs.existsSync(path.join(depot, 'plugins'))) {
  console.error('Le studio n’est pas installé dans Claude Code : il n’y a rien à relier.')
  process.exit(1)
}

/** Vrai si ce chemin est un lien que ce script a posé, même si le skill a disparu depuis. */
function estANous(chemin) {
  try {
    const vers = path.resolve(path.dirname(chemin), fs.readlinkSync(chemin))
    const relatif = path.relative(path.join(depot, 'plugins'), vers)
    return relatif !== '..' && !relatif.startsWith(`..${path.sep}`) && !path.isAbsolute(relatif)
  } catch {
    return false
  }
}
const present = chemin => fs.lstatSync(chemin, { throwIfNoEntry: false }) !== undefined

fs.mkdirSync(cible, { recursive: true })
let retires = 0
for (const nom of fs.readdirSync(cible)) {
  const chemin = path.join(cible, nom)
  if (!estANous(chemin)) continue
  // « unlink » n’enlève que le lien ; le dossier visé reste intact.
  fs.unlinkSync(chemin)
  retires++
}
if (process.argv.includes('--retirer')) {
  console.log(`${retires} lien(s) retiré(s).`)
  process.exit(0)
}

const packs = Object.keys(lire('installed_plugins.json')?.plugins ?? {}).filter(id => id.endsWith('@studio-dev')).map(id => id.split('@')[0])
const gardes = []
let relies = 0
for (const pack of packs) {
  const skills = path.join(depot, 'plugins', pack, 'skills')
  if (!fs.existsSync(skills)) continue
  for (const nom of fs.readdirSync(skills)) {
    if (!fs.existsSync(path.join(skills, nom, 'SKILL.md'))) continue
    const lien = path.join(cible, nom)
    if (present(lien)) {
      gardes.push(nom)
      continue
    }
    // « junction » évite de demander les droits d’administrateur sous Windows.
    fs.symlinkSync(path.join(skills, nom), lien, 'junction')
    relies++
  }
}
console.log(`${relies} skill(s) relié(s) dans ${cible}.`)
if (gardes.length) console.log(`Gardés tels quels, car ce nom existait déjà : ${gardes.join(', ')}.`)
console.log('Avec un autre agent que Claude, seuls les skills servent : ni garde-fous, ni mémoire automatique, ni panneaux.')
