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

// Preserve a shallow horizontal opening even on tall phone screens.
export function gravityScale(width: number, height: number) {
  const opening = width < 700 ? 0.75 : 0.72
  return Math.min(1, Math.max(0.26, opening * width / Math.max(1, height)))
}

// Projected cross sections of the long upper stream, from its feathered tail
// through the shoulder and around the lower lip. Mirror it for the second arm.
// Each row holds the two edges of the folded sheet in reference coordinates.
const sections = [
  [48, 545, 52, 427],
  [169, 495, 184, 448],
  [310, 433, 316, 467],
  [450, 395, 458, 382],
  [588, 401, 599, 306],
  [752, 318, 797, 248],
  [911, 381, 1005, 345],
  [939, 464, 1018, 459],
  [892, 520, 956, 519],
  [808, 548, 831, 561],
  [736, 530, 706, 542],
  [724, 495, 688, 500],
  [768, 457, 743, 446],
]
function sample(t: number, axis: number) {
  const i = Math.floor(t), u = t - i
  const a = sections[Math.max(0, i - 1)][axis], b = sections[i][axis]
  const c = sections[i + 1][axis], d = sections[Math.min(i + 2, sections.length - 1)][axis]
  return b + 0.5 * u * (c - a + u * (2*a - 5*b + 4*c - d + u * (3*(b-c) + d-a)))
}

export function gravity(position: Float32Array) {
  const random = randomSequence(601)
  const target = new Float32Array((position.length / 3) * 4)
  for (let i = 0; i < position.length / 3; i++) {
    const x = position[i * 3] - 0.5
    const side = x > 0 ? 1 : -1
    const u = Math.min(1, Math.abs(x) * 2.13)
    const k = 4 * i
    if (u < 0.087) {
      const angle = random() * Math.PI * 2
      const radius = u < 0.029
        ? 1.05 + 0.13 * random() + 0.024 * Math.cos(angle * 2)
        : 1.03 + 0.97 * random() ** 1.3
      target[k] = 0.51 + 0.052 * radius * Math.cos(angle)
      target[k + 1] = 0.5 + 0.046 * radius * Math.sin(angle)
      target[k + 2] = 1.08 / radius ** 1.5
      target[k + 3] = u < 0.029 ? 0.53 : 0.37
      continue
    }
    // Give the broad outer folds more samples than the narrow inner lip.
    const t = Math.abs(10.6 * ((1 - u) / 0.913) ** 1.42 + (random() - 0.5) * 0.85)
    const roll = Math.cos(Math.PI * position[i * 3 + 2] + t * 0.33)
    const fold = 0.5 + 0.5 * Math.sign(roll) * (1 - (1 - Math.abs(roll)) ** 2.5)
    const layer = random()
    const spread = layer < 0.23 ? 50 : 2 + 8 * random() ** 2
    const offset = layer > 0.66 ? (layer > 0.86 ? 64 : -44) : 0
    const taper = Math.min(1, (12 - t) * 0.19 + 0.12)
    const px = sample(t, 0) * (1 - fold) + sample(t, 2) * fold
    const py = sample(t, 1) * (1 - fold) + sample(t, 3) * fold
    const noise = () => (random() + random() + random() - 1.5) * spread * taper
    const dx = (px - 809 + noise() + offset * taper * Math.sin(t * 0.72)) / 1586
    const bend = side < 0 ? 44 * Math.exp(-(((t - 3.8) / 1.18) ** 2)) : 0
    const dy = (py - 496 - bend + noise() * 1.7 + offset * taper * Math.cos(t * 0.72)) / 992
    // Fold overshooting grains back into the ribbons instead of piling
    // them up on one hard elliptical boundary.
    const radius = Math.hypot(dx / 0.052, dy / 0.046)
    const rim = radius < 1 ? (1 + (1 - radius) * 0.8 + random() * 0.14) / radius : 1
    target[k] = 0.51 + side * dx * rim
    target[k + 1] = 0.5 + side * dy * rim
    target[k + 2] = -t
    const density = Math.min(1.25, 0.32 + (10 - t) * 0.22)
    const feather = Math.min(1, t * 1.45) * Math.min(1, Math.max(0, (0.469 - Math.abs(dx)) * 22))
    target[k + 3] = feather * density * (layer < 0.23 ? 0.55 : 1)
  }
  return target
}
