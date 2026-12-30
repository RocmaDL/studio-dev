import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const PANNEAU = {
  plugin: 'dev',
  component: 'Pane',
  requestId: 'visite',
  surface: 'desktop',
  props: { title: 'Visite guidée', isFocused: false, bodyColumns: 48, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

/** Le moteur, réduit à ce que la visite lui demande. */
function moteur(on: On, estAffichable = true, garde?: unknown) {
  const vu = { ouverts: [] as string[], garde, brouillon: '' }
  on('session.cwd', () => ({ value: '/p' }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.list', () => ({ value: [] }))
  on('fs.read', () => {
    throw new Error('absent')
  })
  on('env.get', () => ({ value: '/moi' }))
  on('clock.every', () => ({ value: undefined }))
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', (_, e) => {
    vu.ouverts.push(e.id)
    return { value: estAffichable ? { isPlaced: true } : { isPlaced: false, reason: 'essai' } } as never
  })
  on('store.get', () => ({ value: vu.garde }))
  on('store.set', (_, e) => {
    vu.garde = e.value
    return { value: { isSet: true } } as never
  })
  on('prompt.fill', (_, e) => {
    vu.brouillon = e.text
    return { isFilled: true } as never
  })
  return vu
}

const demarrer = { cwd: '/p', surface: 'desktop', isInteractive: true } as const

test('la visite s’ouvre une fois, puis seulement sur demande', async ($, on) => {
  const vu = moteur(on)
  await $.session.start(demarrer)
  expect(vu.ouverts.filter(o => o === 'visite').length).toBe(1)
  await $.session.start(demarrer)
  expect(vu.ouverts.filter(o => o === 'visite').length).toBe(1)
  await $.command.run({ command: 'visite', args: '' } as never)
  expect(vu.ouverts.filter(o => o === 'visite').length).toBe(2)
})

test('sans écran pour la montrer, elle attend la prochaine séance', async ($, on) => {
  const vu = moteur(on, false)
  await $.session.start(demarrer)
  expect(vu.garde).toBe(undefined)
})

test('elle avance, recule, pose une phrase sans l’envoyer, et retient sa place', async ($, on) => {
  const vu = moteur(on)
  await $.session.start(demarrer)
  const ui = await $.ui.mount(PANNEAU)
  await ui.press({ key: 'phrase-0' })
  expect(vu.brouillon.startsWith('Je veux un petit site')).toBe(true)
  await ui.press({ key: 'suite' })
  expect((await ui.findAll({ type: 'Text' })).map(t => t.text)).toContain('2 sur 6')
  await ui.press({ key: 'retour' })
  for (let i = 0; i < 6; i++) await ui.press({ key: 'suite' })
  expect((await ui.findAll({ type: 'Text' })).map(t => t.text)).toContain('C’est tout. À toi de jouer.')
  expect((vu.garde as { etape: number }).etape).toBe(6)
  await ui.unmount()
})

test('une place abîmée ramène au début', async ($, on) => {
  moteur(on, true, { etape: 'x', estVue: true })
  await $.session.start(demarrer)
  const ui = await $.ui.mount(PANNEAU)
  expect((await ui.findAll({ type: 'Text' })).map(t => t.text)).toContain('1 sur 6')
  await ui.unmount()
})
