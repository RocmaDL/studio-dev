import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ENTREE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'entree.mjs')
const colle = (...m) => m.join('')

function banc({ aGit = true } = {}) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'studio dev ')))
  const projet = path.join(base, 'projet')
  fs.mkdirSync(projet)
  const git = (...a) => spawnSync('git', ['-C', projet, '-c', 'user.name=x', '-c', 'user.email=x', ...a], { encoding: 'utf8' })
  if (aGit) git('init', '-q')
  const env = { ...process.env, STUDIO_DEV_DOSSIER: path.join(base, 'moi'), CLAUDE_PLUGIN_DATA: path.join(base, 'data'), CLAUDE_CODE_ENTRYPOINT: 'essai' }
  const lancer = (action, e, plus = {}) => {
    const r = spawnSync(process.execPath, [ENTREE, action], { input: typeof e === 'string' ? e : JSON.stringify({ session_id: 's1', cwd: projet, ...e }), env: { ...env, ...plus }, encoding: 'utf8' })
    return { ...r, sortie: r.stdout ? JSON.parse(r.stdout) : undefined }
  }
  const ecrire = (nom, texte) => {
    fs.mkdirSync(path.dirname(path.join(projet, nom)), { recursive: true })
    fs.writeFileSync(path.join(projet, nom), texte)
  }
  const lire = nom => fs.readFileSync(path.join(projet, nom), 'utf8')
  const bash = command => lancer('avant', { tool_name: 'Bash', tool_input: { command } }).sortie?.hookSpecificOutput
  return { base, projet, git, env, lancer, ecrire, lire, bash }
}

test('une commande destructrice demande, une commande ordinaire passe', () => {
  const b = banc()
  assert.equal(b.bash('git reset --hard').permissionDecision, 'ask')
  assert.equal(b.bash('ls'), undefined)
  assert.equal(b.lancer('avant', { tool_name: 'Bash', tool_input: { command: 'rm -rf src' } }, { CLAUDE_PLUGIN_OPTION_DESTRUCTION: 'false' }).sortie, undefined)
})

test('un secret est refusé dans le code, accepté dans .env', () => {
  const b = banc()
  const content = `cle=${colle('sk_', 'live_', '51Hq8ZtR2mXv9LkBw4NcYh')}`
  const ecrit = file_path => b.lancer('avant', { tool_name: 'Write', tool_input: { file_path, content } }).sortie?.hookSpecificOutput.permissionDecision
  assert.equal(ecrit('src/a.ts'), 'deny')
  assert.equal(ecrit('.env.local'), undefined)
  assert.equal(ecrit('.env.example'), 'deny')
  assert.equal(b.bash(`cat > src/a.ts <<'FIN'\n${content}\nFIN`).permissionDecision, 'deny')
  assert.equal(b.bash(`echo '${content}' >> .env`), undefined)
  assert.equal(b.bash(`curl -H '${content}' https://api.exemple.fr > /dev/null 2>&1`), undefined)
})

test('le commit est lu avant de partir', () => {
  const b = banc()
  b.ecrire('src/a.ts', `const k = "${colle('ghp', '_', 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU1vW3xY5zA7')}"`)
  assert.match(b.bash('git add . && git commit -m a').permissionDecisionReason, /GitHub dans src\/a\.ts/)
  assert.equal(b.bash('git commit -m a'), undefined, 'rien n’est ajouté')
  b.git('add', '.')
  assert.equal(b.bash('git commit -m a').permissionDecision, 'deny')
  b.ecrire('src/a.ts', 'const k = process.env.K')
  b.ecrire('.env', 'K=1')
  b.git('add', 'src')
  assert.equal(b.bash('git commit -m a'), undefined)
  assert.match(b.bash('git add -A && git commit -m a').permissionDecisionReason, /\.env/)
})

