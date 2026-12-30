// Ce que les hooks retiennent : un petit fichier par séance, les réglages, et des
// écritures sûres quand deux séances travaillent en même temps.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const SEMAINE = 7 * 86_400_000

export const dossierPersonne = () => process.env.STUDIO_DEV_DOSSIER || path.join(os.homedir(), '.studio-dev')
const dossierSeances = () => path.join(process.env.CLAUDE_PLUGIN_DATA || path.join(os.tmpdir(), 'studio-dev'), 'seances')

/** Un réglage du plugin ; `defaut` quand la personne n’a rien choisi. */
export function reglage(nom, defaut) {
  const lu = process.env[`CLAUDE_PLUGIN_OPTION_${nom.toUpperCase()}`]
  if (lu === undefined || lu === '') return defaut
  return typeof defaut === 'boolean' ? lu !== 'false' && lu !== '0' : lu
}

export function lire(fichier) {
  try {
    return fs.readFileSync(fichier, 'utf8')
  } catch {
    return undefined
  }
}

export function lireJson(fichier, defaut) {
  try {
    const lu = JSON.parse(fs.readFileSync(fichier, 'utf8'))
    return lu && typeof lu === 'object' ? lu : defaut
  } catch {
    return defaut
  }
}

/** Écrit à côté puis renomme : un lecteur ne voit jamais un fichier à moitié écrit. */
export function ecrire(fichier, texte) {
  fs.mkdirSync(path.dirname(fichier), { recursive: true })
  const provisoire = `${fichier}.${process.pid}.tmp`
  fs.writeFileSync(provisoire, texte)
  fs.renameSync(provisoire, fichier)
}

/** Une seule écriture à la fois sur ce fichier. Un verrou de plus de 2 s vient d’une panne : on le retire. */
export function avecVerrou(fichier, faire) {
  const verrou = `${fichier}.verrou`
  fs.mkdirSync(path.dirname(fichier), { recursive: true })
  for (let essai = 0; essai < 300; essai += 1) {
    try {
      fs.mkdirSync(verrou)
      try {
        return faire()
      } finally {
        fs.rmdirSync(verrou)
      }
    } catch (e) {
      if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e
      try {
        if (Date.now() - fs.statSync(verrou).mtimeMs > 2000) fs.rmdirSync(verrou)
      } catch {
        // Le verrou vient d’être rendu : on réessaie.
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15)
    }
  }
  throw new Error(`verrou occupé : ${path.basename(fichier)}`)
}

const fichierDe = seance => path.join(dossierSeances(), `${String(seance || 'sans-nom').replace(/[^\w-]/g, '_')}.json`)
export const etatDe = seance => lireJson(fichierDe(seance), {})
export const changerEtat = (seance, changer) =>
  avecVerrou(fichierDe(seance), () => {
    const suivant = changer(etatDe(seance))
    ecrire(fichierDe(seance), JSON.stringify(suivant))
    return suivant
  })

/** Retire les états de séance de plus d’une semaine. */
export function menage() {
  let noms = []
  try {
    noms = fs.readdirSync(dossierSeances())
  } catch {
    return
  }
  for (const nom of noms.filter(n => n.endsWith('.json'))) {
    const f = path.join(dossierSeances(), nom)
    try {
      if (Date.now() - fs.statSync(f).mtimeMs > SEMAINE) fs.unlinkSync(f)
    } catch {
      // Une autre séance l’a déjà retiré.
    }
  }
}
