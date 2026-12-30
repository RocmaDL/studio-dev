import { expect, test } from 'claude-code/testing'
import type { FsEntry, On } from 'claude-code'

/** Sous Windows, le moteur rend « /p/docs » en « D:\\p\\docs » : on compare sans disque ni barre inversée. */
const neutre = (chemin: string) => chemin.replace(/^[A-Za-z]:/, '').replaceAll('\\', '/')

const f = (name: string, kind: FsEntry['kind'] = 'file'): FsEntry => ({ name, kind, size: 1, mtimeMs: 0, isLink: false })

const BAND = {
  plugin: 'dev',
  component: 'AbovePrompt',
  requestId: 'ligne',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 6, bodyColumns: 100, scroll: { offset: 0, bodyRows: 6 }, view: {} },
} as const

function project(tree: Record<string, FsEntry[]>, estPrise = false) {
  return (on: On) => {
    on('session.cwd', () => ({ value: '/p' }))
    on('fs.list', (_, e) => ({ value: tree[neutre(e.path)] ?? [] }))
    on('fs.read', () => {
      throw new Error('absent')
    })
    on('command.register', () => {
      if (estPrise) throw new Error('déjà prise')
      return { value: { command: 'x' } }
    })
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('ui.open', () => ({ value: { isPlaced: true } }))
    on('clock.every', () => ({ value: undefined }))
    on('env.get', () => ({ value: '/moi' }))
  }
}

test('détecte les étapes faites, sautées et en cours', async ($, on) => {
  project({
    '/p': [f('BRIEF.md'), f('docs', 'dir'), f('DESIGN.md'), f('tests', 'dir')],
    '/p/docs': [f('PRD.md')],
    '/p/tests': [f('app.test.ts')],
  })(on)
  await $.session.start({ cwd: '/p', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts[0]).toBe('●━●┄◌┄●┄◌┄◌┄●━◉─○─○')
  expect(texts[1]).toBe('Projet · en cours : Déploiement, installation, hébergement · 4/10 faites · sautées : Marché, Parcours, Tech')
  await ui.unmount()

  const d = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const svg = await d.find({ type: 'Svg' })
  expect(svg).toBeTruthy()
  await d.unmount()
})

test('un dossier sans projet ne montre rien', async ($, on) => {
  project({ '/p': [f('notes.txt')] })(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>moteur</Text>
  })
  await $.session.start({ cwd: '/p', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('moteur')
  await ui.unmount()
})

test('le code commencé reste en cours', async ($, on) => {
  project({ '/p': [f('PRD.md'), f('src', 'dir')], '/p/src': [f('main.ts')] })(on)
  await $.session.start({ cwd: '/p', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts[1]).toContain('en cours : Développement')
  expect(texts[1]).toContain('sautées : Brief, Marché, UX, Parcours, Tech, Tests, Déploiement, Plan')
  await ui.unmount()
})

test('suit la fonctionnalité la plus récente de docs/features', async ($, on) => {
  const at = (name: string, kind: FsEntry['kind'], mtimeMs: number): FsEntry => ({ name, kind, size: 1, mtimeMs, isLink: false })
  project({
    '/p': [f('src', 'dir'), f('docs', 'dir')],
    '/p/src': [f('main.ts')],
    '/p/docs/features': [at('export-pdf', 'dir', 0), at('ancienne', 'dir', 0), at('livree', 'dir', 0)],
    '/p/docs/features/export-pdf': [at('brief.md', 'file', 200), at('prd.md', 'file', 300), at('parcours.md', 'file', 400)],
    '/p/docs/features/ancienne': [at('brief.md', 'file', 100)],
    '/p/docs/features/livree': [at('plan.md', 'file', 900), at('livraison.md', 'file', 999)],
  })(on)
  await $.session.start({ cwd: '/p', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts[1]).toBe('Fonctionnalité « export-pdf » · en cours : Choix techniques et ADR · 3/10 faites · sautées : Marché, UX')
  await ui.unmount()
})

test('une commande déjà prise n’empêche pas le bandeau', async ($, on) => {
  project({ '/p': [f('PRD.md')] }, true)(on)
  await $.session.start({ cwd: '/p', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await ui.findAll({ type: 'Text' })).map(t => t.text)[1]).toContain('Projet · en cours')
  await ui.unmount()
})
