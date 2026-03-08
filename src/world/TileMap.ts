import { buildMap, type TileType } from './mapData'
import type { Position } from '../entities/types'

export class TileMap {
  tiles: TileType[][]
  p1Base: Position
  p2Base: Position
  rows: number
  cols: number
  // Random floor variation per tile (for visual texture)
  floorVariant: number[][]

  constructor() {
    const { tiles, p1Base, p2Base } = buildMap()
    this.tiles = tiles
    this.p1Base = p1Base
    this.p2Base = p2Base
    this.rows = tiles.length
    this.cols = tiles[0].length

    this.floorVariant = []
    for (let r = 0; r < this.rows; r++) {
      const row: number[] = []
      for (let c = 0; c < this.cols; c++) {
        row.push(Math.random())
      }
      this.floorVariant.push(row)
    }
  }

  getTile(x: number, y: number): TileType {
    if (y < 0 || y >= this.rows || x < 0 || x >= this.cols) return 'wall'
    return this.tiles[y][x]
  }

  isWalkable(x: number, y: number): boolean {
    return this.getTile(x, y) !== 'wall'
  }

  isBase(x: number, y: number, playerIndex: number): boolean {
    const tile = this.getTile(x, y)
    return playerIndex === 0 ? tile === 'base_p1' : tile === 'base_p2'
  }

  getFloorTiles(): Position[] {
    const floors: Position[] = []
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.tiles[r][c] !== 'wall') {
          floors.push({ x: c, y: r })
        }
      }
    }
    return floors
  }

  getNeighbors(pos: Position): Position[] {
    const dirs = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ]
    return dirs
      .map(d => ({ x: pos.x + d.x, y: pos.y + d.y }))
      .filter(p => this.isWalkable(p.x, p.y))
  }
}
