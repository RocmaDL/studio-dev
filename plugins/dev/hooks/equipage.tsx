// L’équipage : un panneau à droite qui montre l’arbre des sous-agents
// comme un petit organigramme (dans l’esprit de Paperclip), et les tâches en cours.
import { atom, read, update } from 'claude-code'
import type { AgentInfo, EngineInterface, Register } from 'claude-code'

import type { Crew, Snapshot, Task } from '../types'

const PANE = 'equipage'
const TITLE = 'Équipage'
const TICK_MS = 1500

// Changer le tag `shape` quand la forme d’une valeur change : l’ancienne est alors ignorée.
const snapshot = atom({ plugin: 'dev', key: 'snapshot' } as const, { crew: [], now: 0 }, { shape: 'snap-2' })
const tasks = atom({ plugin: 'dev', key: 'tasks' } as const, [], { shape: 'tasks-1' })

const LIVE: Crew['status'][] = ['running', 'pending', 'waiting']

// Lecture des agents
function toCrew(a: AgentInfo): Crew {
  return {
    id: a.id,
    parentId: a.parentId,
    type: a.type,
    description: a.description,
    label: ((a.label || a.description).split('\n')[0] ?? '').trim(),
    status: a.status,
    startTime: a.startTime,
    tokenCount: a.tokenCount,
    contextWindowSize: a.contextWindowSize,
    model: a.model,
  }
}

async function refresh($: EngineInterface): Promise<void> {
  const list: AgentInfo[] = await $.agent.list()
  const crew = list.map(toCrew)
  const now = await $.clock.now()
  const prev = await read($, snapshot)
  const isLive = crew.some(c => LIVE.includes(c.status))
  // Sans agent actif et sans changement, on n’écrit rien : pas de redessin inutile.
  if (!isLive && JSON.stringify(prev.crew) === JSON.stringify(crew)) return
  await update($, snapshot, () => ({ crew, now }))
}

// Listes de tâches
type PlanItem = { content?: string; status?: string }
type PlanInput = { items?: PlanItem[]; advance?: boolean; done?: number[]; start?: number }

function asStatus(s: unknown): Task['status'] {
  return s === 'completed' || s === 'in_progress' ? s : 'pending'
}

function applyPlan(list: Task[], input: PlanInput): Task[] {
  if (Array.isArray(input.items)) {
    return input.items.map((it, i) => ({ id: `plan-${i}`, label: String(it.content ?? ''), status: asStatus(it.status) }))
  }
  let next = list.map(q => ({ ...q }))
  if (input.advance) {
    const cur = next.find(q => q.status === 'in_progress')
    if (cur) cur.status = 'completed'
    const nxt = next.find(q => q.status === 'pending')
    if (nxt) nxt.status = 'in_progress'
  }
  for (const n of input.done ?? []) {
    const q = next[n - 1]
    if (q) q.status = 'completed'
  }
  if (typeof input.start === 'number' && next[input.start - 1]) {
    next = next.map(q => (q.status === 'in_progress' ? { ...q, status: 'pending' as const } : q))
    const q = next[input.start - 1]
    if (q) q.status = 'in_progress'
  }
  return next
}

// Dessin de l’organigramme
// Couleurs en variables CSS : le dessin suit le thème clair ou sombre de l’app.
// Contrastes mesurés : texte secondaire ≥ 6:1 sur les cartes, dans les deux thèmes.
const C = { bg: 'var(--bg)', card: 'var(--card)', cardLive: 'var(--card-live)', edge: 'var(--edge)', edgeLive: 'var(--edge-live)', line: 'var(--line)', text: 'var(--text)', textDone: 'var(--text-done)', sub: 'var(--sub)', faint: 'var(--faint)' }
const THEME = `<style>:root{--bg:#F4F3F1;--card:#FFFFFF;--card-live:#FFFFFF;--edge:#E4E1DD;--edge-live:#C9C5C0;--line:#CFCBC6;--text:#1F1F1F;--text-done:#3A3835;--sub:#5B5752;--faint:#5B5752}@media (prefers-color-scheme:dark){:root{--bg:#121212;--card:#1C1C1C;--card-live:#232323;--edge:#2A2A2A;--edge-live:#4A4A4A;--line:#3A3A3A;--text:#F2F2F2;--text-done:#D6D6D6;--sub:#B0B0B0;--faint:#A6A6A6}}</style>`
const STATUS: Record<Crew['status'], { color: string; word: string }> = {
  running: { color: '#F5B82E', word: 'au travail' },
  pending: { color: '#8E8E8E', word: 'se prépare' },
  waiting: { color: '#F5B82E', word: 'attend' },
  idle: { color: '#8E8E8E', word: 'au repos' },
  completed: { color: '#34C77B', word: 'terminé' },
  failed: { color: '#F0524F', word: 'en échec' },
  killed: { color: '#F0524F', word: 'arrêté' },
}
// Pastilles colorées, une teinte par type d’agent.
const TINTS = ['#FF4F7B', '#FF8A3D', '#F5C330', '#3DCB7A', '#3E8BFF', '#9B6BFF', '#22C3C9']

