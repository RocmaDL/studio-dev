// Seule porte d’entrée des hooks : lit l’évènement, appelle les modules, répond.
//
// En cas de panne, un garde-fou laisse passer et le dit. Deux exceptions, les secrets et
// les commandes destructrices : là, il demande l’accord de la personne.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cartesDans, ranger } from './lib/cartes.mjs'
import { contexte, ignorerDansGit, noterReprise, projetDe, rafraichirCarte } from './lib/cerveau.mjs'
import { commitDans, destructrice, ecrits, installations } from './lib/commandes.mjs'
import { controlesDuCommit, secretsDuCommit } from './lib/commit.mjs'
import { affaiblit, configAffaiblie } from './lib/essais.mjs'
import { changerEtat, etatDe, lire, menage, reglage } from './lib/etat.mjs'
import { enBarres, estEnvPrive } from './lib/fichiers.mjs'
import { remarques } from './lib/motifs.mjs'
import { notifier } from './lib/notifier.mjs'
import { verifier } from './lib/paquets.mjs'
import { manque, noter, nouvelleDemande } from './lib/preuve.mjs'
import { secretsDans } from './lib/secrets.mjs'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const SEUIL_NOTIFICATION = 20_000
const CHANGEMENTS_AVANT_SUIVI = 12

const repondre = sortie => fs.writeSync(1, JSON.stringify(sortie))
const ajouter = (evenement, texte) => texte && repondre({ hookSpecificOutput: { hookEventName: evenement, additionalContext: texte } })

