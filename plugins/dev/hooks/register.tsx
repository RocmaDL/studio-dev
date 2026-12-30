// L’affichage du studio, et rien d’autre : les protections et la mémoire sont dans
// entree.mjs et marchent sans ce mod. Un évènement ne s’écoute qu’une fois par mod :
// ceux que plusieurs panneaux partagent sont donc réunis ici.
import type { Register } from 'claude-code'

import { carnet, demarrerCarnet } from './carnet'
import { demarrerEquipage, equipage, suivreTaches } from './equipage'
import { demarrerLigne, ligne, suivreLigne } from './ligne'
import { demarrerVisite, visiteGuidee } from './visite'

const CHANGE_DES_FICHIERS = /^(Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell)$/

export const register: Register = (on, options) => {
  const aLigne = options.ligne !== false

  on('session.start', async ($, e, next) => {
    const suite = await next(e)
    if (aLigne) await demarrerLigne($)
    await demarrerEquipage($, options.equipage !== false)
    await demarrerCarnet($)
    // En dernier : à la première séance, la visite passe devant l’équipage.
    await demarrerVisite($)
    return suite
  })

  on('tool.call', async ($, e, next) => {
    const fait = await next(e)
    await suivreTaches($, e, fait)
    if (aLigne && CHANGE_DES_FICHIERS.test(e.tool)) suivreLigne($)
    return fait
  })

  on('turn.complete', async ($, e, next) => {
    if (aLigne) suivreLigne($)
    return next(e)
  })

  if (aLigne) ligne(on, options)
  equipage(on, options)
  carnet(on, options)
  visiteGuidee(on, options)
}
