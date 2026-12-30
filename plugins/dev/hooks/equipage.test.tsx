import { expect, test } from 'claude-code/testing'
import type { AgentInfo, On } from 'claude-code'

const PANE = {
  plugin: 'dev',
  component: 'Pane',
  requestId: 'equipage',
  props: { title: 'Équipage', isFocused: false, bodyColumns: 48, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const agent = (id: string, extra: Partial<AgentInfo>): AgentInfo => ({
  id, description: 'tâche', type: 'Explore', status: 'running', kind: 'local_agent', taskStatus: 'running',
  label: '', startTime: 1000, cwd: '/', tokenCount: 20000, contextWindowSize: 200000, tokenSamples: [], hasRow: true, ...extra,
})

function engine(on: On) {
  on('session.cwd', () => ({ value: '/p' }))
  on('fs.list', () => ({ value: [] }))
  on('fs.read', () => {
    throw new Error('absent')
  })
  on('env.get', () => ({ value: '/moi' }))
  on('command.register', () => ({ value: { command: 'equipage' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('clock.every', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 61000 }))
  on('agent.list', () => ({
    value: [
      agent('a1', { description: 'Chercher les routes', label: 'Lit server.ts', model: 'claude-opus-5-5' }),
      agent('a2', { description: 'Sous-tâche', type: 'general-purpose', parentId: 'a1' }),
      agent('a3', { description: 'Ancien plan', type: 'Plan', status: 'completed', taskStatus: 'completed' }),
    ],
  }))
  on('agent.spawn', () => ({ model: 'x', agentId: 'a1' }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
}

test('l’organigramme et les tâches, sans points ni niveaux', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'mcp__ccd_turn__update_plan', items: [{ content: 'Explorer', status: 'in_progress' }, { content: 'Écrire', status: 'pending' }] } as never)
  await $.tool.call({ tool: 'mcp__ccd_turn__update_plan', advance: true } as never)
  await $.agent.spawn({ prompt: 'go', description: 'Chercher les routes' } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await ui.find({ type: 'Svg' })
  const source = String((svg?.props as { source?: string } | undefined)?.source ?? '')
  expect(source).toContain('Chercher les routes')
  expect(source).toContain('Sous-tâche')
  expect(source).toContain('Opus 5.5')
  expect(source).toContain('2 sous-agents au travail')
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts).toContain('✓ Explorer')
  expect(texts).toContain('› Écrire')
  expect(texts.some(t => /\bXP\b|niveau|quête/.test(t))).toBe(false)
  await ui.unmount()

  const term = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const lines = (await term.findAll({ type: 'Text' })).map(t => t.text)
  expect(lines).toContain('  └ Sous-tâche · general-purpose · au travail')
  await term.unmount()
})
