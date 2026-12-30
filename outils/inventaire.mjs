// Relève ce qu’apporte l’environnement Claude de cet ordinateur : noms, tailles et versions,
// jamais un contenu. Met à jour parite/parite.json sans toucher aux destinations déjà écrites.
//
//     node outils/inventaire.mjs --prive mot1,mot2    (ces noms restent hors du dépôt)
//     node outils/inventaire.mjs --montrer            (affiche sans écrire)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SORTIE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'parite', 'parite.json')
const CLAUDE = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const apres = nom => (process.argv.includes(nom) ? (process.argv[process.argv.indexOf(nom) + 1] ?? '') : '')
const prives = apres('--prive').split(',').filter(Boolean)
const json = (f, defaut) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'))
  } catch {
    return defaut
  }
}
const liste = d => {
  try {
    return fs.readdirSync(d, { withFileTypes: true })
  } catch {
    return []
  }
}
const poids = f => {
  const s = fs.statSync(f)
  return s.isDirectory() ? liste(f).reduce((t, e) => t + (e.isSymbolicLink() ? 0 : poids(path.join(f, e.name))), 0) : s.size
}
const ko = f => Math.max(1, Math.round(poids(f) / 1024))

function dossier(racine, nomDuPlugin) {
  const elements = []
  const ajouter = (type, nom, f) => elements.push({ type, nom, ...(f ? { ko: ko(f) } : {}) })
  for (const e of liste(path.join(racine, 'skills'))) if (fs.existsSync(path.join(racine, 'skills', e.name, 'SKILL.md'))) ajouter('skill', e.name, fs.realpathSync(path.join(racine, 'skills', e.name)))
  for (const [sous, type] of [['agents', 'agent'], ['commands', 'commande']]) {
    for (const e of liste(path.join(racine, sous))) if (e.name.endsWith('.md')) ajouter(type, e.name.slice(0, -3), path.join(racine, sous, e.name))
  }
  const accroches = json(path.join(racine, 'hooks', 'hooks.json'), {})
  for (const evenement of Object.keys(accroches.hooks ?? {})) ajouter('hook', evenement)
  if (accroches.modules) ajouter('mod', nomDuPlugin)
  const mcp = json(path.join(racine, '.mcp.json'), {})
  for (const nom of Object.keys(mcp.mcpServers ?? mcp)) ajouter('mcp', nom)
  // Un plugin sans rien de tout cela (un serveur de langage, par exemple) compte pour un élément.
  if (elements.length === 0 && nomDuPlugin) ajouter('plugin', nomDuPlugin)
  return elements
}

const sources = []
for (const [cle, installs] of Object.entries(json(path.join(CLAUDE, 'plugins', 'installed_plugins.json'), {}).plugins ?? {})) {
  const install = installs[0]
  if (install?.installPath && fs.existsSync(install.installPath)) sources.push({ nom: cle.split('@')[0], version: install.version ?? '', elements: dossier(install.installPath, cle.split('@')[0]) })
}
for (const e of liste(path.join(CLAUDE, 'mods'))) if (e.isDirectory()) sources.push({ nom: `mod ${e.name}`, version: '', elements: dossier(path.join(CLAUDE, 'mods', e.name), e.name) })
const reglages = json(path.join(CLAUDE, 'settings.json'), {})
const accroches = Object.entries(reglages.hooks ?? {}).flatMap(([evenement, groupes]) => groupes.flatMap(g => (g.hooks ?? []).map(h => `${evenement} : ${path.basename((h.command ?? h.type ?? '').split(/\s+/).find(m => /\.(sh|py|m?js)\b/.test(m)) ?? 'commande').replace(/["']/g, '')}`)))
sources.push({
  nom: 'personnel',
  version: '',
  elements: [
    ...dossier(CLAUDE),
    ...[...new Set(accroches)].map(nom => ({ type: 'hook', nom })),
    ...(reglages.statusLine ? [{ type: 'réglage', nom: 'barre d’état' }] : []),
    ...Object.keys(json(path.join(os.homedir(), '.claude.json'), {}).mcpServers ?? {}).map(nom => ({ type: 'mcp', nom })),
  ],
})

const ancien = json(SORTIE, { livrees: 0, sources: [] })
const connu = new Map(ancien.sources.flatMap(s => s.elements.map(e => [`${s.nom}/${e.type}/${e.nom}`, e])))
let ecartes = 0
let neufs = 0
for (const s of sources) {
  s.elements = s.elements.filter(e => {
    const estPrive = prives.some(p => e.nom.toLowerCase().includes(p.toLowerCase()))
    ecartes += estPrive ? 1 : 0
    return !estPrive
  })
  for (const e of s.elements) {
    const { vers, etape, preuve } = connu.get(`${s.nom}/${e.type}/${e.nom}`) ?? {}
    connu.delete(`${s.nom}/${e.type}/${e.nom}`)
    if (vers) Object.assign(e, { vers, etape, ...(preuve ? { preuve } : {}) })
    else neufs += 1
  }
}
// Un élément disparu de l’ordinateur reste dû : la référence ne rétrécit pas toute seule.
for (const [cle, e] of connu) {
  const s = sources.find(x => x.nom === cle.split('/')[0])
  if (s) s.elements.push(e)
  else sources.push({ nom: cle.split('/')[0], version: 'absent', elements: [e] })
}
const sortie = { releve: new Date().toISOString().slice(0, 10), livrees: ancien.livrees, prives: ecartes, sources: sources.filter(s => s.elements.length > 0).sort((a, b) => a.nom.localeCompare(b.nom)) }
if (process.argv.includes('--montrer')) for (const s of sortie.sources) console.log(`${s.nom} ${s.version}\n  ${s.elements.map(e => `${e.type}:${e.nom}`).join('  ')}`)
else {
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true })
  fs.writeFileSync(SORTIE, `${JSON.stringify(sortie, null, 1)}\n`)
}
console.log(`${sortie.sources.reduce((t, s) => t + s.elements.length, 0)} éléments, ${neufs} sans destination, ${ecartes} privés laissés de côté`)
