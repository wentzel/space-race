// Map definition: left half only (15 cols + center col = 16 chars wide)
// The right half is mirrored automatically.
// Legend: W=wall, .=floor, 1=P1 base, D=dust spawn
// Grid: 31 wide x 21 tall (left half = 15 cols, center = 1 col, right half = 15 cols mirrored)

const LEFT_HALF = [
  'WWWWWWWWWWWWWWWW',
  'W..............W',
  'W.WWW.WW.WWWW.W',
  'W.W..........W.W',
  'W.W.WW.WWWW.W.W',
  'W....W....W.....',
  'WWW..W.WW.W.WWW.',
  'W.......W.......',
  'W.WW.WW.W.WWWW.',
  'W.W..........W..',
  'W.W.1W...WWWWW.W',
  'W.W..........W..',
  'W.WW.WW.W.WWWW.',
  'W.......W.......',
  'WWW..W.WW.W.WWW.',
  'W....W....W.....',
  'W.W.WW.WWWW.W.W',
  'W.W..........W.W',
  'W.WWW.WW.WWWW.W',
  'W..............W',
  'WWWWWWWWWWWWWWWW',
]

export type TileType = 'wall' | 'floor' | 'base_p1' | 'base_p2'

export function buildMap(): { tiles: TileType[][]; p1Base: { x: number; y: number }; p2Base: { x: number; y: number } } {
  const rows = LEFT_HALF.length
  const totalCols = 31 // 15 + 1 center + 15

  const tiles: TileType[][] = []
  let p1Base = { x: 4, y: 10 }
  let p2Base = { x: 26, y: 10 }

  for (let r = 0; r < rows; r++) {
    const row: TileType[] = []
    const leftRow = LEFT_HALF[r]

    for (let c = 0; c < totalCols; c++) {
      let sourceCol: number
      if (c < 16) {
        sourceCol = c
      } else {
        // Mirror: col 16 maps to 14, 17 to 13, etc.
        sourceCol = 30 - c
      }

      const char = leftRow[sourceCol] || '.'
      let tile: TileType = 'floor'

      if (char === 'W') {
        tile = 'wall'
      } else if (char === '1') {
        tile = 'base_p1'
        p1Base = { x: c, y: r }
      } else {
        tile = 'floor'
      }

      // Mirror base for P2
      if (c >= 16 && char === '1') {
        tile = 'base_p2'
        p2Base = { x: c, y: r }
      }

      row.push(tile)
    }
    tiles.push(row)
  }

  return { tiles, p1Base, p2Base }
}
