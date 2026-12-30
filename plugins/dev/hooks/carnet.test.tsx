import { expect, test } from 'claude-code/testing'

/** Sous Windows, le moteur rend « /p/docs » en « D:\\p\\docs » : on compare sans disque ni barre inversée. */
const neutre = (chemin: string) => chemin.replace(/^[A-Za-z]:/, '').replaceAll('\\', '/')

const PANNEAU = {
  plugin: 'dev',
  component: 'Pane',
  requestId: 'carnet',
  surface: 'desktop',
  props: { title: 'Carnet', isFocused: false, bodyColumns: 48, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const FICHIERS: Record<string, string> = {
  '/moi/.studio-dev/notions.json': JSON.stringify({ notions: [{ nom: 'Index', texte: 'La base trouve `email` sans tout lire.', date: '30/12/2026', vues: 2 }, { sans: 'nom' }] }),
  '/p/.studio-dev/decisions.md': '# Décisions\n\n- 30/12/2026 · **Postgres plutôt que MongoDB** : données liées. *On changerait si* elles étaient libres.\n',
}

for (const [nom, fichiers, attendu] of [
  ['montre les notions et les choix', FICHIERS, ['Postgres plutôt que MongoDB', 'La base trouve email sans tout lire.', '30/12/2026, vu 2 fois']],
  ['reste lisible avec des fichiers absents ou abîmés', { '/moi/.studio-dev/notions.json': '{abîmé' }, ['Les notions expliquées au fil du travail apparaîtront ici.']],
] as [string, Record<string, string>, string[]][]) {
  test(nom, async ($, on) => {
    on('session.cwd', () => ({ value: '/p' }))
    on('env.get', (_, e) => ({ value: e.name === 'HOME' ? '/moi' : undefined }))
    on('ui.open', () => ({ value: { isPlaced: true } }))
    on('fs.read', (_, e) => {
      const lu = fichiers[neutre(e.path)]
      if (lu === undefined) throw new Error('absent')
      return { value: lu }
    })
    await $.command.run({ command: 'carnet', args: '' } as never)
    const ui = await $.ui.mount(PANNEAU)
    const textes = (await ui.findAll({ type: 'Text' })).map(t => t.text)
    for (const a of attendu) expect(textes).toContain(a)
    await ui.unmount()
  })
}
