import { filament, silk } from "./ember"
import { randomSequence } from "./wave"
import type { knotProjection, KnotWake } from "./knot"

const { sin, cos, PI } = Math

// Two periodic splines define the twisting edges of a closed ribbon.
const inner = [
  [27,282], [45,318], [91,333], [125,297], [178,276],
  [244,295], [313,332], [307,356], [242,382], [153,421],
  [110,402], [86,338], [92,284], [150,231], [219,185],
  [263,188], [278,222], [244,263], [180,245], [101,225], [45,243],
]
const outer = [
  [47,299], [55,278], [98,252], [144,243], [184,250],
  [241,284], [289,326], [271,351], [213,363], [144,350],
  [117,341], [110,321], [126,278], [159,241], [208,243],
  [233,263], [245,282], [223,273], [179,263], [110,248], [62,270],
]
// The exposed thread winds up to the top loop and comes back around the
// underside. A dim return behind the crossing keeps the central opening clear.
const thread = [
  [46,303], [53,323], [92,302], [139,278], [184,272],
  [243,293], [304,327], [295,348], [236,381], [158,407],
  [117,391], [108,350], [122,299], [171,276], [232,263],
  [265,246], [278,214], [250,195], [198,206], [139,243], [75,270],
]
function spline(points: number[][], t: number, axis: number) {
  const i = Math.floor(t),
    f = t - i,
    n = points.length
  const a = points[(i + n - 1) % n][axis],
    b = points[i][axis],
    c = points[(i + 1) % n][axis],
    d = points[(i + 2) % n][axis]
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}

export function knotGrains(count: number) {
  const random = randomSequence(420)
  const field = new Float32Array(count * 5)
  for (let i = 0; i < count; i++) {
    const t = random() * inner.length,
      angle = random() * Math.PI * 2
    const c = cos(angle)
    const v = 0.5 + 0.5 * Math.sign(c) * (1 - (1 - Math.abs(c)) ** 1.75)
    const spread = random() < 0.14 ? 9 : 1.45
    for (let axis = 0; axis < 2; axis++) {
      const x = spline(inner, t, axis) * (1 - v) + spline(outer, t, axis) * v
      field[i * 5 + axis] =
        (x -
          (axis ? 300 : 171) +
          (random() + random() - 1) * spread +
          sin(angle) * sin(t * 0.7 + axis) * 3) /
        (axis ? 319 : 342)
    }
    field[i * 5 + 2] = sin((t * Math.PI) / 5) * 0.15 + sin(angle) * 0.13
    field[i * 5 + 3] = random()
    field[i * 5 + 4] = random()
  }
  return field
}

const samples = 300
const lines = [new Float32Array((samples + 1) * 2), new Float32Array((samples + 1) * 2)]
// Paint the two folds independently so opposing windings at the crossing
// don't cancel out and expose the white background. Share the turn point.
const turn = 2 * Math.round(samples / 3)
const folds = lines.map(line => [line.subarray(0, turn + 2), line.subarray(turn)])
// Sample the two periodic boundaries once. Their projections and the copper
// thread share the exact same tilt and roll as the individual grains.
const rail = Array.from({ length: samples + 1 }, (_, i) => {
  const t = (i % samples) * inner.length / samples
  return {
    ax: (spline(inner, t, 0) - 171) / 342, ay: (spline(inner, t, 1) - 300) / 319,
    bx: (spline(outer, t, 0) - 171) / 342, by: (spline(outer, t, 1) - 300) / 319,
    tx: (spline(thread, t, 0) - 171) / 342, ty: (spline(thread, t, 1) - 300) / 319,
    z: sin(t * PI / 5) * .15,
  }
})

export function drawKnot(ctx: CanvasRenderingContext2D, projection: ReturnType<typeof knotProjection>,
  light: boolean, time: number, dpr: number, wake?: KnotWake) {
  const { xx, xy, xz, yx, yy, yz } = projection
  const { width: w, height: h } = ctx.canvas
  const phase = time * 2 * PI
  const unit = Math.max(1, w / 360)
  const layers = light ? 26 : 15
  const trace = new Path2D()
  const lower = new Path2D()
  ctx.save()
  for (let layer = 0; layer <= layers + 1; layer++) {
    const ember = layer > layers
    const line = lines[layer % 2]
    const depth = sin(PI * layer / layers)
    for (let i = 0; i <= samples; i++) {
      const { ax, ay, bx, by, tx, ty, z } = rail[i]
      const angle = i * 2 * PI / samples
      const v = layer / layers
      const x = ember ? tx + .008 * sin(3 * angle + phase) : ax + (bx - ax) * v
      const y = ember ? ty + .009 * cos(2 * angle + phase) : ay + (by - ay) * v
      const d = z + depth * .055
      let px = w * (.5 + x * xx + y * xy + d * xz)
      let py = h * (.51 + x * yx + y * yy + d * yz)
      if (wake) {
        wake.scatter(px / dpr, py / dpr, v, z)
        px += wake.dx * dpr * .17
        py += wake.dy * dpr * .17
      }
      if (ember) {
        if (angle > 3.62) trace.lineTo(px, py)
        if (angle > 1.57 && angle <= 3.62) lower.lineTo(px, py)
      } else {
        line[2 * i] = px
        line[2 * i + 1] = py
      }
    }
    if (layer && !ember) {
      const density = .45 + .54 * cos(2 * PI * layer / layers) ** 2
      const edge = layer % 6 === 1 || layer === layers
      const previous = 1 - layer % 2
      if (light) {
        for (let i = 0; i < 2; i++) {
          silk(ctx, folds[previous][i], folds[layer % 2][i], true, density, edge)
        }
      } else {
        silk(ctx, lines[previous], line, false, density, edge)
      }
    }
  }

  // Fade the thread behind the back fold. Two glints trace opposite
  // sections of the continuous curve as the knot turns.
  const glow = ctx.createLinearGradient(0, 0, w, h * .18)
  const slide = .054 * sin(phase)
  glow.addColorStop(.08, "#fa5e0000")
  glow.addColorStop(.164 + slide, "#ff6700")
  glow.addColorStop(.218 + slide, "#fffbe0")
  glow.addColorStop(.305 + slide, "#ff6905")
  glow.addColorStop(.5, "#ff700a78")
  glow.addColorStop(.665 + slide, "#ff7c14")
  glow.addColorStop(.735 + slide, "#fff5ca")
  glow.addColorStop(.81 + slide, "#ff7305")
  glow.addColorStop(.99, "#ff8c1b00")
  ctx.globalAlpha = 1
  filament(ctx, trace, 1.55 * unit, glow, light)
  filament(ctx, lower, 1.48 * unit, glow, light)
  ctx.restore()
}