test('un build en échec bloque le commit', () => {
  const b = banc()
  b.ecrire('package.json', JSON.stringify({ scripts: { build: 'node -e "console.log(\'boum\');process.exit(1)"' } }))
  assert.match(b.bash('git commit -m a').permissionDecisionReason, /build[\s\S]*boum/)
  b.ecrire('package.json', JSON.stringify({ scripts: { build: 'node -e ""' } }))
  assert.equal(b.bash('git commit -m a'), undefined)
})

test('affaiblir un essai demande un accord', () => {
  const b = banc()
  b.ecrire('a.test.ts', "test('a', () => { expect(1).toBe(1) })")
  const r = b.lancer('avant', { tool_name: 'Edit', tool_input: { file_path: 'a.test.ts', old_string: "test('a'", new_string: "test.skip('a'" } })
  assert.equal(r.sortie.hookSpecificOutput.permissionDecision, 'ask')
})

test('une remarque est faite une seule fois', () => {
  const b = banc()
  const e = { tool_name: 'Write', tool_input: { file_path: 'a.ts', content: 'try { f() } catch {}' } }
  assert.match(b.lancer('apres', e).sortie.hookSpecificOutput.additionalContext, /avalée/)
  assert.equal(b.lancer('apres', e).sortie, undefined)
})

test('conclure sans contrôle renvoie deux fois au plus', () => {
  const b = banc()
  b.lancer('demande', { prompt: 'ajoute le panier' })
  b.lancer('apres', { tool_name: 'Write', tool_input: { file_path: path.join(b.projet, 'src/a.ts'), content: 'x' } })
  const fin = () => b.lancer('fin', { last_assistant_message: 'C’est fait.' }).sortie?.decision
  assert.deepEqual([fin(), fin(), fin()], ['block', 'block', undefined])
  b.lancer('demande', { prompt: 'merci' })
  assert.equal(fin(), undefined, 'la demande suivante repart de zéro')
  assert.deepEqual(JSON.parse(b.lire('.studio-dev/reprise.json')).fichiers, ['src/a.ts'])
})

test('les cartes sont rangées, sans doublon, et rappelées', () => {
  const b = banc()
  const message = 'Voilà.\n\n> 🧭 **Postgres plutôt que MongoDB** : tes données sont liées.\n> *On changerait si* elles étaient libres.\n\n> 💡 **Index** : la base trouve sans tout lire.\n\n```\n> 💡 **Faux** : dans du code\n```'
  b.lancer('fin', { last_assistant_message: message })
  b.lancer('fin', { last_assistant_message: message })
  const { notions } = JSON.parse(fs.readFileSync(path.join(b.env.STUDIO_DEV_DOSSIER, 'notions.json'), 'utf8'))
  assert.deepEqual(notions.map(n => [n.nom, n.vues]), [['Index', 1]])
  assert.equal(b.lire('.studio-dev/decisions.md').match(/Postgres/g).length, 1)
  assert.match(b.lire('.studio-dev/decisions.md'), /liées\. \*On changerait si/)
  assert.match(b.lancer('memoire', {}).sortie.hookSpecificOutput.additionalContext, /à ne pas répéter[^\n]*Index/)
  assert.match(b.lire('.git/info/exclude'), /^\.studio-dev\/$/m)
  assert.equal(b.git('status', '--porcelain').stdout, '')
})

test('deux séances en même temps ne perdent aucune notion', async () => {
  const b = banc()
  await Promise.all(Array.from({ length: 8 }, (_, i) => new Promise(fini => {
    const p = spawn(process.execPath, [ENTREE, 'fin'], { env: b.env, stdio: ['pipe', 'ignore', 'inherit'] })
    p.on('close', fini)
    p.stdin.end(JSON.stringify({ session_id: `s${i}`, cwd: b.projet, last_assistant_message: `> 💡 **Notion ${i}** : texte.` }))
  })))
  assert.equal(JSON.parse(fs.readFileSync(path.join(b.env.STUDIO_DEV_DOSSIER, 'notions.json'), 'utf8')).notions.length, 8)
})

