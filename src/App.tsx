import { useState } from 'react'
import { MenuScreen } from './components/MenuScreen'
import { GameView } from './components/GameView'

type Screen = 'menu' | 'game'

export function App() {
  const [screen, setScreen] = useState<Screen>('menu')

  if (screen === 'menu') {
    return <MenuScreen onStart={() => setScreen('game')} />
  }

  return <GameView onBackToMenu={() => setScreen('menu')} />
}
