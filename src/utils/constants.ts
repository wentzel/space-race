export const TILE_SIZE = 32
export const GRID_COLS = 31
export const GRID_ROWS = 21
export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE

export const TICK_RATE = 1000 / 60
export const MOVE_DURATION = 120 // ms to move between tiles

export const LAUNCHES_TO_WIN = 3

export const COLORS = {
  background: '#0a0a1a',
  wall: '#2a2a4a',
  wallHighlight: '#3a3a5a',
  floor: '#111128',
  floorAlt1: '#100f25',
  floorAlt2: '#121230',
  baseP1: '#1a1a3a',
  baseP2: '#2a1a1a',
  player1: '#4488ff',
  player2: '#ff4444',
  ghost: '#ffffff',
  superSucker: '#44cc44',
  dust: '#ffdd44',
  nozzle: '#ff8833',
  engine: '#ff6622',
  fuselage: '#ff9944',
  noseCone: '#ffaa55',
  nozzleOld: '#996633',
  engineOld: '#884422',
  fuselageOld: '#997744',
  noseConeOld: '#aa8855',
  text: '#ffffff',
  panelBg: '#0d0d22',
  panelBorder: '#2a2a4a',
} as const

export const SCORE = {
  moduleNew: 300,
  moduleOld: 50,
  launch: 500,
  dustCollect: 10,
  ghostKill: -100,
  superSuckerSteal: 150,
} as const

export const KEYS = {
  player1: {
    up: 'KeyW',
    down: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    action: 'Space',
  },
  player2: {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    action: 'Enter',
  },
  pause: 'Escape',
} as const
