import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PACKS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const LEGER = path.join(PACKS, 'dev-atelier', 'skills', 'pc-leger', 'scripts'), KIT = path.join(PACKS, 'dev-atelier', 'skills', 'video-presentation', 'kit')
const PYTHON = path.join(PACKS, 'dev-atelier', 'outils', 'python.mjs'), VERIFIER = path.join(PACKS, 'dev-jeux', 'skills', 'godot', 'scripts', 'verifier.mjs')
const importer = f => import(pathToFileURL(f).href)
const neuf = () => fs.mkdtempSync(path.join(os.tmpdir(), 'atelier-'))
const node = (args, env = {}) => spawnSync(process.execPath, args, { encoding: 'utf8', env: { ...process.env, ...env } })

test('machine : la mémoire et le disque libres sont des nombres plausibles', async () => {
  const { memoireLibre, disqueLibre } = await importer(path.join(LEGER, 'machine.mjs'))
  assert.ok(memoireLibre() > 50 && memoireLibre() <= os.totalmem() / 2 ** 20)
  assert.ok(disqueLibre() > 0)
  assert.match(node([path.join(LEGER, 'garde.mjs'), '--maintenant']).stdout, /mémoire libre \d+ Mo, disque libre \d+ Mo/)
})

test('lourd : rend le code de la commande et vide la file', () => {
  const LOURD_DOSSIER = neuf()
  const r = node([path.join(LEGER, 'lourd.mjs'), process.execPath, '-e', 'console.log("fait"); process.exit(3)'], { LOURD_DOSSIER })
  assert.equal(r.status, 3, r.stderr)
  assert.match(r.stdout, /fait/)
  assert.deepEqual(fs.readdirSync(LOURD_DOSSIER), [])
  assert.equal(node([path.join(LEGER, 'lourd.mjs')], { LOURD_DOSSIER }).status, 64)
})

test('lourd : quatre commandes ensemble, jamais plus de deux à la fois', async () => {
  const LOURD_DOSSIER = neuf(), trace = path.join(neuf(), 'trace')
  const code = `const fs=require('fs');fs.appendFileSync(${JSON.stringify(trace)},'+');setTimeout(()=>fs.appendFileSync(${JSON.stringify(trace)},'-'),400)`
  const codes = await Promise.all([1, 2, 3, 4].map(() => new Promise(ok => spawn(process.execPath, [path.join(LEGER, 'lourd.mjs'), process.execPath, '-e', code], { env: { ...process.env, LOURD_DOSSIER }, stdio: 'ignore' }).on('close', ok))))
  assert.deepEqual(codes, [0, 0, 0, 0])
  let n = 0, haut = 0
  for (const c of fs.readFileSync(trace, 'utf8')) { n += c === '+' ? 1 : -1; haut = Math.max(haut, n) }
  assert.ok(haut <= 2, `${haut} commandes en même temps`)
})

test('python : groupe inconnu refusé, environnement donné utilisé, accents gardés', async t => {
  assert.equal(node([PYTHON, 'zut', 'x.py']).status, 1)
  const { trouverPython } = await importer(PYTHON), python = trouverPython()
  if (!python) return t.skip('Python absent')
  const script = path.join(neuf(), 'essai.py')
  fs.writeFileSync(script, 'import sys\nprint("déjà prêt", sys.argv[1])\nsys.exit(4)\n')
  const executable = spawnSync(python[0], [...python.slice(1), '-c', 'import sys; print(sys.executable)'], { encoding: 'utf8' }).stdout.trim()
  const r = node([PYTHON, 'son', script, 'été'], { STUDIO_PYTHON: executable })
  assert.equal(r.status, 4, r.stderr)
  assert.match(r.stdout, /déjà prêt été/)
})

