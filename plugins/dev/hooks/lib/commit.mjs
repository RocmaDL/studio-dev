// Avant un commit : aucun secret dans ce qui part, et les contrôles du projet au vert.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { estEnvPrive } from './fichiers.mjs'
import { lireJson } from './etat.mjs'
import { secretsDans } from './secrets.mjs'

const git = (dossier, ...args) => spawnSync('git', ['-C', dossier, ...args], { encoding: 'utf8', maxBuffer: 50e6, windowsHide: true })
const liste = r => (r.status === 0 ? r.stdout.split('\0').filter(Boolean) : [])

/** Secrets qui partiraient dans le commit : [« clé Stripe dans src/a.ts »]. */
export function secretsDuCommit(dossier, ajouteAvant) {
  const racine = git(dossier, 'rev-parse', '--show-toplevel').stdout?.trim()
  if (!racine) return []
  const aUnHistorique = git(racine, 'rev-parse', '--verify', '-q', 'HEAD').status === 0
  const base = ajouteAvant && aUnHistorique ? ['HEAD'] : ['--cached']
  const suivis = liste(git(racine, 'diff', ...base, '--name-only', '--diff-filter=d', '-z'))
  const nouveaux = ajouteAvant ? liste(git(racine, 'ls-files', '--others', '--exclude-standard', '-z')) : []
  const trouves = []
  for (const f of [...suivis, ...nouveaux]) {
    if (estEnvPrive(f)) trouves.push(`le fichier ${f}, qui doit rester hors de Git`)
  }
  let fichier = ''
  for (const ligne of (git(racine, 'diff', ...base, '-U0', '--no-color', '--no-ext-diff').stdout ?? '').split('\n')) {
    if (ligne.startsWith('+++ ')) fichier = ligne.slice(4).replace(/^b\//, '')
    else if (ligne.startsWith('+') && !ligne.includes('secret-factice')) for (const s of secretsDans(ligne)) trouves.push(`${s.nature} dans ${fichier}`)
  }
  for (const f of nouveaux) {
    const complet = path.join(racine, f)
    try {
      if (fs.statSync(complet).size > 500_000) continue
      const texte = fs.readFileSync(complet, 'utf8').split('\n').filter(l => !l.includes('secret-factice')).join('\n')
      for (const s of secretsDans(texte)) trouves.push(`${s.nature} dans ${f}`)
    } catch {
      // Fichier disparu entre-temps.
    }
  }
  return [...new Set(trouves)]
}

/** Lance `lint` puis `build` s’ils existent. Rend la fin du journal en cas d’échec. */
export function controlesDuCommit(dossier) {
  const manifeste = lireJson(path.join(dossier, 'package.json'), undefined)
  // Un projet qui a son propre contrôle garde la main : sinon tout tournerait deux fois.
  if (!manifeste || ['.claude/hooks/pre-commit-check.sh', '.husky/pre-commit', 'lefthook.yml'].some(f => fs.existsSync(path.join(dossier, f)))) return undefined
  const outil = [['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lock', 'bun'], ['bun.lockb', 'bun']].find(([f]) => fs.existsSync(path.join(dossier, f)))?.[1] ?? 'npm'
  for (const nom of ['lint', 'build'].filter(n => manifeste.scripts?.[n])) {
    // Sous Windows, npm est un fichier .cmd : il lui faut une coquille. Tout est fixe ici, rien ne vient de l’extérieur.
    const r = spawnSync(`${outil} run ${nom}`, { cwd: dossier, shell: true, encoding: 'utf8', maxBuffer: 50e6, timeout: 270_000, windowsHide: true })
    if (r.status !== 0) return { nom: `${outil} run ${nom}`, journal: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().slice(-1500) || 'temps dépassé' }
  }
  return undefined
}
