// Lire une ligne de commande : ce qu’elle détruit, ce qu’elle enregistre, ce qu’elle installe.
// C’est un filet pour une étourderie, pas une barrière de sécurité : une commande
// écrite autrement peut passer au travers.
import path from 'node:path'
import { estEssai } from './fichiers.mjs'

const SEPARATEURS = new Set([';', '&', '|', '\n', '(', ')'])
const MOTS_DEVANT = new Set(['sudo', 'command', 'builtin', 'nohup', 'time', 'exec', 'env', 'then', 'do', 'else', 'if', 'while', '!', '{', 'npx', 'bunx', 'xargs', '&', '{}'])
const COQUILLES = /^(bash|sh|zsh|dash)$/

/** Retire le texte des heredocs, sauf quand une coquille l’exécute. */
function sansHeredoc(texte) {
  if (!texte.includes('<<')) return texte
  const lignes = texte.split('\n')
  const absents = new Set()
  const gardees = []
  for (let i = 0; i < lignes.length; i += 1) {
    gardees.push(lignes[i])
    const lu = /<<-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(lignes[i])
    if (!lu || absents.has(lu[2])) continue
    const fin = lignes.findIndex((l, j) => j > i && l.trim() === lu[2])
    if (fin === -1) absents.add(lu[2])
    else {
      const programme = lignes[i].slice(0, lu.index).split(/[;|&]/).pop()
      if (/^\s*(sudo\s+)?(\S*\/)?(ba|z|da)?sh\b/.test(programme)) gardees.push(...lignes.slice(i + 1, fin))
      i = fin
    }
  }
  return gardees.join('\n')
}

const LECTEUR_SQL = /^(psql|mysql|mariadb|sqlite3|sqlcmd|turso|duckdb)$/

function finDeParenthese(texte, debut) {
  let profondeur = 1
  for (let i = debut; i < texte.length; i += 1) {
    if (texte[i] === '(') profondeur += 1
    if (texte[i] === ')') profondeur -= 1
    if (profondeur === 0) return i
  }
  return texte.length
}

/** Découpe une commande en segments de mots, en respectant guillemets et sous-commandes. */
export function segments(commande, { estPowerShell = false } = {}) {
  const texte = sansHeredoc(commande)
  const tous = []
  let mots = []
  let mot = ''
  let aMot = false
  let estDouble = false
  const finMot = () => {
    if (aMot) mots.push(mot)
    mot = ''
    aMot = false
  }
  const finSegment = () => {
    finMot()
    if (mots.length > 0) tous.push(mots)
    mots = []
  }
  for (let i = 0; i < texte.length; i += 1) {
    const c = texte[i]
    if (c === '\\' && !estPowerShell) {
      const suivant = texte[(i += 1)]
      if (suivant === undefined || suivant === '\n') continue
      mot += suivant
      aMot = true
    } else if ((c === '$' && texte[i + 1] === '(' && texte[i + 2] !== '(') || (c === '`' && !estPowerShell)) {
      const debut = c === '`' ? i + 1 : i + 2
      const trouve = c === '`' ? texte.indexOf('`', debut) : finDeParenthese(texte, debut)
      const fin = trouve === -1 ? texte.length : trouve
      tous.push(...segments(texte.slice(debut, fin), { estPowerShell }))
      mot += '$()'
      aMot = true
      i = fin
    } else if (c === '"') {
      estDouble = !estDouble
      aMot = true
    } else if (estDouble) {
      mot += c
    } else if (c === "'") {
      const trouve = texte.indexOf("'", i + 1)
      const fin = trouve === -1 ? texte.length : trouve
      mot += texte.slice(i + 1, fin)
      aMot = true
      i = fin
    } else if (c === '#' && !aMot) {
      const fin = texte.indexOf('\n', i)
      i = fin === -1 ? texte.length : fin - 1
    } else if (c === '>' || c === '<') {
      if (/^\d+$/.test(mot)) {
        mot = ''
        aMot = false
      }
      finMot()
      while (/[<>&]/.test(texte[i + 1] ?? '')) i += 1
      mots.push(c)
    } else if (SEPARATEURS.has(c)) finSegment()
    else if (/\s/.test(c)) finMot()
    else {
      mot += c
      aMot = true
    }
  }
  finSegment()
  return tous
}

