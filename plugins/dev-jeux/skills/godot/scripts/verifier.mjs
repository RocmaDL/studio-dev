#!/usr/bin/env node
// Contrôle un projet Godot 4 sans ouvrir l’éditeur : import, scripts, chaque scène chargée, puis quelques secondes de jeu.
//   node verifier.mjs [dossier du projet] [--sans-jouer] [--secondes 5] [--capture image.png] [--scene res://niveau.tscn]
//   node verifier.mjs . --touches "Right:1.5,Right+Up:0.5,:0.3,Space:0.1" --lire score,lives
// --touches joue une partie : touches tenues ensemble avec « + », durée en secondes, rien avant « : » pour attendre.
// --lire affiche ces variables de la scène avant et après chaque geste. Noms des touches : ceux de Godot (Left, Space, Enter, A…).
// GODOT_PATH=<chemin> impose l’exécutable. Code 0 : rien à signaler. 1 : erreurs trouvées. 2 : contrôle impossible.
// Le code du projet est exécuté : à réserver à un projet de confiance.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ERREUR = /^\s*(SCRIPT ERROR|ERROR|USER ERROR|USER SCRIPT ERROR|Parse Error|SHADER ERROR)\b/
// Bruit d’un Godot sans écran ou sans carte son : rien à voir avec le projet.
const BRUIT = /ALSA|PulseAudio|audio driver|AudioDriver|Vulkan|libdecor|V-Sync|dbus|XDG|ObjectDB instances leaked|resources still in use at exit/i

/** Relève les erreurs d’une sortie de Godot, sans doublon, avec la ligne « at: » qui dit où. */
export function erreurs(sortie) {
  const lignes = sortie.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/), vues = new Set()
  lignes.forEach((l, i) => {
    if (!ERREUR.test(l) || BRUIT.test(l)) return
    const ou = lignes.slice(i + 1, i + 3).find(x => /^\s*(at|GDScript::reload|in):?\s/.test(x))
    if (ou && BRUIT.test(ou)) return
    vues.add(l.trim() + (ou ? `\n    ${ou.trim()}` : ''))
  })
  return [...vues]
}

export function candidats(env = process.env, systeme = process.platform) {
  if (env.GODOT_PATH) return [env.GODOT_PATH]
  return ['godot', 'godot4', ...(systeme === 'darwin' ? ['/Applications/Godot.app/Contents/MacOS/Godot'] : [])]
}

/** Les fichiers du projet, sans le cache, les greffons ni les dossiers écartés par .gdignore. */
export function fichiers(racine, extension, dossier = racine) {
  if (existsSync(path.join(dossier, '.gdignore'))) return []
  return readdirSync(dossier, { withFileTypes: true }).flatMap(e => {
    const f = path.join(dossier, e.name)
    if (e.isDirectory()) return e.name.startsWith('.') || (dossier === racine && e.name === 'addons') ? [] : fichiers(racine, extension, f)
    return e.name.endsWith(extension) ? [`res://${path.relative(racine, f).split(path.sep).join('/')}`] : []
  })
}

const CONTROLE = `extends SceneTree

func _initialize() -> void:
	var liste: Array = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
	for chemin: String in liste:
		var ressource: Resource = ResourceLoader.load(chemin)
		var valable: bool = ressource != null
		if ressource is GDScript:
			valable = (ressource as GDScript).can_instantiate() or (ressource as GDScript).is_abstract()
		elif ressource is PackedScene:
			valable = (ressource as PackedScene).can_instantiate()
		if not valable:
			print("REFUS ", chemin)
	print("CONTROLE FINI ", liste.size())
	quit()
`

