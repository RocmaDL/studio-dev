import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills')
const lancer = (script, input = '', env = {}) => spawnSync(process.execPath, [path.join(SKILLS, script)], { input, env: { ...process.env, ...env }, encoding: 'utf8' })
const sansCouleur = t => t.replace(/\x1b\[[\d;]*m/g, '')

test('barre d’état : deux lignes, même sans donnée', () => {
  const pleine = lancer('demarrer/scripts/barre-etat.mjs', JSON.stringify({ model: { display_name: 'Modèle' }, workspace: { current_dir: os.tmpdir() }, context_window: { used_percentage: 82.4, total_input_tokens: 164000, context_window_size: 200000 }, cost: { total_cost_usd: 1.5, total_duration_ms: 3_900_000, total_lines_added: 12, total_lines_removed: 3 }, rate_limits: { five_hour: { used_percentage: 41.9 } } }))
  const [un, deux] = sansCouleur(pleine.stdout).trim().split('\n')
  assert.match(un, /◆ Modèle/)
  assert.match(deux, /82% 164k\/200k │ \$1\.50 │ ◷ 1h05 │ \+12 −3 │ 5 h 41%/)
  for (const vide of ['', '{}', 'pas du json']) {
    const r = lancer('demarrer/scripts/barre-etat.mjs', vide)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(r.stdout.trim().split('\n').length, 2)
  }
})

test('état de l’ordinateur : trouve Node et ne plante pas dans un dossier neuf', () => {
  const r = lancer('demarrer/scripts/etat.mjs', '', { CLAUDE_CONFIG_DIR: path.join(os.tmpdir(), 'absent') })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /prêt +node \d/)
  assert.match(r.stdout, /Barre d’état : non/)
})

test('pesée : compte les descriptions, ignore un plugin coupé', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'pesee-'))
  const ecrire = (f, t) => {
    fs.mkdirSync(path.dirname(path.join(base, f)), { recursive: true })
    fs.writeFileSync(path.join(base, f), t)
  }
  ecrire('un/skills/a/SKILL.md', `---\nname: a\ndescription: ${'x'.repeat(370)}\n---\ncorps`)
  ecrire('deux/skills/b/SKILL.md', '---\nname: b\ndescription: y\n---\n')
  ecrire('settings.json', JSON.stringify({ enabledPlugins: { 'un@m': true, 'deux@m': false } }))
  ecrire('plugins/installed_plugins.json', JSON.stringify({ plugins: { 'un@m': [{ installPath: path.join(base, 'un') }], 'deux@m': [{ installPath: path.join(base, 'deux') }] } }))
  const r = lancer('alleger/scripts/peser.mjs', '', { CLAUDE_CONFIG_DIR: base })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /100 {2}un@m \(1\)/)
  assert.doesNotMatch(r.stdout, /deux@m/)
})