/** Les programmes lancés, sans `sudo`, `npx`, variables ni redirections. Entre dans `bash -c`. */
export function appels(commande, options = {}) {
  const tous = []
  for (const mots of segments(commande, options)) {
    const utiles = []
    for (let i = 0; i < mots.length; i += 1) {
      if (mots[i] === '>' || mots[i] === '<') i += 1
      else utiles.push(mots[i])
    }
    let estApresLanceur = false
    while (utiles.length > 0 && (MOTS_DEVANT.has(utiles[0]) || /^[A-Za-z_]\w*=/.test(utiles[0]) || (estApresLanceur && utiles[0].startsWith('-')))) {
      if (/^(npx|bunx|xargs|sudo|env)$/.test(utiles[0])) estApresLanceur = true
      if (estApresLanceur && /^-[ugI]$/.test(utiles[0])) utiles.shift()
      utiles.shift()
    }
    const premier = utiles.shift()
    if (premier === undefined) continue
    const nom = (premier.split(/[\\/]/).pop() || premier).replace(/\.(exe|cmd|bat|ps1)$/i, '')
    const interne = utiles.findIndex(a => /^-\w*c$/.test(a))
    const windows = /^(powershell|pwsh)$/i.test(nom) ? utiles.findIndex(a => /^-c(ommand)?$/i.test(a)) : /^cmd$/i.test(nom) ? utiles.findIndex(a => /^\/[ck]$/i.test(a)) : -1
    if (windows !== -1) tous.push(...appels(utiles.slice(windows + 1).join(' '), { estPowerShell: true }))
    else if (COQUILLES.test(nom) && interne !== -1) tous.push(...appels(utiles[interne + 1] ?? '', options))
    else tous.push({ nom, args: utiles })
  }
  return tous
}

/** Fichiers écrits par une redirection ou par `tee`. */
export function ecrits(commande, options = {}) {
  const parRedirection = segments(commande, options).flatMap(mots => mots.filter((_, i) => mots[i - 1] === '>'))
  const parTee = appels(commande, options).filter(a => /^(tee|set-content|add-content|out-file)$/i.test(a.nom)).flatMap(a => a.args.filter(x => !x.startsWith('-')))
  return [...parRedirection, ...parTee].filter(f => !/^(\d+|\$null|\/dev\/\w+)$/i.test(f))
}

const JETABLES = /^(node_modules|dist|build|out|\.next|\.nuxt|\.output|\.svelte-kit|\.turbo|\.cache|\.parcel-cache|\.vite|coverage|target|__pycache__|\.pytest_cache|\.venv|venv|playwright-report|test-results|graphify-out|\.godot)$/
const PRECIEUX = /(^|[\\/])\.env(\.\w+)?$|\.(sqlite3?|db|sql|dump)$/i

function estJetable(cible) {
  const morceaux = cible.split(/[\\/]/).filter(m => m !== '' && m !== '.')
  if (morceaux.length === 0 || morceaux.includes('..') || /[$~]/.test(cible)) return false
  return JETABLES.test(morceaux.at(-1)) || (morceaux.at(-1) === '*' && JETABLES.test(morceaux.at(-2) ?? '')) || /^\/tmp\/[^*/]+(\/|$)/.test(cible)
}

const court = (args, lettre, long) => args.some(a => a === long || (/^-[a-zA-Z]+$/.test(a) && a.includes(lettre)))

function sqlDestructeur(texte) {
  if (/\bdrop\s+(table|database|schema|view|column)\b/i.test(texte)) return 'supprime une partie de la base'
  if (/\btruncate\b/i.test(texte)) return 'vide une table'
  for (const ordre of texte.split(';')) {
    if (/\b(delete\s+from|update\s+\S+\s+set)\b/i.test(ordre) && !/\bwhere\b/i.test(ordre)) return 'touche toutes les lignes d’une table, sans WHERE'
  }
  return undefined
}

function git(args) {
  let reste = args
  while (reste[0] === '-C' || reste[0] === '-c') reste = reste.slice(2)
  const [verbe, ...suite] = reste
  if (verbe === 'push' && (court(suite, 'f', '--force') || suite.some(a => a.startsWith('+')))) return 'écrase l’historique en ligne'
  if (verbe === 'push' && suite.includes('--mirror')) return 'remplace tout le dépôt en ligne'
  if (verbe === 'push' && court(suite, 'd', '--delete')) return 'supprime une branche en ligne'
  if (verbe === 'reset' && suite.includes('--hard')) return 'efface les changements non enregistrés'
  if (verbe === 'clean' && court(suite, 'f', '--force')) return 'efface les fichiers que Git ne suit pas'
  if (verbe === 'branch' && (suite.includes('-D') || (court(suite, 'd', '--delete') && court(suite, 'f', '--force')))) return 'supprime une branche, même non fusionnée'
  if ((verbe === 'checkout' && (suite.includes('--') || suite.includes('.'))) || (verbe === 'restore' && !suite.includes('--staged'))) return 'annule des changements non enregistrés'
  if (verbe === 'stash' && /^(drop|clear)$/.test(suite[0] ?? '')) return 'efface des changements mis de côté'
  if (verbe === 'filter-branch' || verbe === 'filter-repo') return 'réécrit tout l’historique'
  if (verbe === 'rm' && suite.some(estEssai)) return 'supprime un fichier d’essai'
  return undefined
}

