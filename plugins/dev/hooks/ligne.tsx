// La ligne de projet : un bandeau au-dessus du message, en plan de métro. Les étapes sont détectées depuis les fichiers
// du dossier ; `.claude/etapes.json` permet de corriger à la main.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, FsEntry, Register } from 'claude-code'

import type { Line, StepState } from '../types'

type Step = {
  id: string
  short: string
  title: string
  isOptional?: boolean
  /** Noms de fichiers ou dossiers (racine, docs/…) qui prouvent l’étape. */
  names: RegExp
}

const STEPS: Step[] = [
  { id: 'brief', short: 'Brief', title: 'Brief du projet', names: /brief/i },
  { id: 'prd', short: 'PRD', title: 'PRD et brainstorming', names: /(^|[^a-z])prd|cahier[-_ ]des[-_ ]charges|specs?([^a-z]|$)|brainstorm/i },
  { id: 'marche', short: 'Marché', title: 'Viabilité et marché (facultatif)', isOptional: true, names: /march[eé]|market|viabilit|concurren|oc[eé]an|swot|positionnement/i },
  { id: 'ux', short: 'UX', title: 'Design system et maquettes', names: /design|maquette|mockup|wireframe|figma|(^|[^a-z])ux([^a-z]|$)/i },
  { id: 'flow', short: 'Parcours', title: 'User flow : comment atteindre chaque fonction', names: /flow|parcours|journey/i },
  { id: 'tech', short: 'Tech', title: 'Choix techniques et ADR', names: /(^|[^a-z])adrs?([^a-z]|$)|architecture|stack|choix[-_ ]tech/i },
  { id: 'tests', short: 'Tests', title: 'Tests d’abord (TDD)', names: /^(tests?|__tests__|spec|e2e|cypress|playwright)$|^tests?\.md$|\.(test|spec)\.[a-z]+$|^(vitest|jest|playwright)\.config/i },
  { id: 'deploy', short: 'Déploiement', title: 'Déploiement, installation, hébergement', names: /^dockerfile$|docker-compose|^vercel\.json$|^netlify\.toml$|^fly\.toml$|^render\.yaml$|^workflows$|d[eé]ploi|deploy|h[eé]bergement|^infra$/i },
  { id: 'plan', short: 'Plan', title: 'Plan d’implémentation', names: /(^|[^a-z])plan([^a-z]|$)|implementation|impl[eé]mentation|roadmap/i },
  { id: 'code', short: 'Code', title: 'Développement', names: /^(src|app|lib|cmd|pkg|packages|components|pages)$|^livraison\.md$/i },
]

const DOC_DIRS = ['docs', 'doc', 'documentation', 'design', 'specs', '.github', 'adr', 'docs/adr', 'docs/decisions', 'tests', 'test', 'src']
const MANUAL = '.claude/etapes.json'

const line = atom({ plugin: 'dev', key: 'line' } as const, { cwd: '', isProject: false, states: {}, evidence: {} }, { shape: 'line-1' })
const isHidden = atom({ plugin: 'dev', key: 'isHidden' } as const, false, { shape: 'hidden-1' })

type Marks = { done?: string[]; skipped?: string[]; current?: string }
/** `.claude/etapes.json` : corrections du projet, celles de chaque fonctionnalité, et la fonctionnalité suivie. */
type Manual = Marks & { feature?: string; features?: Record<string, Marks> }

const FEATURES = 'docs/features'

async function listSafe($: EngineInterface, path: string): Promise<FsEntry[]> {
  try {
    return await $.fs.list(path)
  } catch {
    return []
  }
}

async function readManual($: EngineInterface, cwd: string): Promise<Manual> {
  try {
    const raw = JSON.parse(await $.fs.read(`${cwd}/${MANUAL}`)) as Manual
    return raw && typeof raw === 'object' ? raw : {}
  } catch {
    return {}
  }
}

/** La fonctionnalité suivie : celle choisie à la main, sinon le dossier de `docs/features` modifié en dernier, s’il n’est pas livré. */
async function activeFeature($: EngineInterface, cwd: string, manual: Manual): Promise<string | undefined> {
  if (manual.feature !== undefined) return manual.feature || undefined
  let best: { name: string; at: number } | undefined
  for (const e of await listSafe($, `${cwd}/${FEATURES}`)) {
    if (e.kind !== 'dir') continue
    const inside = await listSafe($, `${cwd}/${FEATURES}/${e.name}`)
    if (inside.length === 0 || inside.some(f => /^livraison\.md$/i.test(f.name))) continue
    const at = Math.max(0, ...inside.map(f => f.mtimeMs))
    if (!best || at > best.at) best = { name: e.name, at }
  }
  return best?.name
}

