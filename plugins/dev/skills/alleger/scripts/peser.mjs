// Estime ce que plugins, skills et consignes ajoutent à chaque séance. Lecture seule.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const texte = f => {
  try {
    return fs.readFileSync(f, 'utf8')
  } catch {
    return ''
  }
}
const json = f => {
  try {
    return JSON.parse(texte(f))
  } catch {
    return {}
  }
}
const noms = d => {
  try {
    return fs.readdirSync(d)
  } catch {
    return []
  }
}
const jetons = signes => Math.round(signes / 4)

/** Seuls le nom et la description d’un skill ou d’un agent sont chargés au départ. */
function annonce(fichier) {
  const tete = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texte(fichier))?.[1] ?? ''
  if (/^disable-model-invocation:\s*true/m.test(tete)) return 0
  const description = /^description:\s*([\s\S]*?)(?=\r?\n[\w-]+:|$(?![\s\S]))/m.exec(tete)?.[1] ?? ''
  return tete ? description.length + 30 : 0
}
function peser(racine) {
  const skills = noms(path.join(racine, 'skills')).map(n => annonce(path.join(racine, 'skills', n, 'SKILL.md'))).filter(Boolean)
  const autres = ['agents', 'commands'].flatMap(s => noms(path.join(racine, s)).filter(n => n.endsWith('.md')).map(n => annonce(path.join(racine, s, n)))).filter(Boolean)
  const mcp = json(path.join(racine, '.mcp.json'))
  return { signes: [...skills, ...autres].reduce((a, b) => a + b, 0), nombre: skills.length + autres.length, mcp: Object.keys(mcp.mcpServers ?? mcp) }
}

const actifs = json(path.join(claude, 'settings.json')).enabledPlugins ?? {}
const lignes = []
const serveurs = Object.keys(json(path.join(os.homedir(), '.claude.json')).mcpServers ?? {}).map(n => `${n} (personnel)`)
for (const [cle, installs] of Object.entries(json(path.join(claude, 'plugins', 'installed_plugins.json')).plugins ?? {})) {
  if (actifs[cle] === false) continue
  const p = peser(installs[0]?.installPath ?? '')
  lignes.push([cle, p])
  serveurs.push(...p.mcp.map(n => `${n} (${cle.split('@')[0]})`))
}
lignes.push(['skills et agents personnels', peser(claude)])
for (const [nom, f] of [['CLAUDE.md personnel', path.join(claude, 'CLAUDE.md')], ['CLAUDE.md du projet', path.join(process.cwd(), 'CLAUDE.md')]]) lignes.push([nom, { signes: texte(f).length, nombre: texte(f) ? 1 : 0 }])

const utiles = lignes.filter(([, p]) => p.signes > 0).sort((a, b) => b[1].signes - a[1].signes)
for (const [nom, p] of utiles) console.log(`${String(jetons(p.signes)).padStart(6)}  ${nom} (${p.nombre})`)
console.log(`${String(jetons(utiles.reduce((t, [, p]) => t + p.signes, 0))).padStart(6)}  total estimé, hors textes ajoutés par les hooks`)
console.log(`\nServeurs MCP, à mesurer avec /context : ${serveurs.join(', ') || 'aucun'}`)