/** Rend { decision, raison } pour la première protection qui s’oppose, et réunit les remarques. */
async function garder(e) {
  const entree = e.tool_input ?? {}
  const notes = []
  const essayer = async (nom, estCritique, faire) => {
    if (!reglage(nom, true)) return undefined
    try {
      return await faire()
    } catch (panne) {
      const dit = `Studio Dev : la protection « ${nom} » est en panne (${panne.message})`
      if (estCritique) return { decision: 'ask', raison: `${dit}. Vérifie toi-même avant d’accepter.` }
      notes.push(`${dit}. L’action continue sans elle.`)
      return undefined
    }
  }
  const demander = raison => raison && { decision: 'ask', raison: `Studio Dev : ${raison}. Tu confirmes ?` }
  const suite = []

  if (e.tool_name === 'Bash' || e.tool_name === 'PowerShell') {
    const commande = String(entree.command ?? '')
    const options = { estPowerShell: e.tool_name === 'PowerShell' }
    const commit = () => commitDans(commande, e.cwd, options)
    suite.push(
      ['destruction', true, () => demander(destructrice(commande, options) && `cette commande ${destructrice(commande, options)}`)],
      ['secrets', true, () => {
        const dansTexte = secretsDans(commande.split('\n').filter(l => !l.includes('secret-factice')).join('\n'))
        if (dansTexte.length && ecrits(commande, options).some(f => !estEnvPrive(f))) return { decision: 'deny', raison: `Écriture refusée : ${dansTexte[0].nature} en clair. Garde la valeur dans un fichier .env ignoré par Git et lis-la depuis une variable d’environnement.` }
        const c = commit()
        const trouves = c ? secretsDuCommit(c.dossier, c.ajouteAvant) : []
        return trouves.length ? { decision: 'deny', raison: `Commit refusé : ${trouves.slice(0, 5).join(' ; ')}. Mets la valeur dans un fichier .env ignoré par Git. Si elle a déjà été publiée, elle est à remplacer. Pour une fausse clé d’exemple, ajoute « secret-factice » sur la ligne.` } : undefined
      }],
      ['paquets', false, async () => {
        const avis = await Promise.all(installations(commande, options).slice(0, 12).map(p => verifier(p)))
        const refus = avis.filter(a => a.avis === 'refuse')
        if (refus.length) return { decision: 'deny', raison: `Installation refusée : ${refus.map(a => a.raison).join(' ; ')}.` }
        const doute = avis.find(a => a.avis === 'demande')
        if (doute) return demander(doute.raison)
        for (const a of avis) if (a.avis === 'signale') notes.push(`${a.raison} : vérifie son dépôt et son auteur avant de t’en servir.`)
        if (avis.some(a => a.avis === 'inconnu')) notes.push('Le registre de paquets n’a pas répondu : l’existence du paquet n’a pas été vérifiée.')
        return undefined
      }],
      ['commit', false, () => {
        const c = commit()
        const echec = c && controlesDuCommit(c.dossier)
        return echec ? { decision: 'deny', raison: `Commit refusé : « ${echec.nom} » échoue. Corrige la cause, puis recommence.\n${echec.journal}` } : undefined
      }],
    )
  } else {
    const chemin = path.resolve(e.cwd || '.', String(entree.file_path ?? entree.notebook_path ?? ''))
    const neuf = String(entree.content ?? entree.new_string ?? entree.new_source ?? (entree.edits ?? []).map(x => x.new_string).join('\n'))
    const avant = lire(chemin) ?? ''
    const changes = entree.edits ?? [entree]
    const apres = entree.content ?? changes.reduce((t, x) => (x.old_string ? (x.replace_all ? t.split(x.old_string).join(x.new_string) : t.replace(x.old_string, () => x.new_string)) : t), avant)
    suite.push(
      ['secrets', true, () => {
        const trouves = estEnvPrive(chemin) ? [] : secretsDans(neuf.split('\n').filter(l => !l.includes('secret-factice')).join('\n'))
        return trouves.length ? { decision: 'deny', raison: `Écriture refusée : ${trouves[0].nature} en clair. Lis-la depuis une variable d’environnement et garde la valeur dans un fichier .env ignoré par Git. Pour une fausse clé d’exemple, ajoute « secret-factice » sur la ligne.` } : undefined
      }],
      ['essais', false, () => demander(affaiblit(chemin, avant, apres))],
      ['reglages', false, () => demander(configAffaiblie(chemin, avant, apres))],
    )
    if (enBarres(chemin).includes('/.studio-dev/')) {
      const projet = projetDe(path.dirname(chemin))
      if (projet) ignorerDansGit(projet)
    }
  }
  for (const [nom, estCritique, faire] of suite) {
    const verdict = await essayer(nom, estCritique, faire)
    if (verdict) return { ...verdict, notes }
  }
  return { notes }
}