/** Lit le dossier et en déduit l’état de chaque étape, du projet ou de la fonctionnalité en cours. */
async function scan($: EngineInterface): Promise<Line> {
  const cwd = await $.session.cwd()
  const manual = await readManual($, cwd)
  const feature = await activeFeature($, cwd, manual)
  const found: Record<string, string> = {}
  const seen: { path: string; name: string }[] = []
  if (feature) {
    const base = `${FEATURES}/${feature}`
    for (const e of await listSafe($, `${cwd}/${base}`)) seen.push({ path: `${base}/${e.name}`, name: e.name })
    for (const step of STEPS) {
      const hit = seen.find(x => step.names.test(x.name) && (step.id !== 'code' || /livraison/i.test(x.name)))
      if (hit) found[step.id] = hit.path
    }
  } else {
    for (const e of await listSafe($, cwd)) seen.push({ path: e.name, name: e.name })
    for (const dir of DOC_DIRS) {
      for (const e of await listSafe($, `${cwd}/${dir}`)) seen.push({ path: `${dir}/${e.name}`, name: e.name })
    }
    // Un dossier de code vide ne compte pas : seuls ceux dont on a listé un fichier comptent.
    const nonEmpty = new Set(seen.filter(x => x.path.includes('/')).map(x => x.path.split('/')[0]))
    for (const step of STEPS) {
      const hit = seen.find(x => step.names.test(x.name) && (step.id !== 'code' || nonEmpty.has(x.name)))
      if (hit) found[step.id] = hit.path
    }
    // Le code compte aussi s’il y a un manifeste de projet et des fichiers sources à la racine.
    if (!found.code && seen.some(x => /^(package\.json|pyproject\.toml|cargo\.toml|go\.mod|composer\.json)$/i.test(x.name)) && seen.some(x => /\.(ts|tsx|js|py|rs|go|php)$/.test(x.name))) {
      found.code = 'fichiers sources'
    }
  }

  const marks: Marks = feature ? (manual.features?.[feature] ?? {}) : manual
  for (const id of marks.done ?? []) found[id] = 'manuel'
  const forcedSkip = new Set(marks.skipped ?? [])

  const doneIdx = STEPS.map((x, i) => (found[x.id] && !forcedSkip.has(x.id) ? i : -1)).filter(i => i >= 0)
  const last = doneIdx.length ? Math.max(...doneIdx) : -1
  const states: Record<string, StepState> = {}
  STEPS.forEach((x, i) => {
    if (forcedSkip.has(x.id)) states[x.id] = 'skipped'
    else if (found[x.id]) states[x.id] = 'done'
    else if (i < last) states[x.id] = 'skipped'
    else states[x.id] = 'todo'
  })
  // Étape en cours : celle forcée à la main, sinon la suivante après la dernière faite.
  // En mode projet, le code une fois commencé reste « en cours ».
  const forced = marks.current && STEPS.some(x => x.id === marks.current) ? marks.current : undefined
  if (forced) states[forced] = 'current'
  else if (!feature && states.code === 'done') states.code = 'current'
  else {
    const next = STEPS.find((x, i) => i > last && states[x.id] === 'todo')
    if (next && (last >= 0 || feature)) states[next.id] = 'current'
  }
  return { cwd, feature, isProject: doneIdx.length > 0 || forced !== undefined || feature !== undefined, states, evidence: found }
}

async function refresh($: EngineInterface): Promise<void> {
  const next = await scan($)
  const prev = await read($, line)
  if (JSON.stringify(prev) !== JSON.stringify(next)) await update($, line, () => next)
}

