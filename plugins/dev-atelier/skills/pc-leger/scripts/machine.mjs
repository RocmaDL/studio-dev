// Mémoire et disque libres, en Mo, de la même façon sous Linux, Mac et Windows.
import { execFileSync } from 'node:child_process'
import { readFileSync, statfsSync } from 'node:fs'
import os from 'node:os'

const champ = (texte, nom) => Math.round(Number(texte.match(new RegExp(`^${nom}:\\s+(\\d+)`, 'm'))?.[1] ?? 0) / 1024)

export function memoireLibre() {
  if (process.platform === 'darwin') {
    // os.freemem() ignore sur Mac la mémoire que le système rendrait aussitôt : tout paraîtrait plein.
    try {
      const sortie = execFileSync('vm_stat', { encoding: 'utf8' }), page = Number(sortie.match(/page size of (\d+)/)[1])
      const pages = ['Pages free', 'Pages inactive', 'Pages speculative', 'Pages purgeable'].reduce((s, n) => s + Number(sortie.match(new RegExp(`${n}:\\s+(\\d+)`))?.[1] ?? 0), 0)
      return Math.round(pages * page / 2 ** 20)
    } catch { /* on se contente de la valeur de Node */ }
  }
  if (process.platform === 'linux') {
    try { return champ(readFileSync('/proc/meminfo', 'utf8'), 'MemAvailable') } catch { /* idem */ }
  }
  return Math.round(os.freemem() / 2 ** 20)
}

/** Espace d’échange libre ; Infinity hors Linux, où le système l’agrandit lui-même. */
export function echangeLibre() {
  if (process.platform !== 'linux') return Infinity
  try { return champ(readFileSync('/proc/meminfo', 'utf8'), 'SwapFree') } catch { return Infinity }
}

export function disqueLibre(dossier = process.cwd()) {
  const s = statfsSync(dossier)
  return Math.round(s.bavail * s.bsize / 2 ** 20)
}

/** Les programmes les plus gros, regroupés par nom. Vide si le système ne répond pas. */
export function plusGros(combien = 6) {
  const total = new Map(), ajouter = (nom, mo) => total.set(nom, (total.get(nom) ?? 0) + mo)
  try {
    if (process.platform === 'win32') {
      for (const l of execFileSync('tasklist', ['/fo', 'csv', '/nh'], { encoding: 'utf8' }).split('\n')) {
        const c = l.trim().slice(1, -1).split('","')
        if (c.length >= 5) ajouter(c[0], Number(c[4].replace(/\D/g, '')) / 1024)
      }
    } else {
      for (const l of execFileSync('ps', ['-axo', 'rss=,comm='], { encoding: 'utf8' }).split('\n')) {
        const lu = l.trim().match(/^(\d+)\s+(.+)$/)
        if (lu) ajouter(lu[2].split('/').at(-1), Number(lu[1]) / 1024)
      }
    }
  } catch { return [] }
  return [...total].sort((a, b) => b[1] - a[1]).slice(0, combien).map(([nom, mo]) => `${Math.round(mo)} Mo ${nom}`)
}