test('serveur du film : sert la page et le kit, rien au-dessus', async () => {
  const d = neuf()
  fs.writeFileSync(path.join(d, 'film.html'), '<p>film</p>')
  const { servir } = await importer(path.join(KIT, 'serveur.mjs')), s = await servir(d), url = `http://127.0.0.1:${s.port}`
  try {
    assert.match(await (await fetch(`${url}/film.html`)).text(), /film/)
    assert.equal((await fetch(`${url}/kit/moteur.js`)).status, 200)
    for (const f of ['/..%2f..%2fetc%2fpasswd', '/kit/..%2f..%2fSKILL.md']) assert.notEqual((await fetch(url + f)).status, 200, f)
  } finally { await s.fermer() }
})

test('kit : un paquet absent se dit avec la commande qui répare', () => {
  const r = spawnSync(process.execPath, [path.join(KIT, 'dessiner.mjs'), 'scene.mjs'], { encoding: 'utf8', cwd: neuf() })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /npm install sharp/)
})

test('godot : les vraies erreurs sortent une fois, le bruit de la machine se tait', async () => {
  const { erreurs, fichiers } = await importer(VERIFIER)
  const sortie = ['Godot Engine v4.8', 'ERROR: ALSA lib: no card', '\x1b[1mSCRIPT ERROR: Invalid access to property', '   at: _ready (res://jeu.gd:5)', 'SCRIPT ERROR: Invalid access to property', '   at: _ready (res://jeu.gd:5)', 'WARNING: rien'].join('\r\n')
  assert.deepEqual(erreurs(sortie), ['SCRIPT ERROR: Invalid access to property\n    at: _ready (res://jeu.gd:5)'])
  const d = neuf()
  for (const f of ['a.gd', 'addons/x/b.gd', '.godot/c.gd', 'monde/d.gd', 'brouillon/e.gd']) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), '') }
  fs.writeFileSync(path.join(d, 'brouillon', '.gdignore'), '')
  assert.deepEqual(fichiers(d, '.gd').sort(), ['res://a.gd', 'res://monde/d.gd'])
  assert.equal(node([VERIFIER, neuf()]).status, 2)
})

test('godot : une suite de touches se lit, une suite mal écrite est refusée', async () => {
  const { gestes } = await importer(VERIFIER)
  assert.deepEqual(gestes('Right+Up:1.5,:0.3'), [{ touches: ['Right', 'Up'], duree: 1.5 }, { touches: [], duree: 0.3 }])
  for (const faux of ['', 'Right', 'Right:0', 'Right:-1', 'Right:1,,Up:1']) assert.equal(gestes(faux), null, faux)
})

test('godot : contrôle réel, si Godot est là', t => {
  const d = neuf(), godot = ['godot', 'godot4', process.env.GODOT_PATH].filter(Boolean).some(g => /^4\./.test(spawnSync(g, ['--version'], { encoding: 'utf8' }).stdout ?? ''))
  if (!godot) return t.skip('Godot absent')
  fs.writeFileSync(path.join(d, 'project.godot'), 'config_version=5\n\n[application]\n\nrun/main_scene="res://jeu.tscn"\n')
  fs.writeFileSync(path.join(d, 'jeu.tscn'), '[gd_scene load_steps=2 format=3]\n\n[ext_resource type="Script" path="res://jeu.gd" id="1"]\n\n[node name="Jeu" type="Node2D"]\nscript = ExtResource("1")\n')
  fs.writeFileSync(path.join(d, 'jeu.gd'), 'extends Node2D\n\nvar pas: int = 0\n\nfunc _unhandled_key_input(e: InputEvent) -> void:\n\tif e.is_pressed() and (e as InputEventKey).keycode == KEY_RIGHT:\n\t\tpas += 1\n')
  const bon = node([VERIFIER, d, '--touches', 'Right:0.1,:0.1,Right:0.1', '--lire', 'pas'])
  assert.equal(bon.status, 0, bon.stdout + bon.stderr)
  assert.deepEqual([...bon.stdout.matchAll(/pas=(\d)/g)].map(m => m[1]), ['0', '1', '1', '2'])
  fs.writeFileSync(path.join(d, 'casse.gd'), 'extends Node\nyield(self, "x")\n')
  const casse = node([VERIFIER, d, '--sans-jouer'])
  assert.equal(casse.status, 1)
  assert.match(casse.stdout, /casse\.gd ne se charge pas/)
})