async function setManual($: EngineInterface, id: string, verb: string): Promise<string> {
  const cwd = await $.session.cwd()
  const m = await readManual($, cwd)
  const save = async (out: Manual) => {
    await $.fs.write(`${cwd}/${MANUAL}`, JSON.stringify(out, null, 2) + '\n')
    await refresh($)
  }
  // `/etape fonctionnalite <nom>` suit une fonctionnalité ; `/etape projet` revient au projet ; `/etape auto` laisse choisir.
  if (id === 'fonctionnalite' || id === 'feature') {
    await save({ ...m, feature: verb })
    return `Ligne suivie : fonctionnalité « ${verb} » (dossier ${FEATURES}/${verb}).`
  }
  if (id === 'projet') {
    await save({ ...m, feature: '' })
    return 'Ligne suivie : le projet.'
  }
  const step = STEPS.find(x => x.id === id || x.short.toLowerCase() === id.toLowerCase())
  if (!step) return `Étape inconnue : « ${id} ». Étapes : ${STEPS.map(x => x.id).join(', ')}.`
  const feature = await activeFeature($, cwd, m)
  const marks: Marks = feature ? (m.features?.[feature] ?? {}) : m
  const done = new Set(marks.done ?? [])
  const skipped = new Set(marks.skipped ?? [])
  let current = marks.current
  done.delete(step.id)
  skipped.delete(step.id)
  if (current === step.id) current = undefined
  if (verb === 'fait') done.add(step.id)
  else if (verb === 'saute') skipped.add(step.id)
  else if (verb === 'encours') current = step.id
  else if (verb !== 'auto') return 'Action inconnue. Utilise : fait, saute, encours ou auto.'
  const next: Marks = { done: [...done], skipped: [...skipped], ...(current ? { current } : {}) }
  if (feature) await save({ ...m, features: { ...(m.features ?? {}), [feature]: next } })
  else {
    const { feature: f, features } = m
    await save({ ...next, ...(f !== undefined ? { feature: f } : {}), ...(features ? { features } : {}) })
  }
  const where = feature ? ` (fonctionnalité « ${feature} »)` : ''
  return `${step.short}${where} : ${verb === 'auto' ? 'retour à la détection automatique' : verb === 'fait' ? 'marquée faite' : verb === 'saute' ? 'marquée sautée' : 'marquée en cours'}.`
}

// Dessin
// Couleurs en variables CSS : le dessin suit le thème clair ou sombre de l’app.
// Contrastes mesurés : texte ≥ 5:1 sur le fond du bandeau, dans les deux thèmes.
const INK = { done: 'var(--accent)', line: 'var(--accent)', todo: 'var(--todo)', text: 'var(--text)', current: 'var(--accent)', dot: 'var(--dot)' }
const THEME = `<style>:root{--accent:#A8432A;--todo:#8F8983;--text:#55504B;--dot:#FFFFFF}@media (prefers-color-scheme:dark){:root{--accent:#F08E6C;--todo:#8A847E;--text:#C9C4BE;--dot:#262626}}</style>`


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

