import { TileMap } from '../world/TileMap'
import { bfs } from '../world/pathfinding'
import { InputManager } from './InputManager'
import {
  type GameState,
  type PlayerState,
  type GhostState,
  type SuperSuckerState,
  type RocketModule,
  type Dust,
  type Direction,
  type Position,
  type ModuleType,
  MODULE_ORDER,
} from '../entities/types'
import { MOVE_DURATION, LAUNCHES_TO_WIN, SCORE, GRID_COLS, GRID_ROWS } from '../utils/constants'

function posKey(p: Position): string {
  return `${p.x},${p.y}`
}

const DIR_DELTA: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

export class GameEngine {
  map: TileMap
  state: GameState
  input: InputManager
  private launchTimer: number = 0
  private launchingPlayer: number = -1

  // UI callback
  onStateChange: (() => void) | null = null

  constructor() {
    this.map = new TileMap()
    this.input = new InputManager()
    this.state = this.createInitialState()
  }

  private createInitialState(): GameState {
    const modules = this.spawnModules()
    const dust = this.spawnDust()

    const p1: PlayerState = {
      pos: { ...this.map.p1Base },
      targetPos: { ...this.map.p1Base },
      moveProgress: 1,
      direction: 'right',
      carrying: null,
      deposited: [],
      launches: 0,
      score: 0,
      alive: true,
      respawnTimer: 0,
      basePos: { ...this.map.p1Base },
      playerIndex: 0,
    }

    const p2: PlayerState = {
      pos: { ...this.map.p2Base },
      targetPos: { ...this.map.p2Base },
      moveProgress: 1,
      direction: 'left',
      carrying: null,
      deposited: [],
      launches: 0,
      score: 0,
      alive: true,
      respawnTimer: 0,
      basePos: { ...this.map.p2Base },
      playerIndex: 1,
    }

    const ghosts: GhostState[] = [
      this.createGhost({ x: Math.floor(GRID_COLS / 2) - 2, y: Math.floor(GRID_ROWS / 2) - 3 }, 0),
      this.createGhost({ x: Math.floor(GRID_COLS / 2) + 2, y: Math.floor(GRID_ROWS / 2) + 3 }, Math.PI),
    ]

    const superSucker = this.createSuperSucker()

    return {
      status: 'menu',
      players: [p1, p2],
      ghosts,
      superSucker,
      modules,
      dust,
      time: 0,
      winner: null,
    }
  }

  private createGhost(pos: Position, phaseOffset: number): GhostState {
    // Make sure position is walkable
    const walkable = this.findNearestWalkable(pos)
    return {
      pos: { ...walkable },
      targetPos: { ...walkable },
      moveProgress: 1,
      direction: 'down',
      opacity: 0.5,
      phaseOffset,
      speed: 0.7 + Math.random() * 0.3,
    }
  }

  private createSuperSucker(): SuperSuckerState {
    const center = { x: Math.floor(GRID_COLS / 2), y: Math.floor(GRID_ROWS / 2) }
    const walkable = this.findNearestWalkable(center)
    return {
      pos: { ...walkable },
      targetPos: { ...walkable },
      moveProgress: 1,
      direction: 'right',
      carrying: null,
      path: [],
      visited: new Set(),
      searchStack: [],
    }
  }

