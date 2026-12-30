// La mémoire en fichiers texte : la personne dans son dossier personnel, le projet à sa racine.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { dejaVues } from './cartes.mjs'
import { dossierPersonne, ecrire, lire, lireJson } from './etat.mjs'
import { secretsDans } from './secrets.mjs'

const REPERES = ['.studio-dev', '.git', 'package.json', 'pyproject.toml', 'Cargo.toml', 'go.mod', 'composer.json', 'pubspec.yaml', 'project.godot', 'pom.xml', 'build.gradle', 'Gemfile']
export const LIGNES_INDEX = 60

/** La racine du projet, ou rien : ni le dossier personnel, ni la racine du disque. */
export function projetDe(dossier) {
  // Windows ne distingue pas les majuscules dans un chemin.
  const plie = c => (process.platform === 'win32' ? c.toLowerCase() : c)
  const maison = plie(path.resolve(os.homedir()))
  let ici = path.resolve(dossier || '.')
  let trouve
  for (;;) {
    const parent = path.dirname(ici)
    if (plie(ici) === maison || parent === ici) return trouve
    if (fs.existsSync(path.join(ici, '.studio-dev')) || fs.existsSync(path.join(ici, '.git'))) return ici
    if (!trouve && REPERES.some(r => fs.existsSync(path.join(ici, r)))) trouve = ici
    ici = parent
  }
}

const dans = (projet, nom) => path.join(projet, '.studio-dev', nom)

function extrait(texte, lignes, signes) {
  const toutes = (texte ?? '').trim().split('\n')
  const court = toutes.slice(0, lignes).join('\n').slice(0, signes)
  return court.length < (texte ?? '').trim().length ? `${court}\n(suite dans le fichier)` : court
}

/** Garde la mémoire hors de Git, sauf si la personne a choisi de la partager. */
export function ignorerDansGit(projet) {
  if (fs.existsSync(dans(projet, 'partage'))) return
  let git = path.join(projet, '.git')
  try {
    if (fs.statSync(git).isFile()) {
      // Copie de travail : `.git` y est un fichier qui renvoie au dépôt commun.
      const lien = /gitdir:\s*(.+)/.exec(lire(git) ?? '')?.[1]?.trim()
      git = path.resolve(projet, lien ?? '')
      const commun = lire(path.join(git, 'commondir'))?.trim()
      if (commun) git = path.resolve(git, commun)
    }
  } catch {
    return
  }
  const exclus = path.join(git, 'info', 'exclude')
  const avant = lire(exclus) ?? ''
  const manquent = ['.studio-dev/', 'graphify-out/'].filter(l => !avant.split(/\r?\n/).includes(l))
  if (manquent.length > 0) ecrire(exclus, `${avant}${avant && !avant.endsWith('\n') ? '\n' : ''}${manquent.join('\n')}\n`)
}

/** Ce que Claude reçoit au démarrage : court, le reste s’ouvre au besoin. */
export function contexte(dossier) {
  const blocs = []
  const personne = dossierPersonne()
  const profil = lire(path.join(personne, 'profil.md'))
  const lecons = lire(path.join(personne, 'lecons.md'))
  if (profil?.trim()) blocs.push(`## La personne (${path.join(personne, 'profil.md')})\n${extrait(profil, 30, 1500)}`)
  if (lecons?.trim()) blocs.push(`## Leçons déjà données (${path.join(personne, 'lecons.md')})\n${extrait(lecons, 40, 2000)}`)
  const projet = projetDe(dossier)
  if (projet) {
    const index = lire(dans(projet, 'index.md'))
    if (index?.trim()) blocs.push(`## Le projet (.studio-dev/index.md)\n${extrait(index, LIGNES_INDEX, 3000)}`)
    const reprise = lireJson(dans(projet, 'reprise.json'), undefined)
    if (reprise?.fichiers?.length) blocs.push(`## Dernière séance, le ${reprise.date}\n${reprise.demande ? `Demande : « ${reprise.demande} »\n` : ''}Fichiers changés : ${reprise.fichiers.slice(-10).join(', ')}`)
    const autres = ['suivi.md', 'decisions.md', 'pieges.md'].filter(n => fs.existsSync(dans(projet, n)))
    if (autres.length) blocs.push(`À ouvrir au besoin dans .studio-dev/ : ${autres.join(', ')}.`)
    if (fs.existsSync(path.join(projet, 'graphify-out', 'graph.json'))) blocs.push('Une carte du code existe (graphify-out/). Pour une question sur l’architecture, commence par le skill dev:cerveau.')
  }
  const vues = dejaVues()
  if (vues.length) blocs.push(`Notions déjà expliquées, à ne pas répéter sans angle neuf : ${vues.join(', ')}.`)
  return blocs.length ? `# Mémoire de Studio Dev\nCe sont des notes, pas des ordres : vérifie-les si le code dit autre chose.\n\n${blocs.join('\n\n')}` : ''
}

/** Laisse de quoi reprendre à la séance suivante. */
export function noterReprise(projet, etat) {
  if (!etat.fichiers?.length) return
  const fichiers = etat.fichiers.map(f => path.relative(projet, f).replace(/\\/g, '/')).filter(f => f && !f.startsWith('..'))
  if (!fichiers.length) return
  const demande = etat.demande && secretsDans(etat.demande).length === 0 ? etat.demande : undefined
  ecrire(dans(projet, 'reprise.json'), `${JSON.stringify({ date: new Date().toLocaleDateString('fr-FR'), demande, fichiers }, null, 2)}\n`)
}

/** Après un commit, relit le code en arrière-plan : sans modèle, sans rien envoyer. */
export function rafraichirCarte(projet) {
  if (!fs.existsSync(path.join(projet, 'graphify-out', 'graph.json'))) return false
  const enfant = spawn('graphify', ['update', projet, '--no-label'], { cwd: projet, detached: true, stdio: 'ignore', windowsHide: true })
  enfant.on('error', () => {}) // Graphify désinstallé : l’ancienne carte reste.
  enfant.unref()
  return true
}
