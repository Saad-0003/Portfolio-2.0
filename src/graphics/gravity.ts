import { randomSequence } from "./wave"

// Phase counts half turns in screen space. The shape can change its mind at
// any time, but the angle always seeks the next clockwise landing.
export class Collapse {
  phase = 0
  blend = 0
  private destination = 0
  private start = 0
  private fromBlend = 0
  private elapsed = 0

  step(active: boolean, dt: number, instant = false) {
    const goal = Number(active)
    if (instant) {
      this.phase = this.destination = this.blend = goal
      return
    }
    if (this.destination % 2 !== goal) {
      this.start = this.phase
      this.fromBlend = this.blend
      this.destination = goal + 2 * Math.ceil((this.phase - goal) / 2)
      this.elapsed = 0
    }
    if (this.phase === this.destination && this.blend === goal) return
    this.elapsed += Math.max(0, Math.min(dt, 0.08))
    const duration = 2.4 * Math.max(0.22, Math.sqrt(this.destination - this.start))
    const u = Math.min(1, (this.elapsed + 1e-8) / duration)
    const ease = u * u * (3 - 2 * u)
    this.phase = this.start + (this.destination - this.start) * ease
    this.blend = this.fromBlend + (goal - this.fromBlend) * ease
    if (u === 1 || (this.phase === this.destination && this.blend === goal)) {
      this.phase = this.destination = this.blend = goal
    }
  }
}

// Keep the shadow circular. Cap the whole disc in short landscape windows.
export function gravityScale(width: number, height: number) {
  return Math.min(1.52, width / Math.max(1, height))
}

export const tilt = -0.36
export const horizon = 0.098

// The far side of the disc is visible above the shadow. The near side
// foreshortens to a much thinner band crossing the bottom of the eye.
export function diskHeight(x: number, sine: number, radius: number) {
  const far = sine < 0
  const width = 0.116 + 0.14 * radius
  const bend = far ? 0.103 - 0.105 * radius : 0
  return sine * (0.227 * radius + bend * Math.exp(-((x / width) ** 2)))
}

export function gravity(position: Float32Array) {
  const random = randomSequence(601)
  const target = new Float32Array((position.length / 3) * 4)
  for (let i = 0; i < position.length / 3; i++) {
    // Each half-turn maps the left tip of the wave to the right rim.
    const angle = Math.PI * (position[3 * i] - 0.02) / 0.96 * (random() < 0.5 ? -1 : 1)
    const radius = 0.105 + 0.412 * random() ** 1.15
    const dust = random() < 0.18
    const k = 4 * i
    target[k] = angle
    target[k + 1] = radius
    target[k + 2] = (random() + random() - 1) * (dust ? 0.058 : 0.006)
    target[k + 3] = (dust ? 0.42 : 0.86) * Math.min(1, (0.52 - radius) * 12)
  }
  return target
}
