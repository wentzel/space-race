import { COLORS, LAUNCHES_TO_WIN } from '../utils/constants'
import { MODULE_ORDER } from '../entities/types'

interface ScorePanelProps {
  playerIndex: number
  score: number
  launches: number
  deposited: string[]
  carrying: string | null
}

export function ScorePanel({ playerIndex, score, launches, deposited, carrying }: ScorePanelProps) {
  const color = playerIndex === 0 ? COLORS.player1 : COLORS.player2
  const name = `Player ${playerIndex + 1}`
  const controls = playerIndex === 0 ? 'W A S D' : 'Arrow keys'

  return (
    <div
      style={{
        width: 180,
        padding: '16px',
        background: COLORS.panelBg,
        borderLeft: playerIndex === 1 ? `2px solid ${COLORS.panelBorder}` : 'none',
        borderRight: playerIndex === 0 ? `2px solid ${COLORS.panelBorder}` : 'none',
        color: COLORS.text,
        fontFamily: 'monospace',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ color, fontSize: '18px', fontWeight: 'bold' }}>{name}</div>
        <div style={{ fontSize: '10px', opacity: 0.5 }}>{controls}</div>
      </div>

      <div style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold' }}>
        {score}
      </div>

      <div>
        <div style={{ fontSize: '11px', opacity: 0.6, marginBottom: 4 }}>LAUNCHES</div>
        <div style={{ display: 'flex', gap: 4 }}>
          {Array.from({ length: LAUNCHES_TO_WIN }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: i < launches ? color : '#222',
                border: `1px solid ${color}`,
              }}
            />
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '11px', opacity: 0.6, marginBottom: 4 }}>ROCKET</div>
        <RocketDiagram deposited={deposited} color={color} />
      </div>

      {carrying && (
        <div style={{ textAlign: 'center', fontSize: '11px' }}>
          Carrying: <span style={{ color }}>{carrying}</span>
        </div>
      )}
    </div>
  )
}

function RocketDiagram({ deposited, color }: { deposited: string[]; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      {[...MODULE_ORDER].reverse().map(type => {
        const isDeposited = deposited.includes(type)
        return (
          <div
            key={type}
            style={{
              width: type === 'nosecone' ? 16 : type === 'fuselage' ? 28 : type === 'engine' ? 32 : 24,
              height: type === 'fuselage' ? 24 : 14,
              background: isDeposited ? color : '#1a1a2e',
              border: `1px solid ${isDeposited ? color : '#333'}`,
              borderRadius: type === 'nosecone' ? '50% 50% 0 0' : type === 'nozzle' ? '0 0 4px 4px' : 0,
              fontSize: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: isDeposited ? 1 : 0.3,
            }}
          >
            {type[0].toUpperCase()}
          </div>
        )
      })}
    </div>
  )
}
