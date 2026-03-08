import type { Position } from '../entities/types'
import type { TileMap } from './TileMap'

function posKey(p: Position): string {
  return `${p.x},${p.y}`
}

export function bfs(map: TileMap, from: Position, to: Position): Position[] {
  const queue: Position[] = [from]
  const visited = new Set<string>([posKey(from)])
  const parent = new Map<string, Position>()

  while (queue.length > 0) {
    const current = queue.shift()!
    if (current.x === to.x && current.y === to.y) {
      // Reconstruct path
      const path: Position[] = []
      let node: Position | undefined = current
      while (node && !(node.x === from.x && node.y === from.y)) {
        path.unshift(node)
        node = parent.get(posKey(node))
      }
      return path
    }

    for (const neighbor of map.getNeighbors(current)) {
      const key = posKey(neighbor)
      if (!visited.has(key)) {
        visited.add(key)
        parent.set(key, current)
        queue.push(neighbor)
      }
    }
  }

  return [] // No path found
}

// DFS exploration for SuperSucker: systematically covers the map
export function dfsNext(
  map: TileMap,
  current: Position,
  visited: Set<string>,
  searchStack: Position[]
): Position | null {
  visited.add(posKey(current))

  const neighbors = map.getNeighbors(current).filter(n => !visited.has(posKey(n)))

  // Push unvisited neighbors onto stack
  for (const n of neighbors) {
    if (!searchStack.some(s => s.x === n.x && s.y === n.y)) {
      searchStack.push(n)
    }
  }

  // Pop next target from stack
  while (searchStack.length > 0) {
    const next = searchStack.pop()!
    if (!visited.has(posKey(next))) {
      return next
    }
  }

  return null // Everything explored
}
