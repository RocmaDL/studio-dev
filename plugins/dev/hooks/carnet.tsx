// Le carnet : un panneau qui relit les notions et les choix rangés par les hooks.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Carnet, Carte } from '../types'

const PANNEAU = 'carnet'
const TITRE = 'Carnet'
const MONTREES = 30

const contenu = atom({ plugin: 'dev', key: 'carnet' } as const, { notions: [], choix: [] }, { shape: 'carnet-1' })

async function lire($: EngineInterface, chemin: string): Promise<string> {
  try {
    return await $.fs.read(chemin)
  } catch {
    return ''
  }
}

function notionsDans(texte: string): Carte[] {
  try {
    const lues = (JSON.parse(texte) as { notions?: Partial<Carte>[] }).notions
    if (!Array.isArray(lues)) return []
    return lues.filter(n => typeof n?.nom === 'string').map(n => ({ nom: String(n.nom), texte: String(n.texte ?? ''), date: String(n.date ?? ''), vues: Number(n.vues ?? 1) }))
  } catch {
    return []
  }
}

function choixDans(texte: string): Carte[] {
  return [...texte.matchAll(/^- (\S+) · \*\*(.+?)\*\*\s:\s(.+)$/gm)].map(m => ({ date: m[1] ?? '', nom: m[2] ?? '', texte: m[3] ?? '', vues: 1 }))
}

async function relire($: EngineInterface): Promise<Carnet> {
  const moi = (await $.env.get('STUDIO_DEV_DOSSIER')) || `${(await $.env.get('HOME')) || (await $.env.get('USERPROFILE'))}/.studio-dev`
  const projet = await $.session.cwd()
  const neuf = { notions: notionsDans(await lire($, `${moi}/notions.json`)), choix: choixDans(await lire($, `${projet}/.studio-dev/decisions.md`)) }
  if (JSON.stringify(await read($, contenu)) !== JSON.stringify(neuf)) await update($, contenu, () => neuf)
  return neuf
}

/** Les étoiles et les accents graves de Markdown ne se dessinent pas ici. */
const nu = (texte: string) => texte.replace(/[*`]/g, '')

export async function demarrerCarnet($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'carnet', description: 'Ouvrir le carnet : notions expliquées et choix techniques du projet' }).catch(() => {})
}

export const carnet: Register = on => {
  on('command.run', { command: 'carnet' }, async $ => {
    const { notions, choix } = await relire($)
    await $.ui.open({ id: PANNEAU, title: TITRE })
    return { text: `Carnet ouvert : ${notions.length} notion${notions.length > 1 ? 's' : ''}, ${choix.length} choix dans ce projet.` }
  })

  // Les cartes sont rangées en fin de réponse : on relit à la demande suivante.
  on('prompt.submit', async ($, e, next) => {
    void relire($).catch(() => {})
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANNEAU }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const { notions, choix } = await read($, contenu)
    const bloc = (titre: string, cartes: Carte[], vide: string) => (
      <Box flexDirection="column" gap={1}>
        <Text weight="semibold">{titre}</Text>
        {cartes.length === 0 && <Text dimColor>{vide}</Text>}
        {...cartes.slice(-MONTREES).reverse().map(c => (
          <Box flexDirection="column">
            <Text weight="semibold">{nu(c.nom)}</Text>
            <Text>{nu(c.texte)}</Text>
            <Text dimColor>{c.vues > 1 ? `${c.date}, vu ${c.vues} fois` : c.date}</Text>
          </Box>
        ))}
      </Box>
    )
    return (
      <Box flexDirection="column" gap={2}>
        {bloc('Choix de ce projet', choix, 'Les choix techniques apparaîtront ici, avec leur raison.')}
        {bloc('Notions', notions, 'Les notions expliquées au fil du travail apparaîtront ici.')}
      </Box>
    )
  })
}