// Joue la scène en envoyant de vraies touches, par le même chemin que le clavier.
const JOUEUR = `extends SceneTree

var plan: Dictionary

func _initialize() -> void:
	plan = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
	change_scene_to_file(plan.scene)
	_jouer()

func _etat(quand: String) -> void:
	var valeurs: PackedStringArray = []
	for nom: String in plan.lire:
		var trouve: Array[Node] = [current_scene]
		trouve.append_array(current_scene.find_children("*", "", true, false))
		trouve.append_array(root.get_children())
		trouve = trouve.filter(func(n: Node) -> bool: return nom in n)
		valeurs.append("%s=%s" % [nom, str(trouve[0].get(nom)) if trouve else "introuvable"])
	print("ETAT ", quand, " : ", ", ".join(valeurs))

func _touche(nom: String, appuyee: bool) -> void:
	var e := InputEventKey.new()
	e.keycode = OS.find_keycode_from_string(nom)
	e.physical_keycode = e.keycode
	e.pressed = appuyee
	Input.parse_input_event(e)

func _jouer() -> void:
	for i in 3:
		await process_frame
	_etat("départ")
	for geste: Dictionary in plan.gestes:
		for nom: String in geste.touches:
			_touche(nom, true)
		await create_timer(geste.duree).timeout
		for nom: String in geste.touches:
			_touche(nom, false)
		await process_frame
		await process_frame
		_etat("+".join(geste.touches) if geste.touches else "attente")
	print("PARTIE FINIE")
	quit()
`

/** « Right+Up:1.5,:0.3 » → [{ touches: ['Right', 'Up'], duree: 1.5 }, { touches: [], duree: 0.3 }] ; null si c’est mal écrit. */
export function gestes(texte) {
  const liste = texte.split(',').map(g => { const [noms, duree] = g.split(':'); return { touches: noms.split('+').map(n => n.trim()).filter(Boolean), duree: Number(duree) } })
  return liste.every(g => g.duree > 0) ? liste : null
}

