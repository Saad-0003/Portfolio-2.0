import { diskHeight, gravityScale, horizon, tilt } from "./gravity"
import { bands, heroCenter, mobileScale, seam } from "./wave"

type Pen = CanvasRenderingContext2D
const { PI, cos, sin } = Math

// The poster and live overlay share a single backing store across WebGL
// context loss, device rotation and changes to the renderer's pixel budget.
export function prepareOverlay(canvas: HTMLCanvasElement, w: number, h: number, dpr: number) {
  const width = Math.round(w * dpr), height = Math.round(h * dpr)
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const ctx = canvas.getContext("2d")!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.globalAlpha = 1
  return ctx
}

// Hairline core with several translucent shoulders. No screen-sized blur pass.
export function filament(ctx: Pen, path: Path2D, width: number, color: CanvasGradient, light: boolean) {
  ctx.save()
  const opacity = ctx.globalAlpha
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.strokeStyle = color
  for (const [size, strength] of [[18, .04], [9, .07], [4, .18], [2.2, .38], [1, 1]]) {
    ctx.globalAlpha = opacity * strength * (light && size > 2 ? 0.54 : 1)
    ctx.lineWidth = width * size
    ctx.stroke(path)
  }
  ctx.restore()
}

// Draw successive cross sections as translucent strips. A denser fold
// absorbs more light where the paths converge and overlap.
export function silk(ctx: Pen, previous: Float32Array, next: Float32Array,
  light: boolean, shade: number, edge: boolean) {
  const path = new Path2D()
  for (let j = 0; j < next.length; j += 2) path.lineTo(next[j], next[j + 1])
  ctx.lineWidth = edge ? .85 : light ? .68 : .46
  ctx.strokeStyle = light ? "#171616" : "#fffaf2"
  ctx.globalAlpha = Math.min(.9, (edge ? .49 : light ? .34 : .14) * shade)
  ctx.stroke(path)
  for (let j = previous.length - 2; j >= 0; j -= 2) path.lineTo(previous[j], previous[j + 1])
  // Deep charcoal in dense folds, with paper still visible through the thinner silk.
  ctx.globalAlpha = light ? Math.min(.84, .66 * shade) : .07 * shade
  ctx.fillStyle = light ? "#201e1d" : "#eee7dd"
  ctx.fill(path)
}

const steps = 144
const profile = Array.from({ length: bands + 2 }, (_, index) =>
  Float32Array.from({ length: steps + 1 }, (_, j) => seam(j / steps, Math.min(index, bands))))
const rows = [new Float32Array(2 * (steps + 1)), new Float32Array(2 * (steps + 1))]

