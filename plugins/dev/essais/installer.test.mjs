import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const REGLER = path.join(DEPOT, 'plugins/dev/skills/demarrer/scripts/regler.mjs')
const maisons = []
after(() => maisons.forEach(m => fs.rmSync(m, { recursive: true, force: true })))

/** Une maison neuve, avec une espace dans son nom comme « C:\Users\Jean Dupont ». */
function maison(reglages) {
  const la = fs.mkdtempSync(path.join(os.tmpdir(), 'studio dev '))
  maisons.push(la)
  const claude = path.join(la, '.claude')
  if (reglages !== undefined) {
    fs.mkdirSync(claude)
    fs.writeFileSync(path.join(claude, 'settings.json'), reglages)
  }
  const env = { ...process.env, CLAUDE_CONFIG_DIR: claude, STUDIO_DEV_DOSSIER: path.join(la, '.studio-dev') }
  return {
    la, claude, env,
    regler: (...a) => spawnSync(process.execPath, [REGLER, ...a], { env, encoding: 'utf8' }),
    texte: () => fs.readFileSync(path.join(claude, 'settings.json'), 'utf8'),
    lire: () => JSON.parse(fs.readFileSync(path.join(claude, 'settings.json'), 'utf8')),
    copies: () => fs.readdirSync(claude).filter(f => f.includes('avant-studio-dev')),
  }
}

test('un ordinateur neuf reçoit les mises à jour, et rien d’autre', () => {
  const m = maison()
  assert.equal(m.regler('--maj').status, 0)
  assert.deepEqual(m.lire(), { extraKnownMarketplaces: { 'studio-dev': { source: { source: 'github', repo: 'RocmaDL/studio-dev' }, autoUpdate: true } } })
  assert.equal(m.copies().length, 0)
})

test('les réglages présents sont gardés et copiés avant l’écriture', () => {
  const avant = { model: 'l’été', permissions: { deny: ['Read(./.env)'], defaultMode: 'plan' }, extraKnownMarketplaces: { autre: { source: { source: 'github', repo: 'a/b' } } } }
  const m = maison(`\uFEFF${JSON.stringify(avant)}`)
  assert.equal(m.regler('--maj', '--auto').status, 0)
  const lu = m.lire()
  assert.equal(lu.model, 'l’été')
  assert.deepEqual(lu.permissions, { deny: ['Read(./.env)'], defaultMode: 'auto' })
  assert.deepEqual(lu.extraKnownMarketplaces.autre, avant.extraKnownMarketplaces.autre)
  assert.equal(m.copies().length, 1)
  assert.equal(m.regler('--maj', '--auto').status, 0)
  assert.equal(m.copies().length, 1, 'sans changement, pas de nouvelle copie')
})

test('un fichier abîmé n’est pas touché', () => {
  for (const abime of ['{ pas du json', '[1]', 'null']) {
    const m = maison(abime)
    const r = m.regler('--maj')
    assert.equal(r.status, 1)
    assert.match(r.stderr, /Rien n’a changé/)
    assert.equal(m.texte(), abime)
  }
})

test('la barre d’état s’installe une fois, et marche', () => {
  const m = maison('{}')
  m.regler('--barre')
  const { command } = m.lire().statusLine
  assert.doesNotMatch(command, /\\/)
  const vu = spawnSync(command, { shell: true, input: '{}', encoding: 'utf8', env: m.env })
  assert.equal(vu.status, 0, vu.stderr)
  const mienne = maison('{"statusLine":{"type":"command","command":"la mienne"}}')
  mienne.regler('--barre')
  assert.equal(mienne.lire().statusLine.command, 'la mienne')
})

const sansBash = process.platform === 'win32' && 'installer.ps1 est essayé par le contrôle GitHub'

/** L’installeur entier, avec un faux « claude » qui note ce qu’on lui demande. */
function installer(m, args = [], plus = {}) {
  const bin = path.join(m.la, 'bin')
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/bash
echo "$*" >> "$JOURNAL"
case "$*" in
  "plugin list --json") echo '[{"id":"dev@studio-dev"},{"id":"dev-jeux@studio-dev"},{"id":"dev@autre"}]' ;;
  "plugin $ECHEC"*) echo "panne simulée" >&2; exit 1 ;;
