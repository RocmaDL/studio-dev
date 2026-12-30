// Modifie les réglages de Claude Code sans rien perdre : copie datée, puis écriture.
//   node regler.mjs --maj     les mises à jour du studio arrivent seules
//   node regler.mjs --auto    le mode Auto devient le mode de départ (après l’accord de la personne)
//   node regler.mjs --barre   la barre d’état du terminal, s’il n’y en a pas déjà une
// Un fichier illisible n’est jamais touché.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DEPOT = { source: 'github', repo: 'RocmaDL/studio-dev' }
const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v)

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const studio = process.env.STUDIO_DEV_DOSSIER || path.join(os.homedir(), '.studio-dev')
const fichier = path.join(claude, 'settings.json')

const REGLAGES = {
  '--maj'(r) {
    if (!estObjet(r.extraKnownMarketplaces)) r.extraKnownMarketplaces = {}
    const lu = r.extraKnownMarketplaces['studio-dev']
    r.extraKnownMarketplaces['studio-dev'] = { ...(estObjet(lu) ? lu : { source: DEPOT }), autoUpdate: true }
    return 'Le studio se mettra à jour tout seul.'
  },
  '--auto'(r) {
    r.permissions = { ...(estObjet(r.permissions) ? r.permissions : {}), defaultMode: 'auto' }
    return 'Claude démarrera en mode Auto. Les garde-fous du studio restent actifs.'
  },
  '--barre'(r) {
    if (r.statusLine) return 'Une barre d’état existe déjà : elle est gardée.'
    const cible = path.join(studio, 'barre-etat.mjs')
    fs.mkdirSync(studio, { recursive: true })
    fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'barre-etat.mjs'), cible)
    r.statusLine = { type: 'command', command: `node "${cible.replaceAll('\\', '/')}"` }
    return 'La barre d’état s’affichera au prochain démarrage du terminal.'
  },
}

const demandes = process.argv.slice(2)
if (!demandes.length || demandes.some(d => !Object.hasOwn(REGLAGES, d))) {
  console.error('Usage : node regler.mjs [--maj] [--auto] [--barre]')
  process.exit(2)
}

let avant = ''
try {
  avant = fs.readFileSync(fichier, 'utf8')
} catch (e) {
  if (e.code !== 'ENOENT') {
    console.error(`Je n’arrive pas à ouvrir ${fichier} (${e.code}). Rien n’a changé.`)
    process.exit(1)
  }
}
let reglages
try {
  // Le Bloc-notes de Windows ajoute parfois une marque invisible au début.
  const texte = avant.replace(/^\uFEFF/, '').trim()
  reglages = texte ? JSON.parse(texte) : {}
  if (!estObjet(reglages)) throw new Error('forme inattendue')
} catch {
  console.error(`${fichier} est illisible : une virgule ou un guillemet est en trop. Rien n’a changé.`)
  process.exit(1)
}

const etat = JSON.stringify(reglages)
const messages = demandes.map(d => REGLAGES[d](reglages))
if (JSON.stringify(reglages) !== etat) {
  fs.mkdirSync(claude, { recursive: true })
  if (avant) {
    const copie = `${fichier}.avant-studio-dev-${new Date().toISOString().replace(/\D/g, '').slice(0, 17)}`
    fs.copyFileSync(fichier, copie)
    messages.push(`Copie des anciens réglages : ${copie}`)
  }
  fs.writeFileSync(fichier, `${JSON.stringify(reglages, null, 2)}\n`)
}
for (const m of messages) console.log(m)
