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
    { x: 0.36, y: 0.395 },
    { x: 0.705, y: 0.68 },
  ]
  const plumes = [{ x: 0.38, y: 0.83, time: -3.7 }]
  const count = vortex ? (preview ? 16600 : 32000) : 180
  const stars = Float32Array.from({ length: count * 4 }, random)
  const grid = new Float32Array(fabric ? 2 * 161 * 101 : 0)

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

  function spirals(w: number, h: number) {
    const scale = Math.min(w, h)
    ctx.fillStyle = "#fff"
    for (let i = 0; i < count; i++) {
      const side = i % 2,
        dir = side ? 1 : -1,
        center = centers[side]
      const a = stars[4 * i],
        b = stars[4 * i + 1],
        c = stars[4 * i + 2],
        d = stars[4 * i + 3]
      let x, y
      if (a < 0.12) {
        // The bridge follows the live centers, carrying grains in both directions.
        const u = (c + t * 0.13) % 1
        const v = side ? u : 1 - u
        x = (centers[0].x * (1 - v) + centers[1].x * v) * w
        y =
          (centers[0].y * (1 - v) + centers[1].y * v) * h +
          sin(v * tau) * scale * 0.093 +
          (d - 0.5) * scale * (0.025 + b ** 4 * 0.19)
      } else {
        const radius = ((side ? 0.275 : 0.345) * (a - 0.12)) / 0.88
        const r = radius * (0.82 + b * 0.37)
        const angle =
          dir *
            (Math.log(0.034 + r) * 3.15 +
              t * (0.33 + 0.022 / (0.06 + r)) +
              (Math.floor(c * 3) * tau) / 3 +
              (b - 0.5) * (0.47 + 3.4 * d ** 4)) +
          0.6
        x = center.x * w + cos(angle) * r * scale
        y = center.y * h + sin(angle) * r * scale * 0.87
      }
      ctx.globalAlpha = (0.34 + 0.65 * d) * (1 - 0.63 * a)
      const size = (0.74 + 1.46 * b * b) * Math.max(0.85, scale / 680)
      ctx.fillRect(x, y, size, size)
    }
    ctx.globalAlpha = 1
  }

  function mesh(w: number, h: number) {
    const nx = preview ? 106 : 160,
      ny = preview ? 68 : 100
    const age = t - release
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++) {
        const u = i / nx,
          v = j / ny
        const a = v * 5.8 + u * 2.1 - 0.65 + 0.16 * sin(t * 0.81 + u * 7)
        const r = 0.112 + 0.196 * u + 0.09 * sin(9 * u + v * 3 + t * 0.4)
        const x = 0.07 + u * 0.86 + 0.06 * sin(a * 1.6 + u * 5)
        let y =
          0.48 +
          0.018 * u +
          0.115 * sin(u * 5.6 - 0.6 + v * 1.9 + t * 0.45) +
          r * sin(a + u * 2) +
          0.071 * cos(12 * u + v * 4) +
          0.062 * sin(v * 10 - u * 6 + t * 0.5)
        if (held || age < 3.5) {
          const dx = ((pin.x - x) * w) / h, dy = pin.y - y
          const d2 = dx * dx + dy * dy
          if (held) y -= 0.18 * exp(-d2 * 24)
          else {
            const d = Math.sqrt(d2)
            y += 0.128 * cos(34 * d - age * 11) * exp(-age * 1.7 - 16 * (d - age * 0.37) ** 2)
          }
        }
        const k = 2 * (i * (ny + 1) + j)
        grid[k] = w * x
        grid[k + 1] = h * (0.5 + (y - 0.47) * (preview ? 0.92 : 0.91))
      }
    for (let pass = 0; pass < 2; pass++) {
      const rows = pass ? nx : ny,
        cols = pass ? ny : nx
      for (let i = 0; i <= rows; i++) {
        ctx.strokeStyle = silver((pass ? 0.31 : 0.48) * (0.74 + 0.24 * cos(i * 0.042 + t * 0.24)))
        ctx.lineWidth = Math.max(0.72, h / 850)
        ctx.beginPath()
        for (let j = 0; j <= cols; j++) {
          const k = 2 * (pass ? i * (ny + 1) + j : j * (ny + 1) + i)
          ctx.lineTo(grid[k], grid[k + 1])
        }
        ctx.stroke()
      }
    }
  }

  // Each plume shares a curling spine. Sample its cross-section once per
  // step, then fan out fine threads instead of solving a flow per thread.
  const spine = new Float32Array(89 * 5)
  function ink(w: number, h: number) {
    const size = Math.min(w, h) * 0.92
    ctx.strokeStyle = "#fff"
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
    ctx.globalAlpha = 1
  }
  function draw(dt: number) {
    t += Math.min(0.05, dt)
    const { width: w, height: h } = canvas
    ctx.clearRect(0, 0, w, h)
    if (vortex) spirals(w, h)
    else if (fabric) mesh(w, h)
    else ink(w, h)
    if (!preview && !vortex && document.activeElement === canvas) {
      ctx.strokeStyle = silver(0.85)
      ctx.beginPath()
      ctx.arc(w * pin.x, h * pin.y, 9, 0, tau)
      ctx.stroke()
    }
  }
  return { draw, down, move, up, key }
}
