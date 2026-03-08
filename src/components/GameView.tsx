import { useRef } from 'react'
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../utils/constants'
import { useGameEngine } from '../hooks/useGameEngine'
import { ScorePanel } from './ScorePanel'

interface GameViewProps {
  onBackToMenu: () => void
}

export function GameView({ onBackToMenu }: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engine = useGameEngine(canvasRef)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: COLORS.background,
        fontFamily: 'monospace',
      }}
    >
      <div style={{ display: 'flex' }}>
        <ScorePanel
          playerIndex={0}
          score={engine.p1Score}
          launches={engine.p1Launches}
          deposited={engine.p1Deposited}
          carrying={engine.p1Carrying}
        />

        <div style={{ position: 'relative' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            style={{ display: 'block' }}
          />

          {/* Pause overlay */}
          {engine.status === 'paused' && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                color: COLORS.text,
              }}
            >
              <div style={{ fontSize: 36, fontWeight: 'bold', letterSpacing: 8 }}>PAUSED</div>
              <div style={{ fontSize: 14, opacity: 0.6 }}>Press ESC to resume</div>
            </div>
          )}

          {/* Game over overlay */}
          {engine.status === 'game-over' && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'rgba(0, 0, 0, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                color: COLORS.text,
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 'bold', letterSpacing: 6 }}>
                GAME OVER
              </div>
              <div
                style={{
                  fontSize: 24,
                  color: engine.winner === 0 ? COLORS.player1 : COLORS.player2,
                }}
              >
                Player {(engine.winner ?? 0) + 1} wins!
              </div>
              <div style={{ fontSize: 16, opacity: 0.7 }}>
                {engine.p1Score} — {engine.p2Score}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                <button
                  onClick={engine.startGame}
                  style={{
                    padding: '12px 32px',
                    fontSize: 16,
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    background: 'transparent',
                    color: COLORS.text,
                    border: `2px solid ${COLORS.text}`,
                    cursor: 'pointer',
                    letterSpacing: 2,
                  }}
                >
                  PLAY AGAIN
                </button>
                <button
                  onClick={onBackToMenu}
                  style={{
                    padding: '12px 32px',
                    fontSize: 16,
                    fontFamily: 'monospace',
                    background: 'transparent',
                    color: COLORS.text,
                    border: `1px solid #555`,
                    cursor: 'pointer',
                  }}
                >
                  MENU
                </button>
              </div>
            </div>
          )}

          {/* Launch celebration */}
          {engine.status === 'launching' && (
            <div
              style={{
                position: 'absolute',
                top: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: 24,
                fontWeight: 'bold',
                color: '#ffaa00',
                textShadow: '0 0 10px #ff6600',
                letterSpacing: 4,
              }}
            >
              LAUNCH!
            </div>
          )}
        </div>

        <ScorePanel
          playerIndex={1}
          score={engine.p2Score}
          launches={engine.p2Launches}
          deposited={engine.p2Deposited}
          carrying={engine.p2Carrying}
        />
      </div>
    </div>
  )
}
