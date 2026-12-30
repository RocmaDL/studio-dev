// La visite guidée : une chose à la fois, à faire pour de vrai. Elle s’ouvre seule une
// première fois, retient où on en est, et revient avec `/visite`.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Visite } from '../types'

const PANNEAU = 'visite'
const TITRE = 'Visite guidée'

const visite = atom({ plugin: 'dev', key: 'visite' } as const, { etape: 0 }, { shape: 'visite-1' })

export type Etape = {
  id: string
  titre: string
  texte: string
  /** Des phrases prêtes : un clic les pose dans la zone de message, sans les envoyer. */
  phrases?: readonly string[]
}

export const ETAPES: readonly Etape[] = [
  {
    id: 'parler',
    titre: 'Dis-le comme ça vient',
    texte: 'Pas besoin d’un bon prompt. Une phrase en désordre suffit, même dictée : Claude complète, choisit la technique et te montre ses choix. Clique sur un exemple, change-le, envoie.',
    phrases: ['Je veux un petit site pour que mes clients réservent un créneau', 'Fais-moi un jeu où un chat vole des poissons', 'Ça plante quand je clique sur Enregistrer, trouve pourquoi'],
  },
  {
    id: 'profil',
    titre: 'Fais connaissance',
    texte: 'Claude regarde ce qui est prêt sur ton ordinateur, installe ce qui manque et te pose trois questions. Il s’en souviendra dans tous tes projets.',
    phrases: ['Aide-moi à démarrer'],
  },
  {
    id: 'autonomie',
    titre: 'Laisse Claude avancer',
    texte: 'Sous la zone de message, le mode règle son autonomie. Garde ou choisis « Auto » : il travaille d’une traite, au lieu de demander à chaque geste. Le studio te demande encore avant de supprimer, publier ou toucher à la production.',
  },
  {
    id: 'cartes',
    titre: 'Apprends en passant',
    texte: '🧭 explique un choix technique, 💡 une notion. Deux phrases, jamais d’exercice. Tu les retrouves toutes avec /carnet. Trop ou pas assez ? Dis-le, ou change la quantité dans les options du plugin.',
    phrases: ['Explique-moi plus souvent tes choix'],
  },
  {
    id: 'projet',
    titre: 'Un dossier par projet',
    texte: 'Ouvre Claude dans le dossier du projet. Il y range ses décisions, les pièges rencontrés et la prochaine étape : demain, il reprend où vous en étiez.',
    phrases: ['Où en est ce projet, et quelle est la suite ?'],
  },
  {
    id: 'marche',
    titre: 'Une idée vaut-elle le coup ?',
    texte: 'Avant d’y passer un mois, fais-la passer devant un jury sans pitié : qui paierait, qui le fait déjà, quoi tester pour moins de 50 €. Aucun mot de marketing à connaître.',
    phrases: ['J’ai une idée de SaaS, dis-moi franchement si elle vaut le coup'],
  },
]

const borne = (n: number) => Math.max(0, Math.min(ETAPES.length, Math.trunc(n) || 0))

type Gardee = { etape?: unknown; estVue?: unknown } | undefined

async function gardee($: EngineInterface): Promise<Gardee> {
  return (await $.store.get('visite').catch(() => undefined)) as Gardee
}

async function aller($: EngineInterface, etape: number): Promise<void> {
  await update($, visite, () => ({ etape: borne(etape) }))
  await $.store.set('visite', { etape: borne(etape), estVue: true }).catch(() => undefined)
}

/** Une seule ouverture sans être demandée, et seulement là où un panneau s’affiche vraiment. */
export async function demarrerVisite($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'visite', description: 'Visite guidée de Studio Dev, une chose à la fois' }).catch(() => {})
  const lue = await gardee($)
  const etape = borne(Number(lue?.etape))
  await update($, visite, () => ({ etape }))
  if (lue?.estVue === true) return
  const { isPlaced } = await $.ui.open({ id: PANNEAU, title: TITRE }).catch(() => ({ isPlaced: false }))
  if (isPlaced) await aller($, etape)
}

export const visiteGuidee: Register = on => {
  on('command.run', { command: 'visite' }, async $ => {
    const { etape } = await read($, visite)
    // Finie, elle recommence ; interrompue, elle reprend.
    await aller($, etape >= ETAPES.length ? 0 : etape)
    await $.ui.open({ id: PANNEAU, title: TITRE })
    return { text: 'Visite guidée ouverte.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANNEAU }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const { etape } = (await read($, visite)) as Visite
    const vue = ETAPES[etape]
    if (!vue) {
      return (
        <Box flexDirection="column" gap={1}>
          <Text weight="semibold">C’est tout. À toi de jouer.</Text>
          <Text>Quand Claude se trompe, dis-le avec tes mots : il le note pour la prochaine fois. La visite revient avec /visite.</Text>
          <Box gap={1}>
            <Button key="recommencer" onPress={() => void aller($, 0)}>Recommencer</Button>
          </Box>
        </Box>
      )
    }
    return (
      <Box flexDirection="column" gap={1}>
        {/* En tête : dans un terminal bas, la fin du panneau est coupée. */}
        <Box gap={1}>
          <Text dimColor>{`${etape + 1} sur ${ETAPES.length}`}</Text>
          {etape > 0 && <Button key="retour" onPress={() => void aller($, etape - 1)}>Retour</Button>}
          <Button key="suite" variant="primary" onPress={() => void aller($, etape + 1)}>{etape + 1 === ETAPES.length ? 'Terminer' : 'Suivant'}</Button>
        </Box>
        <Text weight="semibold">{vue.titre}</Text>
        <Text>{vue.texte}</Text>
        {...(vue.phrases ?? []).map((phrase, i) => (
          <Button key={`phrase-${i}`} onPress={() => void $.prompt.fill({ text: phrase }).catch(() => undefined)}>{phrase}</Button>
        ))}
      </Box>
    )
  })
}