test('un verrou laissé par une panne ne fait rien perdre', () => {
  const b = banc()
  fs.mkdirSync(path.join(b.env.STUDIO_DEV_DOSSIER, 'notions.json.verrou'), { recursive: true })
  b.lancer('fin', { last_assistant_message: '> 💡 **Verrou** : un seul écrit à la fois.' })
  assert.match(fs.readFileSync(path.join(b.env.STUDIO_DEV_DOSSIER, 'notions.json'), 'utf8'), /Verrou/)
})

test('avant une compaction, la demande et les fichiers sont gardés', () => {
  const b = banc()
  b.lancer('demande', { prompt: 'ajoute le panier' })
  b.lancer('apres', { tool_name: 'Edit', tool_input: { file_path: path.join(b.projet, 'src/a.ts'), new_string: 'x' } })
  b.lancer('compaction', {})
  assert.match(b.lancer('memoire', {}).sortie.hookSpecificOutput.additionalContext, /ajoute le panier[\s\S]*src\/a\.ts/)
})

test('l’index est coupé à 60 lignes', () => {
  const b = banc()
  b.ecrire('.studio-dev/index.md', Array.from({ length: 90 }, (_, i) => `ligne ${i + 1}`).join('\n'))
  const texte = b.lancer('memoire', {}).sortie.hookSpecificOutput.additionalContext
  assert.match(texte, /ligne 60\n\(suite/)
  assert.doesNotMatch(texte, /ligne 61/)
})

test('rien ne plante sans Git, avec un état abîmé ou une entrée vide', () => {
  const b = banc({ aGit: false })
  fs.mkdirSync(path.join(b.base, 'data', 'seances'), { recursive: true })
  fs.writeFileSync(path.join(b.base, 'data', 'seances', 's1.json'), '{abîmé')
  fs.mkdirSync(b.env.STUDIO_DEV_DOSSIER)
  fs.writeFileSync(path.join(b.env.STUDIO_DEV_DOSSIER, 'notions.json'), '[]')
  for (const a of ['methode', 'memoire', 'demande', 'apres', 'echec', 'fin', 'attente']) assert.equal(b.lancer(a, { tool_name: 'Bash', tool_input: { command: 'ls' }, cwd: os.homedir() }).status, 0, a)
  assert.equal(b.bash('git commit -m x'), undefined)
  assert.equal(b.lancer('fin', '').status, 0)
  assert.ok(!fs.existsSync(path.join(b.projet, '.studio-dev')), 'aucun dossier créé hors d’un projet')
})

test('après un commit, la carte du code se rafraîchit seule', { skip: process.platform === 'win32' }, async () => {
  const b = banc()
  const outils = path.join(b.base, 'outils')
  const temoin = path.join(b.base, 'temoin')
  fs.mkdirSync(outils)
  fs.writeFileSync(path.join(outils, 'graphify'), `#!/bin/sh\necho "$1" > '${temoin}'\n`, { mode: 0o755 })
  const commit = () => b.lancer('apres', { tool_name: 'Bash', tool_input: { command: 'git commit -m a' } }, { PATH: `${outils}:${process.env.PATH}` })
  commit()
  await new Promise(r => setTimeout(r, 300))
  assert.ok(!fs.existsSync(temoin), 'sans carte, rien ne se lance')
  b.ecrire('graphify-out/graph.json', '{}')
  commit()
  for (let i = 0; i < 50 && !fs.existsSync(temoin); i += 1) await new Promise(r => setTimeout(r, 50))
  assert.equal(fs.readFileSync(temoin, 'utf8').trim(), 'update')
})

test('la méthode part avec le dosage de cartes choisi', () => {
  const b = banc()
  const lire = plus => b.lancer('methode', {}, plus).sortie.hookSpecificOutput.additionalContext
  assert.match(lire(), /💡/)
  assert.doesNotMatch(lire({ CLAUDE_PLUGIN_OPTION_CARTES: 'aucun' }), /💡 \*\*/)
  assert.doesNotMatch(lire(), /\{\{/)
  assert.ok(lire().length < 4800, `${lire().length} signes`)
})