function tint(type: string): string {
  let h = 0
  for (const ch of type) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return TINTS[h % TINTS.length] ?? '#3E8BFF'
}

/** Petit pictogramme blanc dans la pastille, centré sur (x, y). */
function glyph(type: string, x: number, y: number): string {
  const s = `stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"`
  const t = type.split(':').pop() ?? type
  if (t === 'root') return `<path d="M${x} ${y - 6}v12M${x - 6} ${y}h12M${x - 4.2} ${y - 4.2}l8.4 8.4M${x + 4.2} ${y - 4.2}l-8.4 8.4" ${s}/>`
  if (/explore|search|lookup|fetch/i.test(t)) return `<circle cx="${x - 1.5}" cy="${y - 1.5}" r="4" ${s}/><path d="M${x + 1.5} ${y + 1.5}l3.5 3.5" ${s}/>`
  if (/plan|architect/i.test(t)) return `<path d="M${x - 6} ${y - 4}l4 -2 4 2 4 -2v10l-4 2 -4 -2 -4 2z M${x - 2} ${y - 6}v10 M${x + 2} ${y - 4}v10" ${s}/>`
  if (/review|check|verif/i.test(t)) return `<path d="M${x - 5} ${y}l3.5 3.5 6.5 -7" ${s}/>`
  if (/fork/i.test(t)) return `<circle cx="${x - 4}" cy="${y - 5}" r="1.6" ${s}/><circle cx="${x + 4}" cy="${y - 5}" r="1.6" ${s}/><circle cx="${x}" cy="${y + 5}" r="1.6" ${s}/><path d="M${x - 4} ${y - 3.4}v1.4a4 4 0 0 0 4 4v1.4M${x + 4} ${y - 3.4}v1.4a4 4 0 0 1 -4 4" ${s}/>`
  if (/test|qa|e2e/i.test(t)) return `<path d="M${x - 2.5} ${y - 6}v5l-4 7h13l-4 -7v-5M${x - 3.5} ${y - 6}h7" ${s}/>`
  if (/build|code|coder|impl|refactor/i.test(t)) return `<path d="M${x - 2} ${y - 5}l-4.5 5 4.5 5M${x + 2} ${y - 5}l4.5 5 -4.5 5" ${s}/>`
  return `<path d="M${x} ${y - 6}l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z" ${s}/>`
}

