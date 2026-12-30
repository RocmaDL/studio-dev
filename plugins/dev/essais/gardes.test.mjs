import path from 'node:path'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { commitDans, destructrice, installations } from '../hooks/lib/commandes.mjs'
import { affaiblit, configAffaiblie } from '../hooks/lib/essais.mjs'
import { remarques } from '../hooks/lib/motifs.mjs'
import { verifier } from '../hooks/lib/paquets.mjs'
import { manque, noter, nouvelleDemande } from '../hooks/lib/preuve.mjs'
import { secretsDans } from '../hooks/lib/secrets.mjs'

// Les fausses clés sont assemblées ici : aucune ne doit ressembler à une vraie dans le dépôt.
const colle = (...m) => m.join('')

test('demande avant une commande qui détruit', () => {
  for (const c of [
    'rm -rf src', 'cd app && rm -r ./lib', 'sudo rm -fr /var/www', 'bash -c "rm -rf src"', 'find . -name x | xargs rm -rf',
    'rm -rf dist src', 'rm -rf node_modules/../src', 'rm -rf $DOSSIER', 'rm prod.sqlite', 'rm tests/panier.test.ts',
    'git push --force', 'git push -f origin main', 'git push origin +main', 'git reset --hard HEAD~2', 'git clean -fd', 'git checkout -- .', 'git -C app branch -D essai',
    'psql -c "DROP TABLE clients"', 'psql "$URL" -c "delete from clients"', 'echo "TRUNCATE ventes;" | psql', 'psql <<EOF\nDROP TABLE x;\nEOF',
    'npx prisma migrate reset', 'npx prisma db push --accept-data-loss', 'supabase db reset --linked', 'docker compose down -v', 'terraform destroy', 'gh repo delete moi/projet',
    'find . -name "*.ts" -delete', 'dropdb boutique',
    'sudo -u postgres psql -c "DROP DATABASE x"', 'ls | xargs -I {} rm -rf {}', 'npm run db:reset', 'npm publish', 'vercel --prod', 'git push --mirror', 'truncate -s 0 app.db',
    'powershell -Command "Remove-Item -Recurse src"', 'cmd /c rmdir /s /q src', 'rimraf.bat src', 'rm -rf /tmp/*',
    'psql postgres://app@prod.exemple.fr/x -c "UPDATE clients SET a = 1 WHERE id = 2"', 'psql -h db.exemple.fr app < migration.sql',
  ]) assert.ok(destructrice(c), c)
})

test('laisse passer le travail ordinaire', () => {
  for (const c of [
    'rm -rf node_modules', 'rm -rf ./dist .next', 'rm brouillon.txt', 'git commit -m "retire rm -rf et DROP TABLE"', 'echo "rm -rf /"',
    'git push', 'git push --force-with-lease', 'git reset HEAD fichier.ts', 'git checkout main', 'psql -c "DELETE FROM clients WHERE id = 3"', 'psql -c "select * from x"',
    'grep -r "DROP TABLE" .', 'cat > notes.md <<EOF\nrm -rf src\nDROP TABLE x\nEOF', 'npm run build', 'docker compose down', 'supabase db reset',
    'rm -rf /tmp/essai/*', 'rd /s /q /f node_modules', 'npm publish --dry-run', 'npm run build:reset-cache', 'psql postgres://app@prod.exemple.fr/x -c "select 1"', 'psql postgres://localhost/x -c "insert into a values (1)"',
    'gh pr create --title "drop table x" --body "rm -rf src"', 'git stash', 'git rm --cached .env', 'terraform plan -destroy',
  ]) assert.equal(destructrice(c), undefined, c)
})

test('PowerShell et chemins Windows', () => {
  assert.ok(destructrice('Remove-Item -Recurse -Force C:\\projet\\src', { estPowerShell: true }))
  assert.ok(destructrice('ri .\\src -r', { estPowerShell: true }))
  assert.equal(destructrice('Remove-Item -Recurse .\\node_modules', { estPowerShell: true }), undefined)
  assert.ok(destructrice('rm C:\\app\\tests\\a.test.ts', { estPowerShell: true }))
})

test('repère un commit et son dossier', () => {
  assert.deepEqual(commitDans('cd app && git add . && git commit -m x', '/p'), { dossier: path.resolve('/p/app'), ajouteAvant: true })
  assert.deepEqual(commitDans('git -C "/x y" commit -am ok', '/p'), { dossier: path.resolve('/x y'), ajouteAvant: true })
  assert.deepEqual(commitDans('git commit -m ok', '/p'), { dossier: '/p', ajouteAvant: false })
  assert.equal(commitDans('echo "git commit"', '/p'), undefined)
  assert.equal(commitDans('git log --grep commit', '/p'), undefined)
})

