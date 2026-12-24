// A short history of strokes in CSS pixels. Expire the wake even if the
// pointer stops over the artwork, so there is no stationary circular lens.
export const segments = 8
export class Wake {
  readonly path = new Float32Array(segments * 4)
  readonly strength = new Float32Array(segments)
  private x = 0
  private y = 0
  private tracking = false
  private age = 0
  private head = 0

  update(x: number, y: number, active: boolean, dt: number) {
    this.age += dt
    let alive = false
    const decay = Math.exp(-dt * 4.5)
    for (let i = 0; i < segments; i++) {
      this.strength[i] *= decay
      if (this.strength[i] > 0.018) alive = true
    }
    if (active && this.tracking) {
      const distance = Math.hypot(x - this.x, y - this.y)
      if (distance < 1.25 || (this.age < 0.045 && distance < 26)) return alive
      const k = this.head * 4
      this.path[k] = this.x
      this.path[k + 1] = this.y
      this.path[k + 2] = x
      this.path[k + 3] = y
      this.strength[this.head] = Math.min(1, 0.43 + distance / 45)
      this.head = (this.head + 1) % segments
      alive = true
    }
    this.age = 0
    this.tracking = active
    this.x = x
    this.y = y
    return alive
  }
}