function principal(args) {
  const option = nom => { const i = args.indexOf(nom); return i < 0 ? null : args.splice(i, 2)[1] }
  const capture = option('--capture'), scene = option('--scene'), secondesVoulues = option('--secondes'), touches = option('--touches'), lire = option('--lire')
  const jouer = !args.includes('--sans-jouer'), racine = path.resolve(args.find(a => !a.startsWith('--')) ?? '.')
  const impossible = m => { console.error(m); process.exit(2) }
  const partie = touches === null ? null : gestes(touches)
  if (touches !== null && !partie) impossible('--touches attend par exemple « Right:1.5,:0.3,Space:0.1 ».')
  const secondes = partie ? partie.reduce((s, g) => s + g.duree, 0) + 1 : Number(secondesVoulues ?? 5)
  if (!(secondes > 0)) impossible('--secondes attend un nombre positif.')
  if (!existsSync(path.join(racine, 'project.godot'))) impossible(`Pas de project.godot dans ${racine}`)
  const godot = candidats().find(c => /^4\./.test((spawnSync(c, ['--version'], { encoding: 'utf8' }).stdout ?? '').trim()))
  if (!godot) impossible('Godot 4 est introuvable. L’installer depuis godotengine.org, ou donner son chemin dans GODOT_PATH.')

  const lancer = (a, delai = 300_000, avant = []) => {
    const [programme, ...debut] = [...avant, godot]
    const r = spawnSync(programme, [...debut, '--path', racine, ...a], { encoding: 'utf8', timeout: delai, maxBuffer: 2 ** 27 })
    return { sortie: `${r.stdout ?? ''}\n${r.stderr ?? ''}`, code: r.status, tropLong: r.error?.code === 'ETIMEDOUT', absent: r.error?.code === 'ENOENT' }
  }
  const trouvees = [], noter = (etape, liste) => { for (const e of liste) trouvees.push([etape, e]) }
  const temporaire = mkdtempSync(path.join(os.tmpdir(), 'godot-controle-'))
  try {
    const importe = lancer(['--headless', '--import'])
    if (importe.tropLong) noter('import', ['L’import dépasse cinq minutes'])
    noter('import', erreurs(importe.sortie))

    const liste = [...fichiers(racine, '.gd'), ...fichiers(racine, '.tscn')]
    const script = path.join(temporaire, 'controle.gd'), json = path.join(temporaire, 'liste.json')
    writeFileSync(script, CONTROLE); writeFileSync(json, JSON.stringify(liste))
    const charge = lancer(['--headless', '--script', script, '--', json])
    noter('chargement', erreurs(charge.sortie))
    noter('chargement', [...charge.sortie.matchAll(/^REFUS (.+)$/gm)].map(m => `${m[1]} ne se charge pas`))
    if (!charge.sortie.includes('CONTROLE FINI')) noter('chargement', ['Godot s’est arrêté avant la fin du contrôle'])

    const principale = scene ?? readFileSync(path.join(racine, 'project.godot'), 'utf8').match(/^run\/main_scene="(.+)"/m)?.[1]
    const joueur = path.join(temporaire, 'joueur.gd'), plan = path.join(temporaire, 'plan.json')
    writeFileSync(joueur, JOUEUR); writeFileSync(plan, JSON.stringify({ scene: principale, gestes: partie ?? [], lire: lire?.split(',') ?? [] }))
    // Les arguments de l’utilisateur viennent en dernier, après « -- ».
    const depart = partie ? ['--script', joueur, '--', plan] : [principale]
    if (jouer && !principale) noter('jeu', ['Aucune scène principale dans project.godot'])
    if (jouer && principale) {
      const joue = lancer(['--headless', '--fixed-fps', '60', '--quit-after', String(Math.round(secondes * 60) + 60), ...depart], (secondes + 60) * 1000)
      noter('jeu', joue.tropLong ? ['Le jeu ne rend pas la main : boucle sans fin ?'] : erreurs(joue.sortie))
      if (partie) {
        console.log([...joue.sortie.matchAll(/^ETAT .+$/gm)].map(m => m[0]).join('\n'))
        if (!joue.sortie.includes('PARTIE FINIE')) noter('jeu', ['La partie s’est arrêtée avant la fin des gestes'])
      }
      if (!joue.tropLong && joue.code !== 0) noter('jeu', [`Godot est sorti avec le code ${joue.code}`])
    }
    if (capture) {
      // --headless ne dessine rien : il faut un écran, vrai ou simulé.
      const ecran = process.platform !== 'linux' || process.env.DISPLAY || process.env.WAYLAND_DISPLAY
      const film = path.join(temporaire, 'image.png')
      const vue = lancer(['--write-movie', film, '--fixed-fps', '30', '--quit-after', String(Math.max(2, Math.round(secondes * 30))), ...(principale ? depart : [])], (secondes + 120) * 1000, ecran ? [] : ['xvfb-run', '-a'])
      const images = readdirSync(temporaire).filter(f => /^image\d+\.png$/.test(f)).sort()
      if (vue.absent) noter('capture', ['Pas d’écran : installer xvfb'])
      else if (!images.length) noter('capture', ['Aucune image produite', ...erreurs(vue.sortie)])
      else {
        const cible = path.resolve(capture)
        try { renameSync(path.join(temporaire, images.at(-1)), cible) } catch { writeFileSync(cible, readFileSync(path.join(temporaire, images.at(-1)))) }
        console.log(`Image à ${secondes} s : ${cible}`)
      }
    }
    if (trouvees.length) {
      console.log(`${trouvees.length} problème(s) :`)
      for (const [etape, e] of trouvees) console.log(`- [${etape}] ${e}`)
      process.exitCode = 1
    } else console.log(`Rien à signaler : ${liste.length} scripts et scènes chargés${jouer ? `, ${secondes} s de jeu` : ''}.`)
  } finally { rmSync(temporaire, { recursive: true, force: true }) }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'verifier.mjs') principal(process.argv.slice(2))
