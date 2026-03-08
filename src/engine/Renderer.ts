import { TILE_SIZE, COLORS } from '../utils/constants'
import { TileMap } from '../world/TileMap'
import type { GameState, PlayerState, GhostState, SuperSuckerState, Position, Direction } from '../entities/types'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function screenPos(pos: Position, targetPos: Position, progress: number): { sx: number; sy: number } {
  const x = lerp(pos.x, targetPos.x, Math.min(1, progress))
  const y = lerp(pos.y, targetPos.y, Math.min(1, progress))
  return { sx: x * TILE_SIZE, sy: y * TILE_SIZE }
}

export class Renderer {
  private ctx: CanvasRenderingContext2D
  private map: TileMap

  constructor(ctx: CanvasRenderingContext2D, map: TileMap) {
    this.ctx = ctx
    this.map = map
  }

  render(state: GameState) {
    const ctx = this.ctx

    // Clear
    ctx.fillStyle = COLORS.background
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)

    this.drawTiles()
    this.drawDust(state)
    this.drawModules(state)
    this.drawSuperSucker(state.superSucker)
    this.drawGhosts(state.ghosts, state.time)
    this.drawPlayers(state)
    this.drawLaunchAnimation(state)
  }

  private drawTiles() {
    const map = this.map
    const ctx = this.ctx

    for (let r = 0; r < map.rows; r++) {
      for (let c = 0; c < map.cols; c++) {
        const tile = map.getTile(c, r)
        const x = c * TILE_SIZE
        const y = r * TILE_SIZE

        if (tile === 'wall') {
          // Draw wall with slight 3D effect
          ctx.fillStyle = COLORS.wall
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
          ctx.fillStyle = COLORS.wallHighlight
          ctx.fillRect(x, y, TILE_SIZE, 2)
          ctx.fillRect(x, y, 2, TILE_SIZE)
        } else if (tile === 'base_p1') {
          ctx.fillStyle = COLORS.baseP1
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
          // Draw base marker
          ctx.strokeStyle = COLORS.player1
          ctx.lineWidth = 2
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8)
        } else if (tile === 'base_p2') {
          ctx.fillStyle = COLORS.baseP2
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
          ctx.strokeStyle = COLORS.player2
          ctx.lineWidth = 2
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8)
        } else {
          // Floor with variation
          const v = map.floorVariant[r][c]
          if (v < 0.1) {
            ctx.fillStyle = COLORS.floorAlt1
          } else if (v < 0.2) {
            ctx.fillStyle = COLORS.floorAlt2
          } else {
            ctx.fillStyle = COLORS.floor
          }
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
        }
      }
    }
  }

  private drawDust(state: GameState) {
    const ctx = this.ctx
    ctx.fillStyle = COLORS.dust

    for (const dust of state.dust) {
      if (dust.collected) continue
      const x = dust.pos.x * TILE_SIZE + TILE_SIZE / 2
      const y = dust.pos.y * TILE_SIZE + TILE_SIZE / 2
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawModules(state: GameState) {
    const ctx = this.ctx

    for (const mod of state.modules) {
      if (mod.collected) continue
      const x = mod.pos.x * TILE_SIZE
      const y = mod.pos.y * TILE_SIZE
      const cx = x + TILE_SIZE / 2
      const cy = y + TILE_SIZE / 2

      const isOld = mod.condition === 'old'

      switch (mod.type) {
        case 'nozzle':
          ctx.fillStyle = isOld ? COLORS.nozzleOld : COLORS.nozzle
          // Trapezoid pointing down
          ctx.beginPath()
          ctx.moveTo(cx - 6, cy - 6)
          ctx.lineTo(cx + 6, cy - 6)
          ctx.lineTo(cx + 10, cy + 6)
          ctx.lineTo(cx - 10, cy + 6)
          ctx.closePath()
          ctx.fill()
          break
        case 'engine':
          ctx.fillStyle = isOld ? COLORS.engineOld : COLORS.engine
          ctx.fillRect(cx - 8, cy - 5, 16, 10)
          // Small detail
          ctx.fillStyle = '#333'
          ctx.fillRect(cx - 3, cy - 3, 6, 6)
          break
        case 'fuselage':
          ctx.fillStyle = isOld ? COLORS.fuselageOld : COLORS.fuselage
          ctx.fillRect(cx - 6, cy - 10, 12, 20)
          break
        case 'nosecone':
          ctx.fillStyle = isOld ? COLORS.noseConeOld : COLORS.noseCone
          // Triangle pointing up
          ctx.beginPath()
          ctx.moveTo(cx, cy - 10)
          ctx.lineTo(cx + 8, cy + 6)
          ctx.lineTo(cx - 8, cy + 6)
          ctx.closePath()
          ctx.fill()
          break
      }

      // Label
      ctx.fillStyle = '#fff'
      ctx.font = '8px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(mod.type[0].toUpperCase(), cx, cy + TILE_SIZE / 2 + 2)
    }
  }

  private drawPlayers(state: GameState) {
    for (const player of state.players) {
      this.drawPlayer(player, state.time)
    }
  }

  private drawPlayer(player: PlayerState, time: number) {
    const ctx = this.ctx

    if (!player.alive) {
      // Draw respawn indicator at base
      const bx = player.basePos.x * TILE_SIZE + TILE_SIZE / 2
      const by = player.basePos.y * TILE_SIZE + TILE_SIZE / 2
      const flash = Math.sin(time / 100) > 0
      if (flash) {
        ctx.fillStyle = player.playerIndex === 0 ? COLORS.player1 : COLORS.player2
        ctx.globalAlpha = 0.3
        ctx.beginPath()
        ctx.arc(bx, by, TILE_SIZE / 2 - 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }
      return
    }

    const { sx, sy } = screenPos(player.pos, player.targetPos, player.moveProgress)
    const cx = sx + TILE_SIZE / 2
    const cy = sy + TILE_SIZE / 2
    const color = player.playerIndex === 0 ? COLORS.player1 : COLORS.player2

    // Body
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(cx, cy, TILE_SIZE / 2 - 4, 0, Math.PI * 2)
    ctx.fill()

    // Direction indicator
    ctx.fillStyle = '#fff'
    const dirOffset = this.getDirOffset(player.direction, 5)
    ctx.beginPath()
    ctx.arc(cx + dirOffset.x, cy + dirOffset.y, 3, 0, Math.PI * 2)
    ctx.fill()

    // Player label
    ctx.fillStyle = '#000'
    ctx.font = 'bold 10px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`P${player.playerIndex + 1}`, cx, cy)

    // Carrying indicator
    if (player.carrying) {
      ctx.fillStyle = player.carrying.condition === 'new' ? COLORS.nozzle : COLORS.nozzleOld
      ctx.beginPath()
      ctx.arc(cx, cy - TILE_SIZE / 2 - 4, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.font = '7px monospace'
      ctx.fillText(player.carrying.type[0].toUpperCase(), cx, cy - TILE_SIZE / 2 - 4)
    }
  }

  private drawGhosts(ghosts: GhostState[], time: number) {
    const ctx = this.ctx

    for (const ghost of ghosts) {
      const { sx, sy } = screenPos(ghost.pos, ghost.targetPos, ghost.moveProgress)
      const cx = sx + TILE_SIZE / 2
      const cy = sy + TILE_SIZE / 2

      ctx.globalAlpha = ghost.opacity

      // Ghost body
      ctx.fillStyle = COLORS.ghost
      ctx.beginPath()
      ctx.arc(cx, cy - 2, TILE_SIZE / 2 - 4, Math.PI, 0)
      ctx.lineTo(cx + TILE_SIZE / 2 - 4, cy + TILE_SIZE / 2 - 4)
      // Wavy bottom
      for (let i = 0; i < 4; i++) {
        const wx = cx + TILE_SIZE / 2 - 4 - (i * (TILE_SIZE - 8)) / 3
        const wy = cy + TILE_SIZE / 2 - 4 + (i % 2 === 0 ? 0 : -4)
        ctx.lineTo(wx, wy)
      }
      ctx.closePath()
      ctx.fill()

      // Eyes
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc(cx - 4, cy - 3, 2.5, 0, Math.PI * 2)
      ctx.arc(cx + 4, cy - 3, 2.5, 0, Math.PI * 2)
      ctx.fill()

      // Danger indicator
      if (ghost.opacity >= 0.35) {
        ctx.strokeStyle = '#ff0000'
        ctx.lineWidth = 1
        const pulseSize = TILE_SIZE / 2 + Math.sin(time / 200) * 3
        ctx.beginPath()
        ctx.arc(cx, cy, pulseSize, 0, Math.PI * 2)
        ctx.stroke()
      }

      ctx.globalAlpha = 1
    }
  }

  private drawSuperSucker(ss: SuperSuckerState) {
    const ctx = this.ctx
    const { sx, sy } = screenPos(ss.pos, ss.targetPos, ss.moveProgress)
    const cx = sx + TILE_SIZE / 2
    const cy = sy + TILE_SIZE / 2

    // Body (rectangle with rounded feel)
    ctx.fillStyle = COLORS.superSucker
    ctx.fillRect(sx + 4, sy + 6, TILE_SIZE - 8, TILE_SIZE - 12)

    // "Vacuum" front
    const dirOffset = this.getDirOffset(ss.direction, 10)
    ctx.fillStyle = '#228822'
    ctx.beginPath()
    ctx.arc(cx + dirOffset.x, cy + dirOffset.y, 5, 0, Math.PI * 2)
    ctx.fill()

    // Eyes
    ctx.fillStyle = '#000'
    ctx.beginPath()
    ctx.arc(cx - 3, cy - 2, 2, 0, Math.PI * 2)
    ctx.arc(cx + 3, cy - 2, 2, 0, Math.PI * 2)
    ctx.fill()

    // Carrying indicator
    if (ss.carrying) {
      ctx.fillStyle = '#ff0'
      ctx.font = '7px monospace'
      ctx.textAlign = 'center'
      ctx.fillText('!', cx, sy + 2)
    }
  }

  private drawLaunchAnimation(state: GameState) {
    if (state.status !== 'launching') return
    const ctx = this.ctx

    // Find the launching player
    const p = state.players.find(p => p.deposited.length === 0 && p.launches > 0)
    if (!p) return

    const bx = p.basePos.x * TILE_SIZE + TILE_SIZE / 2
    const by = p.basePos.y * TILE_SIZE + TILE_SIZE / 2

    // Rocket
    const rocketY = by - 30 - (state.time % 2000) * 0.05
    const rocketX = bx + Math.sin(state.time / 100) * 3

    // Flames
    ctx.fillStyle = '#ff4400'
    ctx.beginPath()
    ctx.moveTo(rocketX - 8, by + 10)
    ctx.lineTo(rocketX + 8, by + 10)
    ctx.lineTo(rocketX, by + 30 + Math.random() * 10)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#ffaa00'
    ctx.beginPath()
    ctx.moveTo(rocketX - 4, by + 10)
    ctx.lineTo(rocketX + 4, by + 10)
    ctx.lineTo(rocketX, by + 20 + Math.random() * 8)
    ctx.closePath()
    ctx.fill()

    // Rocket body
    const color = p.playerIndex === 0 ? COLORS.player1 : COLORS.player2
    ctx.fillStyle = color
    ctx.fillRect(rocketX - 6, rocketY - 10, 12, 30)

    // Nose cone
    ctx.beginPath()
    ctx.moveTo(rocketX, rocketY - 20)
    ctx.lineTo(rocketX + 8, rocketY - 5)
    ctx.lineTo(rocketX - 8, rocketY - 5)
    ctx.closePath()
    ctx.fill()

    // Particles
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(255, ${100 + Math.random() * 155}, 0, ${Math.random()})`
      ctx.beginPath()
      ctx.arc(
        rocketX + (Math.random() - 0.5) * 30,
        by + 15 + Math.random() * 20,
        Math.random() * 4,
        0,
        Math.PI * 2
      )
      ctx.fill()
    }
  }

  private getDirOffset(dir: Direction, distance: number): Position {
    switch (dir) {
      case 'up': return { x: 0, y: -distance }
      case 'down': return { x: 0, y: distance }
      case 'left': return { x: -distance, y: 0 }
      case 'right': return { x: distance, y: 0 }
    }
  }
}