export function drawEmber(ctx: Pen, w: number, h: number, time: number, blend: number,
  phase: number, light: boolean, heat = 0, pointerX = .5, pointerY = .5) {
  const fit = mobileScale(w, h), orbitFit = gravityScale(w, h)
  const radius = h * orbitFit
  const unit = Math.max(1, Math.min(2.8, radius / 390))
  const cx = w * .5, cy = h * heroCenter(w, h)
  const axis = .79 * (fit + (orbitFit - fit) * blend)
  const turn = phase * PI
  const c = cos(turn), s = sin(turn)
  const ct = cos(tilt), st = sin(tilt)
  const fold = phase % 1
  const opacity = 1 - 2.2 * fold * (1 - fold)
  ctx.save()
  ctx.translate(cx, cy)
  // Make room for the tips as they sweep through vertical on a wide screen.
  const inset = 1 - 1.06 * fold * (1 - fold) * Math.min(1, Math.max(0, w / h - .7))
  ctx.scale(inset, inset)

  // Each half of the veil wraps onto one side of the accretion disc.
  function trace(out: Float32Array, v: number, r: number, face: number, accent = 0) {
    const index = Math.floor(v), f = v - index
    for (let j = 0; j <= steps; j++) {
      const t = j / steps
      let x = 0, y = 0
      if (blend < 1) {
        const u = .02 + .96 * t
        let z = profile[index][j] * (1 - f) + profile[index + 1][j] * f
        z += .024 * sin(6.28 * u - time * .46) + .012 * sin(10 * u + time * .52 + v * .67)
        if (accent) {
          const lift = sin(t * PI)
          z += lift * (accent === 1 ? .08 * sin(7 * t + 2.2 + time * .42) :
            accent === 2 ? -.074 * sin(5 * t - .72 + .28 * sin(time * .5)) :
            .115 * sin(5.8 * t - .42 + .25 * cos(time * .49)))
        }
        x = (u - .5) * w * (1 - blend)
        y = z * h * fit * (1 - blend)
      }
      if (blend > 0) {
        const a = t * PI * face
        const dx = r * cos(a)
        // At phone widths the high arc looks detached. Wrap it along the far rim instead.
        const dy = accent === 2 && w > 540
          ? -Math.min(.318, .219 / orbitFit) * sin(t * PI)
          : diskHeight(dx, sin(a), r)
        x -= (ct * dx - st * dy) * radius * blend
        y -= (st * dx + ct * dy) * radius * blend
      }
      out[j * 2] = c * x - s * y * w / (axis * h)
      out[j * 2 + 1] = s * x * axis * h / w + c * y
    }
  }

  const layers = light ? 15 : 9
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i <= layers * 2; i++) {
      const t = i / (layers * 2)
      const r = .102 + .416 * t ** 1.34
      const v = side * 2 + t * 2
      const line = rows[i % 2]
      trace(line, v, r, side ? -1 : 1)
      if (!i) continue
      const crest = Math.abs(cos(v * PI)) ** 6
      const ribbon = .22 + .48 * crest + .92 * Math.exp(-((v - 2) ** 2) * 8)
      const disk = (.32 + 1.15 * (1 - t) + .22 * cos(i * .74)) * Math.min(1, (1 - t) * 5)
      silk(ctx, rows[1 - i % 2], line, light, opacity * (ribbon + (disk - ribbon) * blend),
        i % layers === 0 && blend < .9)
    }
  }

  // A moving white-hot section runs along the copper thread.
  function thread(v: number, r: number, face: number, accent: number, weight: number) {
    const line = rows[0]
    trace(line, v, r, face, accent)
    const path = new Path2D()
    for (let i = 0; i < line.length; i += 2) path.lineTo(line[i], line[i + 1])
    const reach = (w + (radius - w) * blend) * .5
    const along = s * axis * h / w * reach
    const across = c * reach
    const gradient = ctx.createLinearGradient(-across, -along, across, along)
    const resting = .61 + .19 * sin(time * .61)
    const spot = resting * (1 - blend) + (.84 - .042 * sin(time * .9)) * blend
    gradient.addColorStop(0, "#de550300")
    gradient.addColorStop(.06, "#ec5405ae")
    gradient.addColorStop(spot - .036, light ? "#ff6100" : "#ff861c")
    gradient.addColorStop(spot, "#fff9da")
    gradient.addColorStop(spot + .041, "#ff7715")
    gradient.addColorStop(.94, "#d7580588")
    gradient.addColorStop(1, "#ed590000")
    ctx.globalAlpha = weight * opacity
    filament(ctx, path, (accent === 1 ? 1.52 : .61) * unit, gradient, light)
    if (accent === 1) {
      const glint = ctx.createLinearGradient(-across, -along, across, along)
      glint.addColorStop(spot - .115, "#ff760000")
      glint.addColorStop(spot, "#fffde9")
      glint.addColorStop(spot + .094, "#ff760000")
      ctx.strokeStyle = glint
      ctx.lineWidth = unit * .82
      ctx.stroke(path)
    }
    if (heat > .018 && accent === 1) {
      const x = pointerX * w - cx, y = pointerY * h - cy
      const spark = ctx.createRadialGradient(x, y, 0, x, y, 78)
      spark.addColorStop(0, "#fffce4")
      spark.addColorStop(.5, "#ff9a31c9")
      spark.addColorStop(1, "#ff921900")
      ctx.globalAlpha = heat
      filament(ctx, path, 1.8 * unit, spark, light)
    }
  }
  thread(2.61, .365, -1, 2, .51)
  thread(.83, .417, -1, 3, .46)
  thread(1.57, .417, 1, 1, 1)

  if (blend > .3) {
    ctx.rotate(tilt + PI * (phase - 1))
    shadow(ctx, radius, time, light, (blend - .3) / .7, unit)
  }
  ctx.restore()
}