test('secrets : refuse les vrais, ignore les exemples', () => {
  const jeton = role => colle('eyJhbGciOiJIUzI1NiJ9', '.', Buffer.from(JSON.stringify({ iss: 'supabase', role })).toString('base64url'), '.', 'q7Zt2LmXv9RkBw4NcYhD')
  for (const s of [
    colle('sk_', 'live_', '51Hq8ZtR2mXv9LkBw4NcYh'), colle('sk-', 'ant-api03-', 'aB3dE5fG7hJ9kL2mN4pQ6'), colle('ghp', '_', 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU1vW3xY5zA7'),
    colle('AKI', 'A', 'Q7ZT2LMXV9RKBW4N'), colle('-----BEGIN ', 'PRIVATE KEY-----'), colle('postgres://admin:', 'q7Zt2LmX', '@db.boutique.io/prod'), jeton('service_role'),
  ]) assert.equal(secretsDans(`const cle = "${s}"`).length, 1, s.slice(0, 8))
  for (const s of [
    colle('sk_', 'live_', 'xxxxxxxxxxxxxxxxxxxxxxxx'), colle('AKI', 'AIOSFODNN7', 'EXAMPLE'), 'postgres://postgres:postgres@localhost:5432/app', 'postgres://user:password@host/db',
    'postgres://${USER}:${PASS}@db.io/x', jeton('anon'), colle('sk-', 'votre-cle-anthropic-ici'), colle('sk-', 'skeleton-loader-animation-wide-2'),
  ]) assert.deepEqual(secretsDans(s), [], s.slice(0, 20))
  assert.ok(!JSON.stringify(secretsDans(colle('sk_', 'live_', '51Hq8ZtR2mXv9LkBw4NcYh'))).includes('51Hq8ZtR2mXv9'), 'la clé n’est jamais recopiée')
})

test('essais affaiblis', () => {
  const avant = "test('a', () => { expect(x).toBe(1); expect(y).toBe(2) })\ntest('b', () => { expect(z).toBe(3) })"
  assert.match(affaiblit('src/a.test.ts', avant, avant.replace("test('b'", "test.skip('b'")), /ignor/)
  assert.match(affaiblit('src/a.test.ts', avant, avant.replace('expect(y).toBe(2)', '')), /vérification/)
  assert.match(affaiblit('src/a.test.ts', avant, avant.split('\n')[0]), /essai/)
  assert.match(affaiblit('src/a.test.ts', avant, avant.replace('toBe(3)', 'toBeDefined()')), /vague/)
  assert.match(affaiblit('tests/test_a.py', 'def test_a():\n  assert f() == 1', 'def test_a():\n  assert True'), /vague/)
  assert.equal(affaiblit('src/a.test.ts', avant, `${avant}\ntest('c', () => { expect(1).toBe(1) })`), undefined)
  assert.equal(affaiblit('src/a.ts', avant, ''), undefined)
  assert.equal(affaiblit('src\\a.test.ts', '', avant), undefined)
})

test('configuration affaiblie', () => {
  assert.ok(configAffaiblie('tsconfig.json', '{"strict": true}', '{"strict": false}'))
  assert.ok(configAffaiblie('next.config.ts', '{}', 'typescript: { ignoreBuildErrors: true }'))
  assert.ok(configAffaiblie('.github/workflows/ci.yml', '- run: npm test', '- run: npm test || true'))
  assert.equal(configAffaiblie('tsconfig.json', '{"strict": true}', '{"strict": true, "jsx": "preserve"}'), undefined)
  assert.equal(configAffaiblie('src/a.ts', '', 'strict: false'), undefined)
})

test('motifs signalés', () => {
  assert.match(remarques('a.ts', 'try { f() } catch (e) { }')[0], /avalée/)
  assert.match(remarques('a.py', 'try:\n  f()\nexcept Exception:\n  pass')[0], /avalée/)
  assert.match(remarques('supabase/migrations/1.sql', 'create table public.notes (id int);')[0], /notes/)
  assert.match(remarques('supabase/migrations/1.sql', 'create policy p on notes for all using ( true );')[0], /true/)
  assert.deepEqual(remarques('supabase/migrations/1.sql', 'create table notes (id int);\nalter table notes enable row level security;'), [])
  assert.match(remarques('.env.example', 'NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=')[0], /navigateur/)
  assert.match(remarques('a.ts', 'db.query(`select * from x where id = ${id}`)')[0], /injection/i)
  assert.deepEqual(remarques('a.ts', 'try { f() } catch (e) { journal.error(e); throw e }'), [])
  assert.deepEqual(remarques('README.md', 'catch (e) {}'), [])
})

test('paquets à installer', () => {
  assert.deepEqual(installations('npm i -D vitest@3 @types/node && pip install "requests>=2" ./local'), [
    { registre: 'npm', nom: 'vitest' }, { registre: 'npm', nom: '@types/node' }, { registre: 'pypi', nom: 'requests' },
  ])
  assert.deepEqual(installations('pnpm add zod --filter web'), [{ registre: 'npm', nom: 'zod' }])
  assert.deepEqual(installations('npm ci; npm install; pip install -r requis.txt; npm i git+https://x.y/z'), [])
  assert.deepEqual(installations('npm i x --registry https://prive.io'), [])
  assert.deepEqual(installations('npm i --registry https://registry.npmjs.org/ zod'), [{ registre: 'npm', nom: 'zod' }])
  assert.deepEqual(installations('uv add "fastapi[standard]"'), [{ registre: 'pypi', nom: 'fastapi' }])
})

test('vérification d’un paquet', async () => {
  const rep = (status, corps = {}) => ({ ok: status === 200, status, json: async () => corps })
  const npm = nom => ({ registre: 'npm', nom })
  assert.equal((await verifier(npm('invente'), async () => rep(404))).avis, 'refuse')
  assert.equal((await verifier(npm('@prive/outil'), async () => rep(404))).avis, 'demande')
  assert.equal((await verifier(npm('rare'), async u => rep(200, { downloads: u.includes('downloads') ? 12 : 0 }))).avis, 'signale')
  assert.equal((await verifier(npm('react'), async () => rep(200, { downloads: 9e6 }))).avis, 'ok')
  assert.equal((await verifier(npm('react'), async () => { throw new Error('hors ligne') })).avis, 'inconnu')
  assert.equal((await verifier(npm('react'), async () => rep(503))).avis, 'inconnu')
  const recent = { releases: { 1: [{ upload_time_iso_8601: new Date().toISOString() }] } }
  assert.equal((await verifier({ registre: 'pypi', nom: 'neuf' }, async () => rep(200, recent))).avis, 'signale')
})

test('preuve avant de conclure', () => {
  let e = nouvelleDemande({})
  e = noter(e, 'Edit', { file_path: 'docs/a.md' }, true)
  assert.equal(manque(e), undefined)
  e = noter(e, 'Edit', { file_path: 'src/a.ts' }, true)
  assert.match(manque(e), /aucun contrôle/)
  assert.equal(manque(noter(e, 'Bash', { command: 'npm test' }, true)), undefined)
  assert.equal(manque(noter(e, 'mcp__Claude_Browser__computer', {}, true)), undefined)
  assert.match(manque(noter(e, 'Bash', { command: 'npx vitest run' }, false)), /échec/)
  assert.match(manque(noter(e, 'Bash', { command: 'echo npm test' }, true)), /aucun contrôle/)
  assert.match(manque(noter(e, 'Bash', { command: 'node --version' }, true)), /aucun contrôle/)
  assert.equal(manque(noter(e, 'Bash', { command: 'node src/a.mjs' }, true)), undefined)
  assert.match(manque(noter(noter(e, 'Bash', { command: 'npm test' }, true), 'Write', { file_path: 'b.py' }, true)), /aucun contrôle/)
  assert.match(manque(noter({}, 'Bash', { command: 'cat > src/a.py <<FIN\nx = 1\nFIN' }, true)), /aucun contrôle/)
  assert.equal(manque(noter({}, 'Bash', { command: 'ls > liste.txt; sort < a.py' }, true)), undefined)
  assert.equal(manque({ ...e, relances: 2 }), undefined)
  assert.equal(manque(nouvelleDemande(noter(e, 'Bash', { command: 'npm test' }, true))), undefined)
})

test('un très long texte ne ralentit rien', () => {
  const debut = performance.now()
  const n = 40_000
  destructrice('x '.repeat(n))
  destructrice(`echo "${'a '.repeat(n)}"`)
  destructrice('cat <<A\n'.repeat(n))
  secretsDans('eyJabc '.repeat(n))
  secretsDans('postgres://a'.repeat(n))
  remarques('a.ts', `${'catch ('.repeat(n)}${'query(`'.repeat(n)}`)
  affaiblit('a.test.ts', 'test('.repeat(n), 'x')
  assert.ok(performance.now() - debut < 3000, `${Math.round(performance.now() - debut)} ms`)
})
