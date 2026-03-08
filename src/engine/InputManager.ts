import type { Direction } from '../entities/types'
import { KEYS } from '../utils/constants'

export class InputManager {
  private keys = new Set<string>()
  private justPressed = new Set<string>()
  private prevKeys = new Set<string>()

  constructor() {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
  }

  private onKeyDown = (e: KeyboardEvent) => {
    // Prevent default for game keys
    if (this.isGameKey(e.code)) {
      e.preventDefault()
    }
    this.keys.add(e.code)
  }

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code)
  }

  private onBlur = () => {
    this.keys.clear()
  }

  private isGameKey(code: string): boolean {
    const allKeys = [
      ...Object.values(KEYS.player1),
      ...Object.values(KEYS.player2),
      KEYS.pause,
    ]
    return (allKeys as readonly string[]).includes(code)
  }

  update() {
    this.justPressed.clear()
    for (const key of this.keys) {
      if (!this.prevKeys.has(key)) {
        this.justPressed.add(key)
      }
    }
    this.prevKeys = new Set(this.keys)
  }

  getDirection(playerIndex: number): Direction | null {
    const keyMap = playerIndex === 0 ? KEYS.player1 : KEYS.player2
    if (this.keys.has(keyMap.up)) return 'up'
    if (this.keys.has(keyMap.down)) return 'down'
    if (this.keys.has(keyMap.left)) return 'left'
    if (this.keys.has(keyMap.right)) return 'right'
    return null
  }

  isActionPressed(playerIndex: number): boolean {
    const keyMap = playerIndex === 0 ? KEYS.player1 : KEYS.player2
    return this.justPressed.has(keyMap.action)
  }

  isPausePressed(): boolean {
    return this.justPressed.has(KEYS.pause)
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
  }
}
