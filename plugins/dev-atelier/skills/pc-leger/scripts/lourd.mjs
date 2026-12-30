#!/usr/bin/env node
// File d’attente des commandes lourdes (build, essais, navigateur, rendu) : une à la fois, deux si la mémoire le permet.
//   node lourd.mjs [--eveil] <commande> [arguments…]
// --eveil : empêche la veille pendant la commande (Linux et Mac).
// Code 75 : refusée (disque plein) ou attente trop longue. Sinon, le code de la commande.
import { spawn } from 'node:child_process'
import { closeSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync, writeSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { disqueLibre, echangeLibre, memoireLibre } from './machine.mjs'

const SEUILS = { disque: 3000, memoire: 1200, memoirePourDeux: 3500, echangePourDeux: 2500, attente: Number(process.env.LOURD_ATTENTE_S ?? 5400) }
const DOSSIER = process.env.LOURD_DOSSIER || path.join(os.tmpdir(), `pc-leger-${os.userInfo().username}`)
let args = process.argv.slice(2)
const eveil = args[0] === '--eveil'
if (eveil) args = args.slice(1)
if (!args.length) { console.error('Usage : node lourd.mjs [--eveil] <commande> [arguments…]'); process.exit(64) }
if (disqueLibre() < SEUILS.disque) { console.error('[lourd] moins de 3 Go de disque libre : commande refusée.'); process.exit(75) }

const vivant = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
mkdirSync(DOSSIER, { recursive: true })
const ticket = `${String(Date.now()).padStart(15, '0')}-${process.pid}.ticket`
const tenus = []
writeFileSync(path.join(DOSSIER, ticket), '')
const ranger = () => { for (const f of [ticket, ...tenus]) rmSync(path.join(DOSSIER, f), { force: true }) }
process.on('exit', ranger)

/** Premier arrivé, premier servi : seul le plus ancien ticket encore en vie tente sa chance. */
function premier() {
  for (const f of readdirSync(DOSSIER).filter(f => f.endsWith('.ticket')).sort()) {
    if (f === ticket) return true
    if (vivant(Number(f.split('-')[1].split('.')[0]))) return false
    rmSync(path.join(DOSSIER, f), { force: true })
  }
  return true
}

/** Une place est un fichier qui porte le numéro de son occupant. Il se libère si l’occupant est mort. */
function prendre(place) {
  const f = path.join(DOSSIER, place)
  for (const essai of [1, 2]) {
    try {
      const d = openSync(f, 'wx'); writeSync(d, String(process.pid)); closeSync(d); tenus.push(place)
      return true
    } catch (e) {
      if (!['EEXIST', 'EPERM', 'EBUSY'].includes(e.code)) throw e
      let occupant = NaN
      try { occupant = Number(readFileSync(f, 'utf8')) } catch { return false }
      // Vide : son occupant est en train de l’écrire.
      if (essai === 2 || !occupant || vivant(occupant)) return false
      rmSync(f, { force: true })
    }
  }
  return false
}

const libre = () => premier() && ((memoireLibre() >= SEUILS.memoire && prendre('place-1')) ||
  (memoireLibre() >= SEUILS.memoirePourDeux && echangeLibre() >= SEUILS.echangePourDeux && prendre('place-2')))

const debut = Date.now()
let annonce = false
while (!libre()) {
  if ((Date.now() - debut) / 1000 > SEUILS.attente) { console.error(`[lourd] ${Math.round(SEUILS.attente / 60)} minutes d’attente : abandon.`); process.exit(75) }
  if (!annonce) { console.error('[lourd] une autre commande lourde tourne, ou la mémoire manque : j’attends mon tour.'); annonce = true }
  await new Promise(ok => setTimeout(ok, 500 + Math.random() * 1500))
}
rmSync(path.join(DOSSIER, ticket), { force: true })

if (eveil) {
  if (process.platform === 'linux') args = ['systemd-inhibit', '--what=idle:sleep', '--why=calcul long', ...args]
  else if (process.platform === 'darwin') args = ['caffeinate', '-i', ...args]
  else console.error('[lourd] la veille n’est pas bloquée sous Windows : règle-la avant un calcul long.')
}
// Sous Windows, npm et ses voisins sont des fichiers .cmd : il faut passer par l’interpréteur.
const windows = process.platform === 'win32'
const enfant = windows
  ? spawn(args.map(a => /[\s"&|<>^]/.test(a) ? `"${a.replaceAll('"', '""')}"` : a).join(' '), { stdio: 'inherit', shell: true })
  : spawn(args[0], args.slice(1), { stdio: 'inherit' })
enfant.on('spawn', () => { try { os.setPriority(enfant.pid, 10) } catch { /* sans gravité */ } })
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => enfant.kill(s))
enfant.on('error', e => { console.error(`[lourd] ${args[0]} ne démarre pas : ${e.message}`); process.exit(127) })
enfant.on('exit', (code, signal) => process.exit(code ?? 128 + (os.constants.signals[signal] ?? 0)))
