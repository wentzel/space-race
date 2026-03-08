import { TICK_RATE } from '../utils/constants'

export class GameLoop {
  private rafId: number | null = null
  private lastTime = 0
  private accumulator = 0
  onUpdate: (dt: number) => void = () => {}
  onRender: (alpha: number) => void = () => {}

  start() {
    this.lastTime = performance.now()
    this.accumulator = 0
    this.tick(this.lastTime)
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  private tick = (now: number) => {
    const elapsed = now - this.lastTime
    this.lastTime = now
    // Cap elapsed to avoid spiral of death
    this.accumulator += Math.min(elapsed, 200)

    while (this.accumulator >= TICK_RATE) {
      this.onUpdate(TICK_RATE)
      this.accumulator -= TICK_RATE
    }

    const alpha = this.accumulator / TICK_RATE
    this.onRender(alpha)

    this.rafId = requestAnimationFrame(this.tick)
  }
}
