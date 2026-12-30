// Barre d’état du terminal, sur deux lignes :
//   1. où l’on est  : modèle, dossier, branche et fichiers changés
//   2. ce qu’on use : contexte, coût, durée, lignes, limite de cinq heures
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const encre = n => texte => `\x1b[38;5;${n}m${texte}\x1b[0m`
const gras = texte => `\x1b[1m${texte}\x1b[22m`
const [orange, bleu, vert, jaune, rouge, gris, pale, sarcelle] = [209, 75, 114, 221, 203, 245, 238, 80].map(encre)
const niveau = p => (p < 50 ? vert : p < 80 ? jaune : rouge)
const joindre = morceaux => morceaux.filter(Boolean).join(` ${pale('│')} `)

let e = {}
try {
  e = JSON.parse(fs.readFileSync(0, 'utf8'))
} catch {
  // Rien de lisible reçu : la barre s’affiche avec des zéros.
}

function lieu() {
  const ici = e.workspace?.current_dir ?? e.cwd ?? process.cwd()
  const projet = e.workspace?.project_dir
  if (projet && ici !== projet && ici.startsWith(projet + path.sep)) return bleu(gras(path.basename(projet))) + gris(ici.slice(projet.length))
  const maison = os.homedir()
  const court = ici === maison ? '~' : ici.startsWith(maison + path.sep) ? `~${ici.slice(maison.length)}` : ici
  const parent = path.dirname(court)
  return (parent === '.' ? '' : gris(`${parent.length > 24 ? `…${path.sep}${path.basename(parent)}` : parent}${path.sep}`)) + bleu(gras(path.basename(court) || court))
}

function branche() {
  const r = spawnSync('git', ['-C', e.workspace?.current_dir ?? e.cwd ?? '.', '--no-optional-locks', 'status', '--porcelain=v2', '--branch'], { encoding: 'utf8', timeout: 1500, windowsHide: true })
  if (r.status !== 0) return ''
  const lignes = r.stdout.split('\n').filter(Boolean)
  const champ = nom => lignes.find(l => l.startsWith(`# branch.${nom} `))?.split(' ').slice(2).join(' ')
  const tete = champ('head')
  const nom = tete === '(detached)' ? champ('oid')?.slice(0, 7) : tete
  const fichiers = lignes.filter(l => !l.startsWith('#'))
  const [prets, changes, neufs] = [fichiers.filter(l => /^[12u] [^.]/.test(l)), fichiers.filter(l => /^[12u] .[^.]/.test(l)), fichiers.filter(l => l.startsWith('?'))].map(x => x.length)
  const [avance, retard] = (champ('ab') ?? '+0 -0').split(' ').map(n => Math.abs(Number(n)))
  return [
    fichiers.length ? jaune(`⎇ ${nom}`) : vert(`⎇ ${nom} ✓`),
    prets && vert(`●${prets}`), changes && jaune(`✎${changes}`), neufs && gris(`?${neufs}`), avance && sarcelle(`↑${avance}`), retard && sarcelle(`↓${retard}`),
  ].filter(Boolean).join(' ')
}

const pct = Math.floor(e.context_window?.used_percentage ?? 0)
const plein = Math.min(14, Math.floor((pct * 14) / 100))
const minutes = Math.floor((e.cost?.total_duration_ms ?? 0) / 60000)
const limite = e.rate_limits?.five_hour
const retour = limite?.resets_at ? new Date(typeof limite.resets_at === 'number' ? limite.resets_at * 1000 : limite.resets_at) : undefined
const heure = retour && !Number.isNaN(retour.getTime()) ? gris(` ↻ ${retour.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`) : ''

console.log(joindre([orange(gras(`◆ ${e.model?.display_name ?? '?'}`)) + (e.effort?.level ? ` ${gris(e.effort.level)}` : ''), lieu(), branche()]))
console.log(joindre([
  `${niveau(pct)('━'.repeat(plein))}${pale('━'.repeat(14 - plein))} ${niveau(pct)(gras(`${pct}%`))} ${gris(`${Math.floor((e.context_window?.total_input_tokens ?? 0) / 1000)}k/${Math.floor((e.context_window?.context_window_size ?? 200000) / 1000)}k`)}`,
  vert(`$${(e.cost?.total_cost_usd ?? 0).toFixed(2)}`),
  gris(`◷ ${minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`}`),
  `${vert(`+${e.cost?.total_lines_added ?? 0}`)} ${rouge(`−${e.cost?.total_lines_removed ?? 0}`)}`,
  limite?.used_percentage !== undefined && niveau(limite.used_percentage)(`5 h ${Math.floor(limite.used_percentage)}%`) + heure,
]))