function metroSvg(l: Line, width: number): string {
  const n = STEPS.length
  const padX = 34
  const step = (width - padX * 2) / (n - 1)
  const y = 20
  const x = (i: number) => padX + i * step
  let segs = ''
  for (let i = 0; i < n - 1; i++) {
    const a = l.states[STEPS[i]?.id ?? ''] ?? 'todo'
    const b = l.states[STEPS[i + 1]?.id ?? ''] ?? 'todo'
    const reached = (a === 'done' || a === 'skipped' || a === 'current') && b !== 'todo'
    const dashed = a === 'skipped' || b === 'skipped'
    const color = reached ? INK.line : INK.todo
    segs += `<line x1="${x(i)}" y1="${y}" x2="${x(i + 1)}" y2="${y}" stroke="${color}" stroke-width="${reached ? 5 : 3}" stroke-linecap="round"${dashed ? ' stroke-dasharray="2 6"' : ''}/>`
  }
  let dots = ''
  STEPS.forEach((s, i) => {
    const st = l.states[s.id] ?? 'todo'
    const cx = x(i)
    const r = s.isOptional ? 5 : 7
    if (st === 'done') dots += `<circle cx="${cx}" cy="${y}" r="${r}" fill="${INK.done}" stroke="${INK.dot}" stroke-width="2.5"/>`
    else if (st === 'current')
      dots += `<circle cx="${cx}" cy="${y}" r="${r + 5}" fill="none" stroke="${INK.current}" stroke-width="2" opacity="0.35"><animate attributeName="r" values="${r + 3};${r + 8};${r + 3}" dur="2.4s" repeatCount="indefinite"/></circle><circle cx="${cx}" cy="${y}" r="${r}" fill="${INK.dot}" stroke="${INK.current}" stroke-width="4"/>`
    else if (st === 'skipped') dots += `<circle cx="${cx}" cy="${y}" r="7" fill="${INK.dot}" stroke="${INK.todo}" stroke-width="2" stroke-dasharray="3 3"/>`
    else dots += `<circle cx="${cx}" cy="${y}" r="${r - 1}" fill="${INK.dot}" stroke="${INK.todo}" stroke-width="2.5"/>`
    const weight = st === 'current' ? 700 : 500
    const fill = st === 'current' || st === 'done' ? INK.done : INK.text
    const deco = st === 'skipped' ? ' text-decoration="line-through"' : ''
    dots += `<text x="${cx}" y="${y + 26}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="12" font-weight="${weight}" fill="${fill}"${deco}${s.isOptional ? ' font-style="italic"' : ''}>${s.short}</text>`
  })
  return cssify(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="56" viewBox="0 0 ${width} 56">${THEME}${segs}${dots}</svg>`)
}

function metroText(l: Line): string {
  return STEPS.map((s, i) => {
    const st = l.states[s.id] ?? 'todo'
    const dot = st === 'done' ? '●' : st === 'current' ? '◉' : st === 'skipped' ? '◌' : '○'
    const next = STEPS[i + 1]
    if (!next) return dot
    const nst = l.states[next.id] ?? 'todo'
    const link = st === 'skipped' || nst === 'skipped' ? '┄' : nst === 'todo' ? '─' : '━'
    return dot + link
  }).join('')
}

function summary(l: Line): string {
  const cur = STEPS.find(s => l.states[s.id] === 'current')
  const skipped = STEPS.filter(s => l.states[s.id] === 'skipped')
  const done = STEPS.filter(s => l.states[s.id] === 'done').length
  const scope = l.feature ? `Fonctionnalité « ${l.feature} »` : 'Projet'
  const parts = [scope, cur ? `en cours : ${cur.title}` : 'aucune étape en cours', `${done}/${STEPS.length} faites`]
  if (skipped.length) parts.push(`sautées : ${skipped.map(s => s.short).join(', ')}`)
  return parts.join(' · ')
}

/** Une commande déjà prise par une autre extension reste à elle : le panneau s’affiche quand même. */
export async function demarrerLigne($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'etape', description: 'Ligne de projet : /etape <étape> fait|saute|encours|auto' }).catch(() => {})
  await $.command.register({ name: 'etapes', description: 'Afficher ou masquer la ligne de projet' }).catch(() => {})
  await refresh($)
}

/** Les fichiers changent pendant le travail : on relit après chaque écriture et à la fin du tour. */
export function suivreLigne($: EngineInterface): void {
  void refresh($).catch(() => {})
}

export const ligne: Register = on => {
  on('command.run', { command: 'etape' }, async ($, e) => {
    const [id, verb = ''] = e.args.trim().split(/\s+/)
    if (!id || (!verb && !/^projet$/i.test(id))) {
      return { text: `Usage : /etape <étape> fait|saute|encours|auto, /etape fonctionnalite <nom>, /etape projet\nÉtapes : ${STEPS.map(s => `${s.id} (${s.title})`).join(', ')}` }
    }
    const plain = (w: string) => w.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    return { text: await setManual($, plain(id), plain(verb)) }
  })

  on('command.run', { command: 'etapes' }, async $ => {
    await update($, isHidden, h => !h)
    await refresh($)
    const l = await read($, line)
    const hidden = await read($, isHidden)
    const rows = STEPS.map(s => `${l.states[s.id] ?? 'todo'} · ${s.title}${l.evidence[s.id] ? ` (${l.evidence[s.id]})` : ''}`)
    return { text: `${hidden ? 'Bandeau masqué.' : 'Bandeau affiché.'}\n${summary(l)}\n${rows.join('\n')}` }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const l = await read($, line)
    if (e.props.hasSurvey || !l.isProject || (await read($, isHidden))) return next(e)
    const ui = $.ui.resolve(e)
    const { Box, Text } = ui
    if (e.props.isCollapsed || e.props.maxRows < 3) {
      return (
        <Box>
          <Text dimColor wrap="truncate">
            🚇 {metroText(l)} {summary(l)}
          </Text>
        </Box>
      )
    }
    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const { Svg } = $.ui.resolve({ ...e, surface: e.surface })
      const width = Math.max(420, Math.min(1000, e.props.bodyColumns * 8))
      return (
        <Box flexDirection="column">
          <Svg source={metroSvg(l, width)} alt={summary(l)} isInteractive />
          <Text wrap="truncate">
            {summary(l)}
          </Text>
        </Box>
      )
    }
    return (
      <Box flexDirection="column">
        <Text>{metroText(l)}</Text>
        <Text dimColor wrap="truncate">
          {summary(l)}
        </Text>
      </Box>
    )
  })
}