function esc(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Coupe un texte à `n` caractères environ, avec une ellipse. */
function cut(t: string, n: number): string {
  return t.length > n ? `${t.slice(0, Math.max(1, n - 1))}…` : t
}

function since(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
}

function shortModel(m?: string): string {
  if (!m) return ''
  const hit = m.match(/(opus|sonnet|haiku|fable)[-\s]?(\d+)?[-.]?(\d+)?/i)
  if (!hit) return m
  const name = (hit[1] ?? '').replace(/^./, ch => ch.toUpperCase())
  return [name, [hit[2], hit[3]].filter(Boolean).join('.')].filter(Boolean).join(' ')
}

type Row = { c: Crew | null; depth: number; parentRow: number }

/** Met l’arbre à plat, racine (Claude) en tête, enfants sous leur parent. */
function flatten(crew: Crew[]): Row[] {
  const ids = new Set(crew.map(c => c.id))
  const kids = (pid: string | undefined) =>
    crew.filter(c => (pid === undefined ? !c.parentId || !ids.has(c.parentId) : c.parentId === pid)).sort((a, b) => a.startTime - b.startTime)
  const rows: Row[] = [{ c: null, depth: 0, parentRow: -1 }]
  const walk = (pid: string | undefined, depth: number, parentRow: number) => {
    for (const c of kids(pid)) {
      rows.push({ c, depth, parentRow })
      walk(c.id, depth + 1, rows.length - 1)
    }
  }
  walk(undefined, 1, 0)
  return rows
}


/** Convertit les attributs fill/stroke en `var(--…)` vers un style CSS, seul endroit où les variables marchent. */
function cssify(svg: string): string {
  return svg.replace(/<[a-z]+\b[^>]*>/g, tag => {
    const parts: string[] = []
    const out = tag.replace(/\s(fill|stroke)="(var\(--[a-z-]+\))"/g, (_m, prop: string, value: string) => {
      parts.push(`${prop}:${value}`)
      return ''
    })
    return parts.length ? out.replace(/^(<[a-z]+)/, `$1 style="${parts.join(';')}"`) : out
  })
}

function orgChart(crew: Crew[], now: number, width: number): { svg: string; height: number } {
  const rows = flatten(crew)
  const pad = 12
  const indent = 26
  const gap = 10
  const tops: number[] = []
  const heights = rows.map(r => (r.c && LIVE.includes(r.c.status) && r.c.label && r.c.label !== r.c.description ? 70 : 54))
  let y = pad
  for (const h of heights) {
    tops.push(y)
    y += h + gap
  }
  const height = y - gap + pad
  let lines = ''
  let cards = ''
  rows.forEach((r, i) => {
    const x = pad + r.depth * indent
    const top = tops[i] ?? 0
    const h = heights[i] ?? 54
    const w = width - x - pad
    const chars = Math.max(8, Math.floor((w - 64) / 7))
    // Connecteur en équerre depuis la pastille du parent.
    if (r.parentRow >= 0) {
      const px = pad + (rows[r.parentRow]?.depth ?? 0) * indent + 26
      const py = (tops[r.parentRow] ?? 0) + 40
      const my = top + 27
      lines += `<path d="M${px} ${py}V${my - 8}a8 8 0 0 0 8 8H${x}" stroke="${C.line}" stroke-width="1.5" fill="none"/>`
    }
    const isRoot = r.c === null
    const live = !isRoot && r.c !== null && LIVE.includes(r.c.status)
    cards += `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="10" fill="${live ? C.cardLive : C.card}" stroke="${live ? C.edgeLive : C.edge}"/>`
    const color = isRoot ? '#E5734F' : tint(r.c?.type ?? '')
    cards += `<rect x="${x + 10}" y="${top + 13}" width="28" height="28" rx="8" fill="${color}"/>`
    cards += glyph(isRoot ? 'root' : (r.c?.type ?? ''), x + 24, top + 27)
    if (isRoot) {
      const working = crew.filter(c => LIVE.includes(c.status)).length
      cards += `<text x="${x + 48}" y="${top + 24}" font-size="13" font-weight="600" fill="${C.text}">Claude</text>`
      cards += `<text x="${x + 48}" y="${top + 41}" font-size="11" fill="${C.sub}">${working > 0 ? `${working} sous-agent${working > 1 ? 's' : ''} au travail` : 'Session principale'}</text>`
      return
    }
    const c = r.c as Crew
    const st = STATUS[c.status]
    // Point de statut sur le coin de la pastille ; il pulse tant que l’agent travaille.
    cards += `<circle cx="${x + 37}" cy="${top + 40}" r="4.5" fill="${st.color}" stroke="${live ? C.cardLive : C.card}" stroke-width="2">${live ? '<animate attributeName="opacity" values="1;0.35;1" dur="1.6s" repeatCount="indefinite"/>' : ''}</circle>`
    cards += `<text x="${x + 48}" y="${top + 24}" font-size="13" font-weight="600" fill="${live ? C.text : C.textDone}">${esc(cut(c.description || c.type, chars))}</text>`
    const meta = [c.type, shortModel(c.model), live ? since(now - c.startTime) : st.word].filter(Boolean).join(' · ')
    cards += `<text x="${x + 48}" y="${top + 41}" font-size="11" fill="${C.sub}">${esc(cut(meta, chars + 4))}</text>`
    if (h > 54) cards += `<text x="${x + 48}" y="${top + 58}" font-size="11" font-style="italic" fill="${C.faint}">${esc(cut(c.label, chars + 4))}</text>`
    // Fine jauge de contexte en bas de carte.
    if (live && c.contextWindowSize) {
      const share = Math.min(1, c.tokenCount / c.contextWindowSize)
      cards += `<rect x="${x + 10}" y="${top + h - 5}" width="${(w - 20) * share}" height="2" rx="1" fill="${share > 0.8 ? '#F0524F' : color}" opacity="0.8"/>`
    }
  })
  const svg = cssify(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="system-ui,-apple-system,'Segoe UI',sans-serif">${THEME}<rect width="${width}" height="${height}" rx="12" fill="${C.bg}"/>${lines}${cards}</svg>`)
  return { svg, height }
}

/** Le même arbre en texte, pour le terminal. */
function textTree(crew: Crew[]): string[] {
  const rows = flatten(crew)
  return rows.map(r => {
    if (!r.c) return 'Claude'
    const st = STATUS[r.c.status]
    return `${'  '.repeat(r.depth - 1)}└ ${r.c.description || r.c.type} · ${r.c.type} · ${st.word}`
  })
}

export async function demarrerEquipage($: EngineInterface, estOuvert: boolean): Promise<void> {
  await $.command.register({ name: 'equipage', description: 'Ouvrir le panneau Équipage (sous-agents et tâches)' }).catch(() => {})
  if (estOuvert) void $.ui.open({ id: PANE, title: TITLE })
  $.clock.every(TICK_MS, () => void refresh($).catch(() => {}))
}

/** Les listes de tâches : celle de l’app (update_plan), TodoWrite et TaskCreate/TaskUpdate. */
export async function suivreTaches($: EngineInterface, e: { tool: string }, ran: unknown): Promise<void> {
  const { tool } = e
  const input = e as unknown as Record<string, unknown>
  if (tool === 'mcp__ccd_turn__update_plan') {
    await update($, tasks, list => applyPlan(list, input as PlanInput))
    return
  }
  if (tool === 'TodoWrite') {
    const todos = (input.todos as { content: string; activeForm?: string; status: string }[] | undefined) ?? []
    await update($, tasks, () => todos.map((t, i) => ({ id: `todo-${i}`, label: t.status === 'in_progress' && t.activeForm ? t.activeForm : t.content, status: asStatus(t.status) })))
    return
  }
  if (tool === 'TaskCreate') {
    const res = (ran as { result?: { task?: { id?: string } } }).result
    const id = res?.task?.id ?? `task-${String(input.subject)}`
    await update($, tasks, (list): Task[] => [...list.filter(q => q.id !== id), { id, label: String(input.subject ?? ''), status: 'pending' }])
    return
  }
  if (tool === 'TaskUpdate') {
    const id = String(input.taskId)
    const status = input.status as string | undefined
    await update($, tasks, list =>
      status === 'deleted'
        ? list.filter(q => q.id !== id)
        : list.map(q => (q.id === id ? { ...q, label: typeof input.subject === 'string' ? input.subject : q.label, status: status ? asStatus(status) : q.status } : q)),
    )
    return
  }
}

export const equipage: Register = on => {
  on('command.run', { command: 'equipage' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Panneau Équipage ouvert.' }
  })

  on('agent.spawn', async ($, e, next) => {
    const out = await next(e)
    void refresh($).catch(() => {})
    return out
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Progress } = $.ui.resolve(e)
    const snap: Snapshot = await read($, snapshot)
    const list = await read($, tasks)
    // On garde tous les agents actifs et les 8 derniers terminés.
    const live = snap.crew.filter(c => LIVE.includes(c.status))
    const ended = snap.crew.filter(c => !LIVE.includes(c.status)).sort((a, b) => a.startTime - b.startTime).slice(-8)
    const shown = [...live, ...ended]
    const done = list.filter(t => t.status === 'completed').length
    const current = list.find(t => t.status === 'in_progress')

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column">
          <Text weight="semibold">{live.length > 0 ? `${live.length} sous-agent${live.length > 1 ? 's' : ''} au travail` : 'Aucun sous-agent actif'}</Text>
          {list.length > 0 && (
            <Text dimColor wrap="truncate">
              {done}/{list.length} · {current?.label ?? 'tâches'}
            </Text>
          )}
        </Box>
      )
    }

    const taskBlock = (
      <Box flexDirection="column" gap={0}>
        <Text weight="semibold">Tâches</Text>
        {list.length === 0 ? (
          <Text dimColor>Aucune tâche en cours.</Text>
        ) : (
          <Box flexDirection="column">
            <Progress label="Avancement" value={done} max={list.length} valueText={`${done} sur ${list.length}`} />
            {...list.map(t => (
              <Text color={t.status === 'in_progress' ? 'claude' : undefined} dimColor={t.status === 'completed'} strikethrough={t.status === 'completed'} weight={t.status === 'in_progress' ? 'semibold' : 'regular'} wrap="truncate">
                {t.status === 'completed' ? '✓' : t.status === 'in_progress' ? '›' : '·'} {t.label}
              </Text>
            ))}
          </Box>
        )}
      </Box>
    )

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const { Svg } = $.ui.resolve({ ...e, surface: e.surface })
      const width = Math.max(260, Math.min(720, e.props.bodyColumns * 8))
      const chart = orgChart(shown, snap.now, width)
      const alt = shown.length === 0 ? 'Claude, sans sous-agent pour le moment' : `Claude et ${shown.length} sous-agents : ${shown.map(c => `${c.description} (${STATUS[c.status].word})`).join(', ')}`
      return (
        <Box flexDirection="column" gap={2} width={e.props.bodyColumns}>
          <Box flexDirection="column" gap={1}>
            <Text weight="semibold">Sous-agents</Text>
            <Svg source={chart.svg} alt={alt} width={width} height={chart.height} isInteractive />
            {shown.length === 0 && <Text dimColor>Les sous-agents apparaîtront ici dès que j’en lance un.</Text>}
          </Box>
          {taskBlock}
        </Box>
      )
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Text weight="semibold">Sous-agents</Text>
        {...textTree(shown).map(line => <Text wrap="truncate">{line}</Text>)}
        {taskBlock}
      </Box>
    )
  })
}
