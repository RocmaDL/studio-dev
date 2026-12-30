// Voir si un changement rend les essais ou les contrôles plus faciles à passer.
import { enBarres, estEssai } from './fichiers.mjs'

const compte = (texte, motif) => (texte.match(motif) ?? []).length
const ESSAI = /\b(?:it|test)(?:\.\w+)*\s*\(|^\s*(?:async\s+)?def\s+test_\w+|^\s*func\s+(?:Test\w+|test_\w+)|#\[(?:tokio::)?test\]|@Test\b/gm
const IGNORE = /\b(?:it|test|describe)\.(?:skip|todo|fixme)\b|\bx(?:it|describe)\s*\(|@(?:pytest\.mark\.)?(?:skip|xfail)\b|\bt\.Skip\(|#\[ignore\]|@Disabled\b/g
const VERIFIE = /\bexpect(?:\.\w+)?\s*\(|\bassert\w*\b|\bt\.(?:Error|Fatal)f?\(/g
const VAGUE = /\.(?:toBeDefined|toBeTruthy|not\.toThrow|not\.toBeNull)\(\)|\bassert\s+True\b|\bexpect\(true\)\.toBe\(true\)|\bassert\(true\)/g

/** Raison pour laquelle un fichier d’essai est affaibli, ou rien. */
export function affaiblit(chemin, avant, apres) {
  if (!estEssai(chemin) || !avant) return undefined
  if (compte(apres, IGNORE) > compte(avant, IGNORE)) return 'un essai serait ignoré'
  if (compte(apres, ESSAI) < compte(avant, ESSAI)) return 'un essai disparaîtrait'
  if (compte(apres, VERIFIE) < compte(avant, VERIFIE)) return 'une vérification disparaîtrait d’un essai'
  if (compte(apres, VAGUE) > compte(avant, VAGUE) && compte(apres, VERIFIE) <= compte(avant, VERIFIE)) return 'une vérification deviendrait plus vague'
  return undefined
}

const CONTROLES = /(^|\/)(\.?eslint[\w.-]*|\.eslintrc[\w.]*|biome\.jsonc?|tsconfig[\w.-]*\.json|next\.config\.\w+|(vite|vitest|jest|playwright)\.config\.\w+|pyproject\.toml|ruff\.toml|mypy\.ini|package\.json|\.gitlab-ci\.yml|\.github\/workflows\/[^/]+|\.husky\/[^/]+)$/
const RELACHE = [
  [/["']?strict\w*["']?\s*[:=]\s*false/g, 'le contrôle strict des types serait coupé'],
  [/ignore(?:BuildErrors|DuringBuilds)\s*:\s*true/g, 'le build ignorerait des erreurs'],
  [/:\s*(?:\[\s*)?["']off["']/g, 'une règle de lint serait coupée'],
  [/continue-on-error:\s*true|\|\|\s*(?:true|exit 0)\b/g, 'un contrôle en échec serait ignoré'],
  [/passWithNoTests|--no-verify/g, 'les essais pourraient être sautés'],
]

/** Raison pour laquelle une configuration de contrôle est affaiblie, ou rien. */
export function configAffaiblie(chemin, avant, apres) {
  if (!CONTROLES.test(enBarres(chemin))) return undefined
  return RELACHE.find(([motif]) => compte(apres, motif) > compte(avant ?? '', motif))?.[1]
}
