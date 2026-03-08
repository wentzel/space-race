export interface Position {
  x: number
  y: number
}

export type Direction = 'up' | 'down' | 'left' | 'right'

export type ModuleType = 'nozzle' | 'engine' | 'fuselage' | 'nosecone'
export type ModuleCondition = 'new' | 'old'

export const MODULE_ORDER: ModuleType[] = ['nozzle', 'engine', 'fuselage', 'nosecone']

export interface RocketModule {
  type: ModuleType
  condition: ModuleCondition
  pos: Position
  collected: boolean
  playerIndex: number | null // null = on ground
}

export interface Dust {
  pos: Position
  collected: boolean
}

export interface PlayerState {
  pos: Position
  targetPos: Position
  moveProgress: number // 0..1
  direction: Direction
  carrying: RocketModule | null
  deposited: ModuleType[]
  launches: number
  score: number
  alive: boolean
  respawnTimer: number
  basePos: Position
  playerIndex: number
}

export interface GhostState {
  pos: Position
  targetPos: Position
  moveProgress: number
  direction: Direction
  opacity: number
  phaseOffset: number
  speed: number
}

export interface SuperSuckerState {
  pos: Position
  targetPos: Position
  moveProgress: number
  direction: Direction
  carrying: RocketModule | null
  path: Position[]
  visited: Set<string>
  searchStack: Position[]
}

export type GameStatus = 'menu' | 'playing' | 'paused' | 'launching' | 'game-over'

export interface GameState {
  status: GameStatus
  players: [PlayerState, PlayerState]
  ghosts: GhostState[]
  superSucker: SuperSuckerState
  modules: RocketModule[]
  dust: Dust[]
  time: number
  winner: number | null
}
