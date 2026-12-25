import { createCloth } from "./cloth"
import { randomSequence } from "./wave"
import type { Study } from "../content"

type Point = { x: number; y: number }
const { sin, cos, PI, exp } = Math
const tau = PI * 2
const clamp = (x: number) => Math.max(0.08, Math.min(0.92, x))
const silver = (a: number) => "rgba(255,255,255," + a + ")"

export function createStudy(canvas: HTMLCanvasElement, slug: Study["slug"], preview: boolean) {
  const ctx = canvas.getContext("2d")!
  const random = randomSequence(417)
  const vortex = slug === "double-vortex",
    fabric = slug === "living-fabric"
  let t = 0,
    held = false,
    selected = 0,
    release = -8
  const pin = { x: 0.5, y: 0.5 }
  const centers = [
    { x: 0.338, y: 0.395 },
    { x: 0.674, y: 0.65 },
  ]
  const plumes = [{ x: 0.38, y: 0.83, time: -3.7 }]
  const count = vortex ? (preview ? 14000 : 25800) : 180
  const stars = new Float32Array(count * 4)
  for (let i = 0; i < stars.length; i++) stars[i] = random()
  const cloth = fabric ? createCloth(preview) : null

  function inject(p: Point) {
    if (plumes.length >= 6) plumes.splice(1, 1)
    plumes.push({ ...p, time: t })
  }
  function down(p: Point) {
    held = true
    if (vortex) {
      const dist = (c: Point) => Math.hypot(p.x - c.x, p.y - c.y)
      selected = +(dist(centers[0]) > dist(centers[1]))
    } else if (!fabric) inject(p)
    move(p)
  }
  function move(p: Point) {
    if (!held) return
    if (vortex) centers[selected] = { x: clamp(p.x), y: clamp(p.y) }
    else {
      Object.assign(pin, p)
      const last = plumes[plumes.length - 1]
      if (!fabric && t - last.time > 0.055 && Math.hypot(p.x - last.x, p.y - last.y) > 0.055)
        inject(p)
    }
  }
  function up() {
    if (held) release = t
    held = false
  }
  function key(key: string) {
    const dx = Number(key === "ArrowRight") - Number(key === "ArrowLeft")
    const dy = Number(key === "ArrowDown") - Number(key === "ArrowUp")
    if (vortex) {
      centers[0].x = clamp(centers[0].x - (dx - dy) * 0.035)
      centers[1].x = clamp(centers[1].x + (dx - dy) * 0.035)
    } else {
      pin.x = clamp(pin.x + dx * 0.045)
      pin.y = clamp(pin.y + dy * 0.045)
      if (key === " ") {
        if (fabric) release = t
        else inject(pin)
      }
    }
  }

  // Bake the radius, phase, luminosity and diameter once. A coherent
  // spiral pattern carries a faster stream of particles through each arm.
  const bridge = Math.floor(count * 0.092)
  const strands = 38, samples = 113
  const paths = new Float64Array(vortex ? strands * samples * 2 : 0)
  if (vortex) {
    // Both spirals share the same strand geometry. Only the angle evolves.
    for (let strand = 0; strand < strands; strand++) {
      const jitter = stars[4 * strand + 2]
      const v = (strand % 2) * 0.5 + 0.5 * jitter
      for (let j = 0; j < samples; j++) {
        const k = (strand * samples + j) * 2
        const r = 0.032 + (0.49 + jitter * 0.35) * j / (samples - 1)
        paths[k] = r
        paths[k + 1] = 3.85 * Math.log(r + 0.075) + PI * Math.floor(v * 2)
          + 0.12 * Math.floor(v * 8) + 0.15 * sin(12 * r + 3 * v)
      }
    }
    for (let i = bridge; i < count; i++) {
      const k = i * 4
      const u = stars[k], seed = stars[k + 1], v = stars[k + 2], dust = stars[k + 3]
      const r = 0.022 + 0.978 * u ** 1.04
      const scatter = (seed - 0.5) * (0.12 + 0.22 * r + 2.2 * dust ** 4)
      stars[k] = r
      stars[k + 1] = 3.85 * Math.log(r + 0.075) + PI * Math.floor(v * 2)
        + scatter + 0.12 * Math.floor(v * 8) + 0.15 * sin(12 * r + 3 * v)
      stars[k + 2] = (0.74 + 0.26 * seed) * (1 - r ** 3) * (1 - 0.15 * dust)
      stars[k + 3] = 0.97 + 1.48 * dust ** 3
    }
  }

  function spirals(w: number, h: number) {
    const scale = preview ? Math.min(w, h * 1.36) : Math.min(w, h)
    const size = Math.max(0.95, scale / 465)
    const x0 = centers[0].x * w, y0 = centers[0].y * h
    const dx = centers[1].x * w - x0, dy = centers[1].y * h - y0
    const separation = Math.max(1, Math.hypot(dx, dy))
    const bend = Math.min(scale * 0.13, separation * 0.18)
    if (preview) {
      ctx.fillStyle = "#b3dfff"
      for (let i = 0; i < bridge; i += 4) {
        ctx.globalAlpha = stars[i + 2] * 0.7
        ctx.fillRect(stars[i] * w, stars[i + 1] * h, size, size)
      }
      ctx.globalAlpha = 1
    }
    for (let side = 0; side < 2; side++) {
      const cx = x0 + side * dx, cy = y0 + side * dy
      const radius = (side ? 0.372 : 0.42) * scale
      const dir = side ? -1 : 1
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
      glow.addColorStop(0, silver(0.98))
      glow.addColorStop(0.055, silver(0.78))
      glow.addColorStop(0.16, preview ? (side ? "#ac94ffac" : "#6adfffad") : silver(0.28))
      glow.addColorStop(0.46, preview ? "#3473f74a" : silver(0.105))
      glow.addColorStop(1, silver(0))
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(side ? -0.34 : 0.31)
      ctx.scale(1, side ? 0.72 : 0.82)
      ctx.fillStyle = glow
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
      // Fine continuous streams between the grains make the arms visible
      // even when the canvas is small or the device scale is low.
      ctx.strokeStyle = "#fff"
      ctx.lineWidth = Math.max(0.65, scale / 770)
      for (let strand = 0; strand < strands; strand++) {
        ctx.beginPath()
        const jitter = stars[4 * strand + 2]
        ctx.globalAlpha = 0.032 + 0.06 * jitter
        for (let j = 0; j < samples; j++) {
          const k = (strand * samples + j) * 2
          const r = paths[k], base = paths[k + 1]
          const a = dir * (base + t * 0.34 + 0.18 * sin(13 * r - t * 1.8 + base))
          ctx.lineTo(radius * r * cos(a), radius * r * sin(a))
        }
        ctx.stroke()
      }
      ctx.restore()
      // Transform points instead of rotating thousands of tiny rectangles.
      const tilt = side ? -0.34 : 0.31
      const cr = cos(tilt), sr = sin(tilt), squash = side ? 0.72 : 0.82
      ctx.fillStyle = preview ? (side ? "#dfd4ff" : "#bcefff") : "#fff"
      for (let i = bridge + side; i < count; i += 2) {
        const k = i * 4, r = stars[k]
        const current = 13 * r - t * 1.8 + stars[k + 1]
        const a = dir * (stars[k + 1] + t * 0.34 + 0.18 * sin(current))
        const dist = radius * r
        const light = 0.84 + 0.16 * cos(current)
        ctx.globalAlpha = stars[k + 2] * light
        const grain = size * stars[k + 3]
        const px = dist * cos(a), py = dist * sin(a) * squash
        ctx.fillRect(cx + cr * px - sr * py, cy + sr * px + cr * py, grain, grain)
      }
      ctx.globalAlpha = 1
    }
    // A curved tidal bridge bends with the line between the two draggable cores.
    ctx.fillStyle = "#fff"
    for (let i = 0; i < bridge; i++) {
      const k = i * 4
      const flow = (stars[k] + t * 0.12) % 1
      const u = i % 2 ? flow : 1 - flow
      const offset = bend * (sin(u * tau) + (stars[k + 1] - 0.5) *
        (0.34 + 1.7 * stars[k + 2] ** 3) + 0.105 * sin(u * 13 + t + stars[k + 3]))
      const grain = (0.81 + stars[k + 3]) * size
      ctx.globalAlpha = (0.17 + stars[k + 3] * 0.4) * Math.min(1, separation / (scale * 0.55))
      ctx.fillRect(x0 + dx * u - dy / separation * offset,
        y0 + dy * u + dx / separation * offset, grain, grain)
    }
    ctx.globalAlpha = 1
  }

  // Each plume shares a curling spine. Sample its cross-section once per
  // step, then fan out fine threads instead of solving a flow per thread.
  const spine = new Float32Array(89 * 5)
  function ink(w: number, h: number) {
    const size = Math.min(w, h) * 0.92
    ctx.strokeStyle = "#fff"
    if (preview) {
      // Turn the rising plume across the longer axis of the preview.
      ctx.save()
      ctx.translate(w / 2, h / 2)
      ctx.rotate(Math.atan2(w, h) * 0.82)
      const zoom = Math.min(2, 1.1 * w / h)
      ctx.scale(zoom, zoom)
      ctx.translate(-w * 0.38 - size * 0.1, -h * 0.83 + size * 0.35)
      const dye = ctx.createLinearGradient(0, h * 0.83, 0, h * 0.83 - size * 0.76)
      dye.addColorStop(0, "#ffb587")
      dye.addColorStop(0.28, "#ff80b7")
      dye.addColorStop(0.61, "#ba82ff")
      dye.addColorStop(1, "#83cfff")
      ctx.strokeStyle = dye
      ctx.globalCompositeOperation = "lighter"
    }
    ctx.lineWidth = Math.max(0.85, size / 540)
    for (const plume of plumes) {
      const base = plume.time < 0
      const age = t - plume.time
      if (!base && age >= 6) continue
      const reach = base ? 1 : 0.09 + 0.62 * (1 - exp(-age * 0.85))
      const fade = base ? 1 : Math.min(1, (6 - age) * 0.5)
      const steps = Math.ceil((preview ? 62 : 88) * reach)
      const strands = base ? (preview ? 108 : 160) : 52
      const phase = t * 0.58 + (base ? 0 : 8 * plume.x + plume.y * 5)
      for (let j = 0; j <= steps; j++) {
        const u = reach * j / steps
        const q = u * 8.4 - phase
        const curl = 0.13 * sin(1.65 * q) + 0.038 * sin(3.1 * q)
        const width = size * (0.018 + (0.18 + curl * 0.53) * Math.sin(2.98 * u)) *
          (base ? 1 : reach + 0.18)
        const k = j * 5
        spine[k] = w * plume.x + size * u * (0.17 + 0.16 * sin(q) + 0.07 * cos(q * 2.1))
        spine[k + 1] = h * plume.y - size * u * (0.68 + 0.085 * cos(q * 1.5))
        spine[k + 2] = width
        spine[k + 3] = q * 1.24 + 0.74 * sin(q * 1.74)
        spine[k + 4] = size * u * 0.044
      }
      for (let i = 0; i < strands; i++) {
        const layer = i % 3
        const v = (i / strands - 0.5) * 3.8 + layer * 2.1
        const noise = stars[4 * i] - 0.5
        ctx.globalAlpha = fade * (0.085 + 0.16 * stars[4 * i + 1])
        ctx.beginPath()
        const end = Math.ceil(steps * (1 - 0.42 * stars[4 * i + 2] ** 4))
        for (let j = 0; j <= end; j++) {
          const k = j * 5
          const angle = spine[k + 3] + v + noise * 0.06
          const r = spine[k + 2] * (0.7 + layer * 0.17 + noise * 0.09)
          const fold = spine[k + 4] * (sin(2.6 * angle + 1.9 * v) + 0.24 * sin(5.7 * angle + v))
          ctx.lineTo(
            spine[k] + r * cos(angle) + fold,
            spine[k + 1] + r * 0.64 * sin(angle + 0.35 * v) - fold * 0.55,
          )
        }
        ctx.stroke()
      }
    }
    if (preview) ctx.restore()
    ctx.globalAlpha = 1
  }
  function draw(dt: number) {
    t += Math.min(0.05, dt)
    const { width: w, height: h } = canvas
    ctx.clearRect(0, 0, w, h)
    if (vortex) spirals(w, h)
    else if (cloth) cloth(ctx, t, pin, held, t - release)
    else ink(w, h)
    if (!preview && !vortex && canvas.matches(":focus-visible")) {
      ctx.strokeStyle = silver(0.85)
      ctx.beginPath()
      ctx.arc(w * pin.x, h * pin.y, 9, 0, tau)
      ctx.stroke()
    }
  }
  return { draw, down, move, up, key }
}
