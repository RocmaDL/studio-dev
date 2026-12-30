// Contrat d’état du plugin « dev » : ce que les panneaux gardent pendant la séance.
export type StepState = 'done' | 'current' | 'skipped' | 'todo'

export type Line = {
  /** Dossier analysé ; vide tant que rien n’a été lu. */
  cwd: string
  /** La fonctionnalité suivie (dossier de docs/features), absente pour le projet entier. */
  feature?: string
  /** Faux quand le dossier ne ressemble à aucun projet : le bandeau se tait. */
  isProject: boolean
  states: Record<string, StepState>
  /** D’où vient chaque étape faite : le fichier repéré, ou « manuel ». */
  evidence: Record<string, string>
}

export type Crew = {
  id: string
  parentId?: string
  type: string
  description: string
  label: string
  status: 'pending' | 'running' | 'waiting' | 'idle' | 'completed' | 'failed' | 'killed'
  startTime: number
  tokenCount: number
  contextWindowSize?: number
  model?: string
}

export type Task = {
  id: string
  label: string
  status: 'pending' | 'in_progress' | 'completed'
}

export type Snapshot = { crew: Crew[]; now: number }

/** Une carte rangée par les hooks : une notion, ou un choix technique du projet. */
export type Carte = { nom: string; texte: string; date: string; vues: number }

export type Carnet = { notions: Carte[]; choix: Carte[] }

/** L’étape montrée ; égale au nombre d’étapes quand la visite est finie. */
export type Visite = { etape: number }

declare module 'claude-code' {
  interface PluginState {
    dev: {
      line: Shaped<Line>
      isHidden: Shaped<boolean>
      snapshot: Shaped<Snapshot>
      tasks: Shaped<Task[]>
      carnet: Shaped<Carnet>
      visite: Shaped<Visite>
    }
  }
}
