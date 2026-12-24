import { Wake, segments } from "./wake"

export const knotPeriodSeconds = 12

// Keep the ribbon facing forward. Tilt and roll are a quarter-cycle apart
// so each is moving fastest while the other changes direction.
export function knotProjection(seconds: number) {
  const phase = seconds * 2 * Math.PI / knotPeriodSeconds
  const tilt = 0.045 + 0.12 * Math.sin(phase)
  const roll = 0.015 + 0.055 * Math.cos(phase)
  const ct = Math.cos(tilt), st = Math.sin(tilt)
  const cr = Math.cos(roll), sr = Math.sin(roll)
  return {
    xx: cr, xy: -sr * ct, xz: -sr * st,
    yx: sr, yy: cr * ct, yz: cr * st,
  }
}

// Canvas counterpart of the wave shader's swept pointer strokes. Prepare
// the live segments once per frame and reuse the output for every grain.
export class KnotWake extends Wake {
  dx = 0
  dy = 0
  private strokes = Array.from({ length: segments }, () => ({
    x: 0, y: 0, tx: 0, ty: 0, length: 0, strength: 0,
  }))
  private count = 0
  private radius = 0
  private left = 0
  private right = 0
  private top = 0
  private bottom = 0

  prepare(radius: number) {
    this.radius = radius
    this.count = 0
    this.left = this.top = Infinity
    this.right = this.bottom = -Infinity
    for (let i = 0; i < segments; i++) {
      if (this.strength[i] < 0.018) continue
      const k = 4 * i
      const x = this.path[k], y = this.path[k + 1]
      const endX = this.path[k + 2], endY = this.path[k + 3]
      this.left = Math.min(this.left, x - radius, endX - radius)
      this.right = Math.max(this.right, x + radius, endX + radius)
      this.top = Math.min(this.top, y - radius, endY - radius)
      this.bottom = Math.max(this.bottom, y + radius, endY + radius)
      const stroke = this.strokes[this.count++]
      stroke.x = x
      stroke.y = y
      stroke.length = Math.max(1, Math.hypot(endX - x, endY - y))
      stroke.tx = (endX - x) / stroke.length
      stroke.ty = (endY - y) / stroke.length
      stroke.strength = this.strength[i]
    }
  }

  scatter(x: number, y: number, seed: number, depth: number) {
    this.dx = this.dy = 0
    if (x < this.left || x > this.right || y < this.top || y > this.bottom) return
    let best = 0
    for (let i = 0; i < this.count; i++) {
      const stroke = this.strokes[i]
      const { tx, ty } = stroke
      const ax = x - stroke.x, ay = y - stroke.y
      const along = Math.max(0, Math.min(stroke.length, ax * tx + ay * ty))
      const rx = ax - along * tx, ry = ay - along * ty
      const falloff = 1 - (rx * rx + ry * ry) / (this.radius * this.radius)
      if (falloff <= 0) continue
      const force = falloff * falloff * stroke.strength
      if (force <= best) continue
      best = force
      const side = Math.sign(ry * tx - rx * ty + depth * 6)
      const lateral = side * (0.2 + 0.72 * seed)
      const drift = 0.15 + 0.5 * depth
      this.dx = (tx * drift - ty * lateral) * force * this.radius
      this.dy = (ty * drift + tx * lateral) * force * this.radius
    }
  }
}
