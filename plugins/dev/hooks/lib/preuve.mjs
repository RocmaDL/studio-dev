// Pas de « c’est fini » sans contrôle : on retient l’ordre des changements et des contrôles.
import { appels, ecrits } from './commandes.mjs'
import { estCode } from './fichiers.mjs'

export const RELANCES_MAX = 2
const LANCEURS = /^(vitest|jest|playwright|cypress|tsc|vue-tsc|eslint|biome|pytest|ruff|mypy|phpunit|rspec|godot4?|htmlhint)$/
const VERBES = /\b(tests?|lint|build|check|typecheck|type-check|validate|e2e|verify|verifier|vet|clippy|analyze)\b/

function estControle(outil, entree) {
  if (/^mcp__.*(browser|chrome|playwright|godot).*__(?!.*(close|list|tabs))/i.test(outil)) return true
  if (!/^(Bash|PowerShell)$/.test(outil)) return false
  return appels(entree.command ?? '', { estPowerShell: outil === 'PowerShell' }).some(({ nom, args }) => {
    if (LANCEURS.test(nom)) return true
    if (/^(npm|pnpm|yarn|bun|deno|cargo|go|dotnet|mvn|mvnw|gradle|gradlew|make|just|flutter|swift|composer|uv|poetry|claude)$/.test(nom)) return VERBES.test(args.join(' '))
    if (/^(node|python3?|py|php|ruby)$/.test(nom)) return args.some(a => /^(--test|-c|-e|-m|--check|-l)$/.test(a) || /\.\w+$/.test(a))
    return nom === 'curl' && /localhost|127\.0\.0\.1/.test(args.join(' '))
  })
}

/** Un manque déjà signalé ne revient pas à la demande suivante ; un manque jamais signalé, si. */
export const nouvelleDemande = etat => ({ ...etat, relances: 0, ...(etat.relances ? { change: 0, enEchec: false } : {}) })

export function noter(etat, outil, entree, aReussi) {
  const rang = (etat.rang ?? 0) + 1
  const change = chemins => ({ ...etat, rang, change: rang, fichiers: [...new Set([...(etat.fichiers ?? []), ...chemins])].slice(-30), depuisSuivi: (etat.depuisSuivi ?? 0) + 1 })
  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(outil)) {
    const chemin = entree.file_path ?? entree.notebook_path
    if (!aReussi || !estCode(chemin)) return etat
    return change([chemin])
  }
  if (estControle(outil, entree)) return { ...etat, rang, controle: rang, enEchec: !aReussi }
  if (!/^(Bash|PowerShell)$/.test(outil) || !aReussi) return etat
  const code = ecrits(entree.command ?? '', { estPowerShell: outil === 'PowerShell' }).filter(estCode)
  return code.length ? change(code) : etat
}

/** Ce qui manque pour conclure, ou rien. */
export function manque(etat) {
  if (!etat.change || (etat.relances ?? 0) >= RELANCES_MAX) return undefined
  if ((etat.controle ?? 0) < etat.change) return 'Du code a changé et aucun contrôle n’a tourné depuis'
  return etat.enEchec ? 'Le dernier contrôle est en échec' : undefined
}
