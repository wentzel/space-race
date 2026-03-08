import { COLORS } from '../utils/constants'

interface MenuScreenProps {
  onStart: () => void
}

export function MenuScreen({ onStart }: MenuScreenProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: COLORS.background,
        color: COLORS.text,
        fontFamily: 'monospace',
        gap: 32,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, margin: 0, letterSpacing: 8 }}>
          <span style={{ color: COLORS.player1 }}>SPACE</span>{' '}
          <span style={{ color: COLORS.player2 }}>RACE</span>
        </h1>
        <p style={{ opacity: 0.5, fontSize: 14 }}>A two-player rocket building race</p>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 48,
          fontSize: 13,
          opacity: 0.7,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: COLORS.player1, fontWeight: 'bold', marginBottom: 8 }}>Player 1</div>
          <div>Move: W A S D</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: COLORS.player2, fontWeight: 'bold', marginBottom: 8 }}>Player 2</div>
          <div>Move: Arrow keys</div>
        </div>
      </div>

      <div style={{ fontSize: 13, opacity: 0.6, textAlign: 'center', maxWidth: 500, lineHeight: 1.6 }}>
        Collect rocket parts scattered in the labyrinth and bring them back to your base.
        Parts must be deposited in order: <strong>Nozzle → Engine → Fuselage → Nose Cone</strong>.
        First to launch <strong>3 rockets</strong> wins!
      </div>

      <div style={{ fontSize: 12, opacity: 0.5, textAlign: 'center', lineHeight: 1.6 }}>
        Watch out for <span style={{ color: COLORS.ghost }}>Ghosts</span> (deadly when visible) and
        the <span style={{ color: COLORS.superSucker }}>SuperSucker</span> (steals your parts)!
      </div>

      <button
        onClick={onStart}
        style={{
          padding: '16px 48px',
          fontSize: 20,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          background: 'transparent',
          color: COLORS.text,
          border: `2px solid ${COLORS.text}`,
          cursor: 'pointer',
          letterSpacing: 4,
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = COLORS.text
          e.currentTarget.style.color = COLORS.background
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = COLORS.text
        }}
      >
        START GAME
      </button>

      <div style={{ fontSize: 10, opacity: 0.3 }}>
        Press ESC to pause during gameplay
      </div>
    </div>
  )
}