/** Motifs simples : le nom du programme, puis ce qui doit apparaître dans ses arguments. */
const AUTRES = [
  [/^prisma$/, /^migrate reset|--force-reset|--accept-data-loss/, 'efface les données de la base'],
  [/^supabase$/, /^db reset.*--(linked|db-url)|^projects delete|^branches delete/, 'efface des données en ligne'],
  [/^drizzle-kit$/, /^drop\b/, 'supprime une migration'],
  [/^(rails|rake)$/, /\bdb:(drop|reset|migrate:reset)\b/, 'efface la base'],
  [/^(python3?|manage\.py|php|artisan)$/, /\b(flush|migrate:(fresh|reset)|db:wipe)\b/, 'efface la base'],
  [/^redis-cli$/, /\bflush(all|db)\b/i, 'vide Redis'],
  [/^(mongosh?|mongo)$/, /dropDatabase|\.drop\(|deleteMany\(\s*\{\s*\}/, 'efface des données'],
  [/^dropdb$/, /./, 'supprime une base'],
  [/^(terraform|tofu|pulumi)$/, /^destroy\b/, 'détruit l’infrastructure'],
  [/^(kubectl|helm)$/, /^(delete|uninstall)\b/, 'supprime des services en ligne'],
  [/^docker(-compose)?$/, /^volume (rm|prune)|prune.*--volumes|\bdown\b.*(\s-v\b|--volumes)/, 'efface des volumes de données'],
  [/^gh$/, /^(repo|release) delete\b/, 'supprime sur GitHub'],
  [/^vercel$/, /^(rm|remove)\b|^project rm\b/, 'supprime un déploiement'],
  [/^(aws)$/, /^s3 (rb|rm .*--recursive)|\bdelete-/, 'supprime des données en ligne'],
  [/^(gcloud|firebase|fly|flyctl|heroku|netlify|wrangler)$/, /\b(delete|destroy|apps:destroy)\b/, 'supprime un service en ligne'],
  [/^find$/, /\s-delete\b|-exec rm\b/, 'supprime des fichiers en série'],
  [/^(npm|pnpm|yarn|bun)$/, /^(run )?[\w:-]*(db|database|prisma|supabase)[\w:-]*(reset|drop|wipe)/, 'semble effacer la base'],
  [/^(npm|pnpm|yarn|bun|cargo|poetry|uv)$/, /^publish\b(?!.*--dry-run)/, 'publie un paquet pour tout le monde'],
  [/^vercel$/, /--prod\b/, 'met le site en ligne'],
  [/^truncate$/, /./, 'vide un fichier'],
  [/^mkfs/, /./, 'formate un disque'],
  [/^dd$/, /\bof=\/dev\//, 'écrase un disque'],
]

/** Une écriture SQL qui vise une base ailleurs que sur cet ordinateur. */
function ecritAilleurs(tous, commande) {
  const estLoin = tous.some(({ nom, args }) => {
    if (!LECTEUR_SQL.test(nom)) return false
    const texte = args.join(' ')
    const hote = /\w+:\/\/(?:[^@\s]*@)?([^:/\s?]+)/.exec(texte)?.[1] ?? /(?:^|\s)(?:-h\s*|--host[= ])(\S+)/.exec(texte)?.[1]
    return hote !== undefined && !/^(localhost|127\.|0\.0\.0\.0|\[?::1|host\.docker\.internal|db$|postgres$|\/)/.test(hote)
  })
  return estLoin && (/\b(insert\s+into|update\s+\S+\s+set|delete\s+from|alter|drop|truncate|create|grant|revoke)\b/i.test(commande) || /(^|\s)(-f|--file)\b|<\s*\S+\.sql/.test(commande))
}

/** Dit ce que la commande détruirait, ou rien. */
export function destructrice(commande, options = {}) {
  const tous = appels(commande, options)
  if (tous.some(a => LECTEUR_SQL.test(a.nom))) {
    const sql = sqlDestructeur(commande)
    if (sql) return sql
    if (ecritAilleurs(tous, commande)) return 'écrit dans une base en ligne'
  }
  for (const { nom, args } of tous) {
    const cibles = args.filter(a => !a.startsWith('-'))
    if (/^(rm|rmdir|ri|rd|del|erase|remove-item|unlink|shred|rimraf)$/i.test(nom)) {
      const estRecursif = /^rimraf$/i.test(nom) || court(args, 'r', '--recursive') || court(args, 'R') || args.some(a => /^(-r(e(c(u(r(s(e)?)?)?)?)?)?|\/s)$/i.test(a))
      if (estRecursif && (cibles.length === 0 || cibles.some(c => !/^\/[sqf]$/i.test(c) && !estJetable(c)))) return `supprime un dossier entier (${cibles.join(', ').slice(0, 80) || 'liste reçue'})`
      if (cibles.some(estEssai)) return 'supprime un fichier d’essai'
      if (cibles.some(c => PRECIEUX.test(c))) return 'supprime une base ou un fichier de réglages'
    }
    if (nom === 'git') {
      const raison = git(args)
      if (raison) return raison
    }
    const ligne = args.join(' ')
    for (const [programme, motif, raison] of AUTRES) if (programme.test(nom) && motif.test(nom === 'find' ? ` ${ligne}` : ligne || ' ')) return raison
  }
  return undefined
}

/** Le `git commit` de la commande : son dossier, et si des fichiers sont ajoutés au passage. */
export function commitDans(commande, dossier, options = {}) {
  let ici = dossier
  let ajouteAvant = false
  for (const { nom, args } of appels(commande, options)) {
    if (/^(cd|pushd|set-location)$/i.test(nom) && args[0]) ici = path.resolve(ici, args[0])
    if (nom !== 'git') continue
    let la = ici
    let reste = args
    while (reste[0] === '-C' || reste[0] === '-c') {
      if (reste[0] === '-C') la = path.resolve(la, reste[1] ?? '.')
      reste = reste.slice(2)
    }
    if (reste[0] === 'add') ajouteAvant = true
    if (reste[0] === 'commit') return { dossier: la, ajouteAvant: ajouteAvant || court(reste.slice(1), 'a', '--all') }
  }
  return undefined
}

const AVEC_VALEUR = /^(--registry|--index-url|-i|--filter|-F|--prefix|-C|--dir|--cwd|--workspace|-w|-r|--requirement|-c|--constraint|-e|--editable|--target|-t|--python|-p|--group|--extra|--tag|--omit|--include)$/

/** Paquets cités par une commande d’installation, sans version. Rien pour un registre privé. */
export function installations(commande, options = {}) {
  const trouves = []
  for (const { nom, args } of appels(commande, options)) {
    let registre
    let reste = args
    if (/^(npm|pnpm|yarn|bun)$/.test(nom)) {
      const verbe = args.findIndex(a => /^(i|install|add)$/.test(a))
      if (verbe === -1) continue
      registre = 'npm'
      reste = args.slice(verbe + 1)
    } else if (/^(pip3?|uv|poetry|pipx|python3?|py)$/.test(nom)) {
      const verbe = args.findIndex(a => /^(install|add)$/.test(a))
      if (verbe === -1 || (/^(python3?|py)$/.test(nom) && !args.includes('pip'))) continue
      registre = 'pypi'
      reste = args.slice(verbe + 1)
    } else continue
    // Un registre privé a ses propres noms : on ne les cherche pas sur le registre public.
    const ailleurs = args.findIndex(a => (registre === 'npm' ? /^--registry(=|$)/ : /^(--index-url|-i|--extra-index-url|--index)(=|$)/).test(a))
    if (ailleurs !== -1 && !/registry\.npmjs\.org|\/\/pypi\.org/.test(`${args[ailleurs]} ${args[ailleurs + 1] ?? ''}`)) continue
    for (let i = 0; i < reste.length; i += 1) {
      const a = reste[i]
      if (a.startsWith('-')) {
        if (AVEC_VALEUR.test(a)) i += 1
        continue
      }
      if (/[:$]|^[./~]|\\|\.(whl|tgz|zip|tar\.gz)$/.test(a) || (registre === 'npm' && a.includes('/') && !a.startsWith('@'))) continue
      const propre = registre === 'npm' ? a.replace(/(?<=.)@.*$/, '') : a.replace(/[[<>=!~;@ ].*$/, '')
      if (propre) trouves.push({ registre, nom: propre })
    }
  }
  return trouves
}