const ACTIONS = {
  methode() {
    menage()
    if (reglage('methode', true)) ajouter('SessionStart', lire(path.join(ICI, 'methode.md'))?.replace('{{cartes}}', lire(path.join(ICI, 'cartes', `${reglage('cartes', 'normal')}.md`))?.trim() ?? ''))
  },
  memoire(e) {
    const projet = projetDe(e.cwd)
    if (projet && fs.existsSync(path.join(projet, '.studio-dev'))) ignorerDansGit(projet)
    ajouter('SessionStart', contexte(e.cwd))
  },
  demande(e) {
    const texte = String(e.prompt ?? '')
    const etat = changerEtat(e.session_id, avant => ({ ...nouvelleDemande(avant), debut: Date.now(), demande: texte.replace(/\s+/g, ' ').slice(0, 200) }))
    if ((etat.depuisSuivi ?? 0) >= CHANGEMENTS_AVANT_SUIVI && projetDe(e.cwd)) {
      changerEtat(e.session_id, avant => ({ ...avant, depuisSuivi: 0 }))
      ajouter('UserPromptSubmit', 'Studio Dev : beaucoup de fichiers ont changé depuis la dernière note. À la fin de cette demande, mets à jour .studio-dev/suivi.md (fait, en attente, prochaine étape), en dix lignes au plus.')
    }
  },
  async avant(e) {
    const { decision, raison, notes } = await garder(e)
    if (decision) repondre({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: raison } })
    else ajouter('PreToolUse', notes.join('\n'))
  },
  apres(e, aReussi = true) {
    const entree = e.tool_input ?? {}
    const chemin = entree.file_path
    let notes = []
    if (aReussi && chemin && /^(Edit|Write|MultiEdit)$/.test(e.tool_name) && reglage('motifs', true)) {
      const complet = path.resolve(e.cwd || '.', chemin)
      const texte = /\.sql$/i.test(chemin) ? lire(complet) : (entree.content ?? entree.new_string ?? lire(complet))
      notes = remarques(chemin, texte ?? '').map(n => `${path.basename(enBarres(chemin))} : ${n}`)
    }
    if (aReussi && /^(Bash|PowerShell)$/.test(e.tool_name)) {
      const commit = commitDans(String(entree.command ?? ''), e.cwd, { estPowerShell: e.tool_name === 'PowerShell' })
      const projet = commit && projetDe(commit.dossier)
      if (projet) rafraichirCarte(projet)
    }
    let neuves = []
    changerEtat(e.session_id, avant => {
      const dites = avant.dites ?? []
      neuves = notes.filter(n => !dites.includes(n))
      const suivant = noter(avant, e.tool_name, entree, aReussi)
      return { ...suivant, dites: [...dites, ...neuves].slice(-60), ...(/\.studio-dev[\\/]suivi\.md$/.test(chemin ?? '') ? { depuisSuivi: 0 } : {}) }
    })
    if (neuves.length) ajouter('PostToolUse', `Studio Dev, à juger puis à corriger si c’est fondé :\n- ${neuves.join('\n- ')}`)
  },
  echec(e) {
    ACTIONS.apres(e, false)
  },
  fin(e) {
    const etat = etatDe(e.session_id)
    const projet = projetDe(e.cwd)
    try {
      ranger(cartesDans(e.last_assistant_message), projet)
      if (projet) {
        noterReprise(projet, etat)
        if (fs.existsSync(path.join(projet, '.studio-dev'))) ignorerDansGit(projet)
      }
    } catch (panne) {
      fs.writeSync(2, `Studio Dev : mémoire non enregistrée (${panne.message})\n`)
    }
    const trou = reglage('preuve', true) ? manque(etat) : undefined
    if (trou) {
      changerEtat(e.session_id, avant => ({ ...avant, relances: (avant.relances ?? 0) + 1 }))
      repondre({ decision: 'block', reason: `${trou}. Lance le contrôle le plus court qui montre que ça marche (essai ciblé, types, build, ou la page ouverte), corrige si besoin, puis conclus avec son résultat. Si aucun contrôle n’est possible ici, dis simplement à la personne ce qui n’a pas été vérifié et comment elle peut le voir.` })
      return
    }
    if (process.env.CLAUDE_CODE_ENTRYPOINT === 'cli' && reglage('notifications', true) && etat.debut && Date.now() - etat.debut > SEUIL_NOTIFICATION) notifier('Claude a fini', etat.demande ?? '')
  },
  compaction(e) {
    // Le résumé à venir peut perdre le fil : on garde la demande et les fichiers changés.
    const projet = projetDe(e.cwd)
    if (projet) noterReprise(projet, etatDe(e.session_id))
  },
  attente(e) {
    if (process.env.CLAUDE_CODE_ENTRYPOINT === 'cli' && reglage('notifications', true)) notifier('Claude t’attend', e.message ?? '')
  },
}

try {
  const action = process.argv[2]
  const evenement = JSON.parse(fs.readFileSync(0, 'utf8') || '{}')
  await ACTIONS[action](evenement)
} catch (panne) {
  // Le détail va au journal de Claude Code ; la séance, elle, continue.
  fs.writeSync(2, `Studio Dev, ${process.argv[2]} : ${panne.message}\n`)
  process.exitCode = 1
}
