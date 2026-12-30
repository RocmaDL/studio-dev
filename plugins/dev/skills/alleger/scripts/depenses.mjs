// Tokens consommés par jour, modèle et projet, lus dans les journaux de Claude Code. Lecture seule.
//   node depenses.mjs [jours, 7 par défaut] [--csv]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const racine = path.join(claude, 'projects')
const jours = Math.max(1, Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7)
const csv = process.argv.includes('--csv')
const jourLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const debut = new Date()
debut.setHours(0, 0, 0, 0)
debut.setDate(debut.getDate() - jours + 1)

function* journaux(dossier) {
  let entrees = []
  try {
    entrees = fs.readdirSync(dossier, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entrees) {
    const chemin = path.join(dossier, e.name)
    if (e.isDirectory()) yield* journaux(chemin)
    else if (e.name.endsWith('.jsonl') && fs.statSync(chemin).mtime >= debut) yield chemin
  }
}

// Un même message est écrit une fois par morceau : on ne garde que son dernier état.
const messages = new Map()
for (const fichier of journaux(racine)) {
  const projet = path.relative(racine, fichier).split(path.sep)[0]
  for await (const ligne of readline.createInterface({ input: fs.createReadStream(fichier), crlfDelay: Infinity })) {
    if (!ligne.includes('"usage"') || !ligne.includes('"assistant"')) continue
    let d
    try {
      d = JSON.parse(ligne)
    } catch {
      continue
    }
    const u = d.message?.usage
    const quand = new Date(d.timestamp)
    if (d.type !== 'assistant' || !u || !d.message.id || d.message.model === '<synthetic>' || !(quand >= debut)) continue
    messages.set(d.message.id, {
      jour: jourLocal(quand), modele: d.message.model ?? 'inconnu', projet,
      neuf: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), relu: u.cache_read_input_tokens ?? 0, ecrit: u.output_tokens ?? 0,
    })
  }
}

function reunir(cle) {
  const total = new Map()
  for (const m of messages.values()) {
    const nom = cle(m)
    const t = total.get(nom) ?? { nom, messages: 0, neuf: 0, relu: 0, ecrit: 0 }
    t.messages++
    for (const k of ['neuf', 'relu', 'ecrit']) t[k] += m[k]
    total.set(nom, t)
  }
  return [...total.values()]
}
const nombre = n => n.toLocaleString('fr-FR')
if (!messages.size) console.log(`Aucun message sur ${jours} jours dans ${racine}.`)
else if (csv) {
  console.log('jour,modele,projet,messages,entree,relu_du_cache,sortie')
  for (const t of reunir(m => [m.jour, m.modele, m.projet].join(',')).sort((a, b) => a.nom.localeCompare(b.nom))) console.log([t.nom, t.messages, t.neuf, t.relu, t.ecrit].join(','))
} else {
  for (const [titre, cle, ordre] of [
    ['Par jour', m => m.jour, (a, b) => b.nom.localeCompare(a.nom)],
    ['Par modèle', m => m.modele, (a, b) => b.ecrit - a.ecrit],
    ['Par projet, les dix plus gros', m => m.projet, (a, b) => b.ecrit - a.ecrit],
  ]) {
    console.log(`\n${titre}`)
    for (const t of reunir(cle).sort(ordre).slice(0, titre.startsWith('Par projet') ? 10 : undefined))
      console.log(`  ${t.nom} : ${nombre(t.neuf)} lus, ${nombre(t.relu)} relus du cache, ${nombre(t.ecrit)} écrits (${nombre(t.messages)} messages)`)
  }
  console.log('\nEn tokens. Un token relu du cache coûte bien moins qu’un token neuf ; un token écrit coûte le plus. Le prix ou la part du forfait se lit dans /usage.')
}