esac
`, { mode: 0o755 })
  const JOURNAL = path.join(m.la, 'appels.txt')
  const r = spawnSync('bash', ['-s', '--', ...args], {
    input: fs.readFileSync(path.join(DEPOT, 'installer.sh'), 'utf8'), encoding: 'utf8',
    env: { ...m.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, JOURNAL, ECHEC: 'rien', STUDIO_DEV_SOURCE: DEPOT, ...plus },
  })
  return { ...r, appels: fs.existsSync(JOURNAL) ? fs.readFileSync(JOURNAL, 'utf8').trim().split('\n') : [] }
}

test('l’installeur ajoute, installe, met à jour et active la suite', { skip: sansBash }, () => {
  const m = maison()
  const r = installer(m, ['jeux'])
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(r.appels.slice(2), [
    'plugin install dev-complet@studio-dev --scope user', 'plugin install dev-jeux@studio-dev --scope user', 'plugin list --json',
    'plugin update dev@studio-dev --scope user', 'plugin update dev-jeux@studio-dev --scope user',
  ])
  assert.equal(m.lire().extraKnownMarketplaces['studio-dev'].autoUpdate, true)
  assert.equal(m.lire().permissions, undefined, 'le mode de permission ne change pas sans accord')
})

test('l’installeur s’arrête clairement en cas de panne', { skip: sansBash }, () => {
  const panne = installer(maison(), [], { ECHEC: 'install' })
  assert.equal(panne.status, 1)
  assert.match(panne.stderr, /panne simulée/)
  assert.doesNotMatch(panne.stdout, /C’est prêt/)
  const inconnu = installer(maison(), ['truc'])
  assert.equal(inconnu.status, 1)
  assert.equal(inconnu.appels.length, 0)
})

test('installer.ps1 évite les caractères que PowerShell 5.1 lit mal', () => {
  const texte = fs.readFileSync(path.join(DEPOT, 'installer.ps1'))
  // Lus en cp1252, les octets 0x91 à 0x94 deviennent des guillemets et coupent les textes.
  assert.ok(![...texte].some(o => o >= 0x91 && o <= 0x94), 'octet qui devient un guillemet')
  assert.doesNotMatch(texte.toString('utf8'), /[‘’“”]/)
})

test('les skills se relient pour les autres agents, sans rien écraser', () => {
  const m = maison()
  const lier = (...a) => spawnSync(process.execPath, [REGLER.replace('regler.mjs', 'lier.mjs'), ...a], { env: { ...m.env, STUDIO_DEV_AGENTS: path.join(m.la, 'agents') }, encoding: 'utf8' })
  assert.equal(lier().status, 1, 'rien à relier sans installation')
  fs.mkdirSync(path.join(m.claude, 'plugins'), { recursive: true })
  fs.writeFileSync(path.join(m.claude, 'plugins/known_marketplaces.json'), JSON.stringify({ 'studio-dev': { installLocation: DEPOT } }))
  fs.writeFileSync(path.join(m.claude, 'plugins/installed_plugins.json'), JSON.stringify({ version: 2, plugins: { 'dev@studio-dev': [], 'dev-jeux@studio-dev': [], 'autre@ailleurs': [] } }))
  const agents = path.join(m.la, 'agents')
  fs.mkdirSync(path.join(agents, 'godot'), { recursive: true })
  fs.writeFileSync(path.join(agents, 'godot/a-moi.txt'), 'ok')
  assert.match(lier().stdout, /déjà : godot/)
  assert.ok(fs.existsSync(path.join(agents, 'cadrer/SKILL.md')))
  assert.ok(!fs.existsSync(path.join(agents, 'styler')), 'un pack absent n’est pas relié')
  assert.equal(lier().status, 0, 'se relance sans erreur')
  assert.equal(lier('--retirer').status, 0)
  assert.deepEqual(fs.readdirSync(agents), ['godot'])
  assert.ok(fs.existsSync(path.join(agents, 'godot/a-moi.txt')))
  assert.ok(fs.existsSync(path.join(DEPOT, 'plugins/dev/skills/cadrer/SKILL.md')), 'le skill visé reste intact')
})
