import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dev-marche', 'skills')
const lancer = (script, ...args) => spawnSync(process.execPath, [path.join(SKILLS, script), ...args], { encoding: 'utf8' })
const dossier = fichiers => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'marche-'))
  for (const [nom, texte] of Object.entries(fichiers)) fs.writeFileSync(path.join(d, nom), texte)
  return d
}
const partie = corps => `# Prix\n\n**En clair.** Deux phrases.\n\n${corps}\n\n**Ce que ça change pour toi.** Un geste.\n`

test('point mort : compte juste, sans arrondi parasite', () => {
  // 20 × (1 − 25 %) − 5 = 10 € par client ; 100 € de coûts → 10 ; 1 100 € → 110 ; 10 % de départs → 11.
  const r = lancer('chiffrer/scripts/point-mort.mjs', '--prix', '20', '--fixes', '100', '--variable', '5', '--cotisations', '25', '--revenu', '1000', '--perte', '10')
  assert.equal(r.status, 0, r.stderr)
  const ligne = r.stdout.split('\n').find(l => l.includes('(choisi)')).split('|').map(c => c.trim())
  assert.deepEqual([ligne[3], ligne[4], ligne[6]], ['10', '110', '11'])
  assert.match(r.stdout, /Comptés à zéro faute de valeur : frais, frais-fixe/)
})

test('point mort : une vente à perte se dit, une valeur absurde est refusée', () => {
  assert.match(lancer('chiffrer/scripts/point-mort.mjs', '--prix', '5', '--fixes', '10', '--variable', '9').stdout, /jamais/)
  for (const args of [[], ['--prix', 'abc', '--fixes', '1'], ['--prix', '-3', '--fixes', '1'], ['--prix', '3'], ['--inconnu', '3']]) assert.equal(lancer('chiffrer/scripts/point-mort.mjs', ...args).status, 1)
})

test('contrôle : repère les chiffres sans source, laisse les autres', () => {
  const mauvais = dossier({ '01-a.md': partie('Le marché pèse 12 millions d’euros.\n\nIl y a 45 000 artisans.\n\nLa part est de 12 %.') })
  const r = lancer('etudier/scripts/dossier.mjs', mauvais, '--controler')
  assert.equal(r.status, 1)
  assert.equal(r.stdout.match(/chiffre sans source/g).length, 3)
  const bon = dossier({ '01-a.md': partie('Prix de 12 € ([page](https://exemple.fr), 30/12/2026).\n\nEnviron 40 € (hypothèse).\n\nEn 2026, 3 clients sur 10. Le 30/12/2026.\n\n| Prix (calcul) | Ventes |\n|---|---|\n| 19 € | 26 220 € |') })
  const s = lancer('etudier/scripts/dossier.mjs', bon, '--controler')
  assert.equal(s.status, 0, s.stdout)
  assert.match(lancer('etudier/scripts/dossier.mjs', dossier({ '01-a.md': '# Vide' }), '--controler').stdout, /En clair[\s\S]*Ce que ça change/)
})

test('page : tableaux, carte et liens rendus, code hostile neutralisé', () => {
  const d = dossier({
    '01-b.md': partie('| A | B |\n|---|---|\n| **x** | [lien](https://exemple.fr/?a=1&b=2) |\n\n```carte\nx: simple -> expert\ny: seul -> équipe\nNous: 2, 3 *\nAutre: 12, 8\n```\n\n<script>alert(1)</script> [piège](javascript:alert(1)) `<b>`'),
    '00-synthese.md': '# Synthèse\n\nDébut.',
    'notes.md': '# Brouillon à ne pas publier',
  })
  assert.equal(lancer('etudier/scripts/dossier.mjs', d).status, 0)
  const page = fs.readFileSync(path.join(d, 'dossier.html'), 'utf8')
  assert.ok(page.indexOf('Synthèse</h2>') < page.indexOf('Prix</h2>'))
  assert.match(page, /<td><strong>x<\/strong><\/td><td><a href="https:\/\/exemple\.fr\/\?a=1&amp;b=2">lien<\/a>/)
  assert.match(page, /<svg[\s\S]*class="nous"/)
  assert.doesNotMatch(page, /<script|href="javascript|Brouillon|\u0001/)
})

test('page : sous-listes et typographie', () => {
  const d = dossier({ '01-a.md': "# L'offre\n\n- un\n  - deux\n    suite\n- trois\n\nC'est quoi ? `l'x`\n" })
  lancer('etudier/scripts/dossier.mjs', d)
  const page = fs.readFileSync(path.join(d, 'dossier.html'), 'utf8')
  assert.match(page, /<ul><li>un<ul><li>deux suite<\/li><\/ul><\/li><li>trois<\/li><\/ul>/)
  assert.match(page, /C’est quoi\u00a0\? <code>l'x<\/code>/)
})

test('page : dossier absent, message clair', () => {
  const r = lancer('etudier/scripts/dossier.mjs', path.join(os.tmpdir(), 'nulle-part'))
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Aucune partie/)
})