function shadow(ctx: Pen, radius: number, time: number, light: boolean, amount: number, unit: number) {
  const size = radius * horizon * amount
  ctx.globalAlpha = amount
  // Render in the orbital plane. Let the closest, brightest orbits
  // cross in front of the shadow, leaving a crisp unlit interior.
  const glow = ctx.createRadialGradient(0, -size * .15, size * .75, 0, -size * .15, size * 1.61)
  glow.addColorStop(0, "#fffbd7")
  glow.addColorStop(.2, "#ff8a3bee")
  glow.addColorStop(.44, light ? "#bf541f40" : "#ff8b3145")
  glow.addColorStop(1, "#e8792800")
  ctx.fillStyle = glow
  ctx.fillRect(-2 * size, -2 * size, 4 * size, 4 * size)
  const ring = new Path2D()
  ring.arc(0, 0, size, PI, 2 * PI)
  ring.bezierCurveTo(size, size * .84, -size, size * .84, -size, 0)
  const fire = ctx.createLinearGradient(-size, 0, size, 0)
  fire.addColorStop(0, "#ff943e")
  fire.addColorStop(.5 + .22 * sin(time * .7), "#fffdeb")
  fire.addColorStop(.84, "#ffdfab")
  fire.addColorStop(1, "#ff8735")
  filament(ctx, ring, unit * 3.35, fire, light)
  ctx.fillStyle = "#050303"
  ctx.globalAlpha = Math.min(1, amount * 2.6)
  ctx.fill(ring)
  ctx.globalAlpha = amount
  ctx.strokeStyle = "#fff3cc"
  ctx.lineWidth = unit * 1.88
  ctx.stroke(ring)

  // Thin caustics fan away from the horizon, with a brighter approaching side.
  const stream = ctx.createLinearGradient(-size * 4, 0, size * 4, 0)
  stream.addColorStop(0, "#ffedd400")
  stream.addColorStop(.36, light ? "#352313" : "#fff1d6")
  stream.addColorStop(.6, light ? "#ad5d30" : "#ffd199")
  stream.addColorStop(1, "#ffedd400")
  ctx.strokeStyle = stream
  for (let i = 0; i < 34; i++) {
    const t = i / 34
    const r = size * (1.028 + t * t * 2.66)
    ctx.globalAlpha = amount * (.22 + .18 * cos(i * 1.8 + time * .65)) * (1 - t * .82)
    ctx.lineWidth = (.46 + .44 * sin(i * 2.1) ** 2) * unit
    ctx.beginPath()
    ctx.ellipse(0, 0, r, size * (1.025 + t * .81), 0, PI, 2 * PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 1.14, size * (.637 + t * .31), 0, 0, PI)
    ctx.stroke()
  }
  // Thin, eccentric traces in the disc retain the sense of orbital motion
  // even when seen at a shallow angle on a landscape screen.
  const near = ctx.createLinearGradient(0, -size * .08, 0, size * .82)
  near.addColorStop(0, light ? "#42312800" : "#f6ecdf00")
  near.addColorStop(1, light ? "#423128" : "#f6ecdf")
  ctx.strokeStyle = near
  for (let i = 0; i < 26; i++) {
    const t = i / 26
    const spread = size * (1.4 + t * 3.42)
    ctx.globalAlpha = amount * (.23 + .17 * cos(i * 4.62 - time * .74)) * (1 - t * .48)
    ctx.lineWidth = unit * (.45 + .52 * sin(i * 2.1) ** 2)
    ctx.beginPath()
    ctx.ellipse(0, 0, spread, size * (.62 + t * .59), 0, -.16, PI + .16)
    ctx.stroke()
  }
}