  private findNearestWalkable(pos: Position): Position {
    if (this.map.isWalkable(pos.x, pos.y)) return pos
    // BFS outward
    for (let r = 1; r < 10; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (this.map.isWalkable(pos.x + dx, pos.y + dy)) {
            return { x: pos.x + dx, y: pos.y + dy }
          }
        }
      }
    }
    return pos
  }

  private spawnModules(): RocketModule[] {
    const floors = this.map.getFloorTiles().filter(
      p =>
        !(p.x === this.map.p1Base.x && p.y === this.map.p1Base.y) &&
        !(p.x === this.map.p2Base.x && p.y === this.map.p2Base.y)
    )

    const shuffled = [...floors].sort(() => Math.random() - 0.5)
    const modules: RocketModule[] = []

    MODULE_ORDER.forEach((type, i) => {
      // P1 module
      modules.push({
        type,
        condition: Math.random() > 0.4 ? 'new' : 'old',
        pos: { ...shuffled[i * 2] },
        collected: false,
        playerIndex: null,
      })
      // P2 module
      modules.push({
        type,
        condition: Math.random() > 0.4 ? 'new' : 'old',
        pos: { ...shuffled[i * 2 + 1] },
        collected: false,
        playerIndex: null,
      })
    })

    return modules
  }

  private spawnDust(): Dust[] {
    const floors = this.map.getFloorTiles().filter(
      p =>
        !(p.x === this.map.p1Base.x && p.y === this.map.p1Base.y) &&
        !(p.x === this.map.p2Base.x && p.y === this.map.p2Base.y)
    )

    // Spawn dust on ~15% of floor tiles
    return floors
      .filter(() => Math.random() < 0.15)
      .map(pos => ({ pos: { ...pos }, collected: false }))
  }

  startGame() {
    this.state = this.createInitialState()
    this.state.status = 'playing'
    this.notifyUI()
  }

  update(dt: number) {
    this.input.update()

    // Handle pause/unpause regardless of state
    if (this.state.status === 'paused') {
      if (this.input.isPausePressed()) {
        this.state.status = 'playing'
        this.notifyUI()
      }
      return
    }

    if (this.state.status !== 'playing' && this.state.status !== 'launching') return

    this.state.time += dt

    if (this.state.status === 'launching') {
      this.launchTimer -= dt
      if (this.launchTimer <= 0) {
        this.state.status = 'playing'
        // Check win
        const p = this.state.players[this.launchingPlayer]
        if (p.launches >= LAUNCHES_TO_WIN) {
          this.state.status = 'game-over'
          this.state.winner = this.launchingPlayer
          this.notifyUI()
          return
        }
        // Respawn modules for next round
        this.respawnModules()
      }
      this.notifyUI()
      return
    }

    // Handle pause
    if (this.input.isPausePressed()) {
      this.state.status = 'paused'
      this.notifyUI()
      return
    }

    // Update players
    for (const player of this.state.players) {
      this.updatePlayer(player, dt)
    }

    // Update ghosts
    for (const ghost of this.state.ghosts) {
      this.updateGhost(ghost, dt)
    }

    // Update super sucker
    this.updateSuperSucker(dt)

    // Check collisions
    this.checkCollisions()

    this.notifyUI()
  }

  private updatePlayer(player: PlayerState, dt: number) {
    if (!player.alive) {
      player.respawnTimer -= dt
      if (player.respawnTimer <= 0) {
        player.alive = true
        player.pos = { ...player.basePos }
        player.targetPos = { ...player.basePos }
        player.moveProgress = 1
      }
      return
    }

    // Move towards target
    if (player.moveProgress < 1) {
      player.moveProgress = Math.min(1, player.moveProgress + dt / MOVE_DURATION)
      if (player.moveProgress >= 1) {
        player.pos = { ...player.targetPos }
      }
      return // Can't change direction mid-move
    }

    // Check for action (pick up / drop)
    if (this.input.isActionPressed(player.playerIndex)) {
      this.handleAction(player)
    }

    // Read input
    const dir = this.input.getDirection(player.playerIndex)
    if (!dir) return

    player.direction = dir
    const delta = DIR_DELTA[dir]
    const targetX = player.pos.x + delta.x
    const targetY = player.pos.y + delta.y

    if (this.map.isWalkable(targetX, targetY)) {
      player.targetPos = { x: targetX, y: targetY }
      player.moveProgress = 0
    }
  }

  private handleAction(player: PlayerState) {
    if (player.carrying) {
      // Try to deposit at base
      if (this.map.isBase(player.pos.x, player.pos.y, player.playerIndex)) {
        const nextNeeded = MODULE_ORDER[player.deposited.length]
        if (player.carrying.type === nextNeeded) {
          const points = player.carrying.condition === 'new' ? SCORE.moduleNew : SCORE.moduleOld
          player.score += points
          player.deposited.push(player.carrying.type)
          player.carrying.collected = true
          player.carrying = null

          // Check if rocket is complete
          if (player.deposited.length === 4) {
            this.triggerLaunch(player)
          }
        }
      } else {
        // Drop on ground
        player.carrying.pos = { ...player.pos }
        player.carrying.collected = false
        player.carrying.playerIndex = null
        player.carrying = null
      }
    } else {
      // Try to pick up
      const module = this.state.modules.find(
        m => !m.collected && m.pos.x === player.pos.x && m.pos.y === player.pos.y
      )
      if (module) {
        // Only pick up the next needed module type
        const nextNeeded = MODULE_ORDER[player.deposited.length]
        if (module.type === nextNeeded) {
          module.collected = true
          module.playerIndex = player.playerIndex
          player.carrying = module
        }
      }
    }
  }

  private triggerLaunch(player: PlayerState) {
    player.launches++
    player.score += SCORE.launch
    player.deposited = []
    this.state.status = 'launching'
    this.launchTimer = 2000 // 2 second launch animation
    this.launchingPlayer = player.playerIndex
  }

  private respawnModules() {
    // Clear old modules
    this.state.modules = this.spawnModules()
    // Also respawn some dust
    const newDust = this.spawnDust()
    this.state.dust = [
      ...this.state.dust.filter(d => !d.collected),
      ...newDust,
    ]
  }

  private updateGhost(ghost: GhostState, dt: number) {
    // Update opacity oscillation
    ghost.opacity = 0.15 + 0.85 * Math.abs(Math.sin(this.state.time / 2000 + ghost.phaseOffset))

    // Move
    if (ghost.moveProgress < 1) {
      ghost.moveProgress = Math.min(1, ghost.moveProgress + (dt / MOVE_DURATION) * ghost.speed)
      if (ghost.moveProgress >= 1) {
        ghost.pos = { ...ghost.targetPos }
      }
      return
    }

    // Random movement
    const neighbors = this.map.getNeighbors(ghost.pos)
    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)]
      ghost.targetPos = next
      ghost.moveProgress = 0
      ghost.direction = this.getDirection(ghost.pos, next)
    }
  }

  private updateSuperSucker(dt: number) {
    const ss = this.state.superSucker

    // Move towards target
    if (ss.moveProgress < 1) {
      ss.moveProgress = Math.min(1, ss.moveProgress + (dt / MOVE_DURATION) * 0.6)
      if (ss.moveProgress >= 1) {
        ss.pos = { ...ss.targetPos }
        // Check for dust at current position
        const dust = this.state.dust.find(
          d => !d.collected && d.pos.x === ss.pos.x && d.pos.y === ss.pos.y
        )
        if (dust) {
          dust.collected = true
          // Reset search after collecting
          ss.visited.clear()
          ss.searchStack = []
          ss.path = []
        }

        // Maybe drop a carried item
        if (ss.carrying && Math.random() < 0.08) {
          ss.carrying.pos = { ...ss.pos }
          ss.carrying.collected = false
          ss.carrying.playerIndex = null
          ss.carrying = null
        }
      }
      return
    }

    // Find next target: nearest uncollected dust
    const nearestDust = this.state.dust
      .filter(d => !d.collected)
      .sort(
        (a, b) =>
          Math.abs(a.pos.x - ss.pos.x) + Math.abs(a.pos.y - ss.pos.y) -
          (Math.abs(b.pos.x - ss.pos.x) + Math.abs(b.pos.y - ss.pos.y))
      )[0]

    if (nearestDust && ss.path.length === 0) {
      ss.path = bfs(this.map, ss.pos, nearestDust.pos)
    }

    if (ss.path.length > 0) {
      const next = ss.path.shift()!
      ss.targetPos = next
      ss.moveProgress = 0
      ss.direction = this.getDirection(ss.pos, next)
    } else {
      // Wander randomly
      const neighbors = this.map.getNeighbors(ss.pos)
      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)]
        ss.targetPos = next
        ss.moveProgress = 0
        ss.direction = this.getDirection(ss.pos, next)
      }
    }
  }

  private getDirection(from: Position, to: Position): Direction {
    const dx = to.x - from.x
    const dy = to.y - from.y
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'right' : 'left'
    }
    return dy > 0 ? 'down' : 'up'
  }

  private checkCollisions() {
    for (const player of this.state.players) {
      if (!player.alive) continue

      const px = player.moveProgress >= 1 ? player.pos.x : player.targetPos.x
      const py = player.moveProgress >= 1 ? player.pos.y : player.targetPos.y

      // Player vs Ghost
      for (const ghost of this.state.ghosts) {
        if (ghost.opacity < 0.35) continue // Ghost is passable
        const gx = ghost.moveProgress >= 1 ? ghost.pos.x : ghost.targetPos.x
        const gy = ghost.moveProgress >= 1 ? ghost.pos.y : ghost.targetPos.y
        if (px === gx && py === gy) {
          this.killPlayer(player)
          break
        }
      }

      if (!player.alive) continue

      // Player vs SuperSucker
      const ss = this.state.superSucker
      const sx = ss.moveProgress >= 1 ? ss.pos.x : ss.targetPos.x
      const sy = ss.moveProgress >= 1 ? ss.pos.y : ss.targetPos.y
      if (px === sx && py === sy && player.carrying) {
        // SuperSucker steals the carried item
        if (!ss.carrying) {
          ss.carrying = player.carrying
          player.carrying = null
          player.score += SCORE.superSuckerSteal // Actually this is negative in original? Let's just steal
        }
      }

      // Auto-collect dust
      const dust = this.state.dust.find(
        d => !d.collected && d.pos.x === px && d.pos.y === py
      )
      if (dust) {
        dust.collected = true
        player.score += SCORE.dustCollect
      }

      // Auto-pick up modules on walk-over (if not carrying)
      if (!player.carrying) {
        const module = this.state.modules.find(
          m => !m.collected && m.pos.x === px && m.pos.y === py
        )
        if (module) {
          const nextNeeded = MODULE_ORDER[player.deposited.length]
          if (module.type === nextNeeded) {
            module.collected = true
            module.playerIndex = player.playerIndex
            player.carrying = module
          }
        }
      }

      // Auto-deposit at base
      if (player.carrying && this.map.isBase(px, py, player.playerIndex)) {
        const nextNeeded = MODULE_ORDER[player.deposited.length]
        if (player.carrying.type === nextNeeded) {
          const points = player.carrying.condition === 'new' ? SCORE.moduleNew : SCORE.moduleOld
          player.score += points
          player.deposited.push(player.carrying.type)
          player.carrying.collected = true
          player.carrying = null

          if (player.deposited.length === 4) {
            this.triggerLaunch(player)
          }
        }
      }
    }
  }

  private killPlayer(player: PlayerState) {
    player.alive = false
    player.respawnTimer = 1500
    player.score += SCORE.ghostKill
    if (player.carrying) {
      player.carrying.pos = { ...player.pos }
      player.carrying.collected = false
      player.carrying.playerIndex = null
      player.carrying = null
    }
  }

  togglePause() {
    if (this.state.status === 'paused') {
      this.state.status = 'playing'
    } else if (this.state.status === 'playing') {
      this.state.status = 'paused'
    }
    this.notifyUI()
  }

  private notifyUI() {
    this.onStateChange?.()
  }

  destroy() {
    this.input.destroy()
  }
}
