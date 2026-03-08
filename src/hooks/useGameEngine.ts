import { useRef, useEffect, useState, useCallback } from 'react'
import { GameEngine } from '../engine/GameState'
import { GameLoop } from '../engine/GameLoop'
import { Renderer } from '../engine/Renderer'
import type { GameStatus } from '../entities/types'

interface UIState {
  status: GameStatus
  p1Score: number
  p2Score: number
  p1Launches: number
  p2Launches: number
  p1Deposited: string[]
  p2Deposited: string[]
  p1Carrying: string | null
  p2Carrying: string | null
  winner: number | null
}

export function useGameEngine(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const engineRef = useRef<GameEngine | null>(null)
  const loopRef = useRef<GameLoop | null>(null)
  const rendererRef = useRef<Renderer | null>(null)

  const [uiState, setUIState] = useState<UIState>({
    status: 'menu',
    p1Score: 0,
    p2Score: 0,
    p1Launches: 0,
    p2Launches: 0,
    p1Deposited: [],
    p2Deposited: [],
    p1Carrying: null,
    p2Carrying: null,
    winner: null,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const engine = new GameEngine()
    const loop = new GameLoop()
    const renderer = new Renderer(ctx, engine.map)

    engineRef.current = engine
    loopRef.current = loop
    rendererRef.current = renderer

    let lastUIUpdate = 0
    engine.onStateChange = () => {
      const now = performance.now()
      if (now - lastUIUpdate < 50) return // Throttle UI updates to ~20Hz
      lastUIUpdate = now

      const s = engine.state
      setUIState({
        status: s.status,
        p1Score: s.players[0].score,
        p2Score: s.players[1].score,
        p1Launches: s.players[0].launches,
        p2Launches: s.players[1].launches,
        p1Deposited: [...s.players[0].deposited],
        p2Deposited: [...s.players[1].deposited],
        p1Carrying: s.players[0].carrying?.type ?? null,
        p2Carrying: s.players[1].carrying?.type ?? null,
        winner: s.winner,
      })
    }

    loop.onUpdate = (dt) => engine.update(dt)
    loop.onRender = () => renderer.render(engine.state)
    loop.start()

    // Auto-start the game when the view mounts
    engine.startGame()

    return () => {
      loop.stop()
      engine.destroy()
    }
  }, [canvasRef])

  const startGame = useCallback(() => {
    engineRef.current?.startGame()
  }, [])

  const togglePause = useCallback(() => {
    engineRef.current?.togglePause()
  }, [])

  return { ...uiState, startGame, togglePause }
}
