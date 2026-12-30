// Dit ce qui est prêt sur cet ordinateur. Lecture seule, sans rien envoyer.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const OUTILS = [
  ['git', 'garder l’historique du code', true],
  ['node', 'lancer les sites, les outils et les garde-fous', true],
  ['npm', 'installer des bibliothèques JavaScript', true],
  ['gh', 'travailler avec GitHub sans quitter Claude', false],
  ['python3', 'scripts, données, IA', false],
  ['uv', 'installer des outils Python proprement', false],
  ['docker', 'lancer une base de données en local', false],
  ['graphify', 'carte des gros projets', false],
]
const version = nom => {
  // Sous Windows, npm et d’autres sont des fichiers .cmd : il faut une coquille. Le nom vient de la liste ci-dessus.
  const essayer = n => spawnSync(`${n} --version`, { shell: true, encoding: 'utf8', timeout: 8000, windowsHide: true })
  let r = essayer(nom)
  if (r.status !== 0 && nom === 'python3') r = essayer('python')
  return r.status === 0 ? ((r.stdout || r.stderr).match(/\d+(\.\d+)+/)?.[0] ?? 'présent') : undefined
}

console.log(`Système : ${{ linux: 'Linux', darwin: 'macOS', win32: 'Windows' }[os.platform()] ?? os.platform()} ${os.release()}, ${os.arch()}, ${Math.round(os.totalmem() / 2 ** 30)} Go de mémoire`)
for (const [nom, usage, estRequis] of OUTILS) {
  const v = version(nom)
  console.log(`${v ? 'prêt    ' : estRequis ? 'MANQUE  ' : 'absent  '} ${nom}${v ? ` ${v}` : ''} : ${usage}`)
}
if (Number(process.versions.node.split('.')[0]) < 20) console.log('Node est trop ancien : il faut la version 20 ou plus.')

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const studio = process.env.STUDIO_DEV_DOSSIER || path.join(os.homedir(), '.studio-dev')
const existe = f => (fs.existsSync(f) ? 'oui' : 'non')
let reglages = {}
try {
  reglages = JSON.parse(fs.readFileSync(path.join(claude, 'settings.json'), 'utf8'))
} catch {
  // Pas encore de réglages, ou un fichier abîmé : les lignes suivantes diront « non ».
}
console.log(`Profil du studio : ${existe(path.join(studio, 'profil.md'))}`)
console.log(`Consignes personnelles (CLAUDE.md) : ${existe(path.join(claude, 'CLAUDE.md'))}`)
console.log(`Barre d’état : ${reglages.statusLine ? 'oui' : 'non'} · Mode de permission : ${reglages.permissions?.defaultMode ?? 'par défaut'}`)
