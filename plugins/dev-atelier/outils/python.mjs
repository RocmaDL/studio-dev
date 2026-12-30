#!/usr/bin/env node
// Lance un script Python dans un environnement à part, préparé au premier usage. Rien ne s’installe dans le Python du système.
//   node python.mjs <groupe> script.py [arguments…]
//   node python.mjs <groupe> --preparer        installe seulement
// STUDIO_PYTHON=<chemin de python> : se sert d’un environnement déjà prêt, sans rien installer.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

// Un environnement par groupe : les moteurs de voix exigent des versions qui se contredisent.
export const GROUPES = {
  son: { paquets: ['numpy', 'scipy', 'soundfile'], taille: '250 Mo' },
  colab: { paquets: ['websockets>=14'], taille: '20 Mo' },
  voix: { paquets: ['kokoro-onnx>=0.7', 'soundfile', 'faster-whisper'], taille: '450 Mo, puis 500 Mo de modèles' },
  chatterbox: { paquets: ['chatterbox-tts', 'soundfile', 'setuptools<81'], taille: '7 Go, puis 3 Go de modèle' },
  omnivoice: { paquets: ['omnivoice', 'soundfile'], taille: '7 Go, puis 3,3 Go de modèle' },
}
const WINDOWS = process.platform === 'win32'

export const dossierAtelier = () => path.join(process.env.STUDIO_DEV_DOSSIER || path.join(homedir(), '.studio-dev'), 'atelier')
export const pythonDe = racine => WINDOWS ? path.join(racine, 'Scripts', 'python.exe') : path.join(racine, 'bin', 'python')

export function trouverPython() {
  for (const [commande, ...debut] of WINDOWS ? [['py', '-3'], ['python']] : [['python3'], ['python']]) {
    const r = spawnSync(commande, [...debut, '-c', 'import sys; print("%d.%d" % sys.version_info[:2])'], { encoding: 'utf8' })
    const [majeur, mineur] = (r.stdout || '').trim().split('.').map(Number)
    if (r.status === 0 && majeur === 3 && mineur >= 10) return [commande, ...debut]
  }
  return null
}

function arreter(message) { console.error(message); process.exit(1) }

export function preparer(groupe) {
  if (process.env.STUDIO_PYTHON) return process.env.STUDIO_PYTHON
  const { paquets, taille } = GROUPES[groupe], racine = path.join(dossierAtelier(), 'python', groupe)
  const python = pythonDe(racine), temoin = path.join(racine, 'pret.json'), attendu = JSON.stringify(paquets)
  if (existsSync(python) && existsSync(temoin) && readFileSync(temoin, 'utf8') === attendu) return python
  const systeme = trouverPython()
  if (!systeme) arreter('Python 3.10 ou plus est introuvable. Mac : brew install python. Windows : winget install Python.Python.3.13. Linux : le paquet python3.')
  mkdirSync(path.dirname(racine), { recursive: true })
  console.error(`Premier usage : installation de ${paquets.join(', ')} (environ ${taille}) dans ${racine}`)
  const creer = spawnSync(systeme[0], [...systeme.slice(1), '-m', 'venv', racine], { stdio: ['ignore', 2, 2] })
  if (creer.status !== 0) arreter('Environnement Python impossible à créer. Sous Debian et Ubuntu, il manque souvent le paquet python3-venv.')
  const pip = spawnSync(python, ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', '--upgrade', ...paquets], { stdio: ['ignore', 2, 2] })
  if (pip.status !== 0) arreter(`Installation ratée pour « ${groupe} » : lire le message de pip ci-dessus. Relancer reprend où ça s’est arrêté.`)
  writeFileSync(temoin, attendu)
  return python
}

function principal([groupe, script, ...args]) {
  if (!GROUPES[groupe] || !script) arreter(`Usage : node python.mjs <${Object.keys(GROUPES).join('|')}> script.py [arguments…]`)
  const python = preparer(groupe)
  if (script === '--preparer') return console.log(python)
  // Sous Windows, Python écrit dans l’alphabet du système : les accents cassent sans ce réglage.
  const r = spawnSync(python, [script, ...args], { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' } })
  if (r.error) arreter(`Python ne démarre pas : ${r.error.message}`)
  process.exit(r.status ?? 1)
}

if (process.argv[1] && path.basename(process.argv[1]) === 'python.mjs') principal(process.argv.slice(2))
