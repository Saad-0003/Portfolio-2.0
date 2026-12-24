"use client"

import { useEffect, useRef } from "react"
import { knotProjection, KnotWake } from "@/graphics/knot"
import { randomSequence } from "@/graphics/wave"

export function Knot() {
  const ref = useRef<HTMLCanvasElement>(null)
  const clock = useRef(0)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const random = randomSequence(420)
    const { cos, sin } = Math
    const count = innerWidth < 600 ? 23500 : 44000
    const field = new Float32Array(count * 5)
    // Two periodic splines define the twisting edges of a closed ribbon.
    const inner = [
      [160, 522],
      [210, 570],
      [297, 561],
      [398, 474],
      [509, 438],
      [614, 488],
      [719, 546],
      [704, 612],
      [588, 651],
      [474, 632],
      [344, 587],
      [288, 505],
      [350, 399],
      [459, 286],
      [591, 251],
      [636, 327],
      [540, 414],
      [421, 392],
      [303, 380],
      [192, 423],
    ]
    const outer = [
      [164, 512],
      [212, 459],
      [316, 412],
      [421, 449],
      [510, 488],
      [607, 542],
      [720, 572],
      [653, 624],
      [510, 688],
      [392, 735],
      [310, 690],
      [264, 570],
      [310, 433],
      [405, 360],
      [527, 359],
      [547, 448],
      [574, 484],
      [483, 410],
      [304, 393],
      [191, 431],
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
    for (let i = 0; i < count; i++) {
      const t = random() * inner.length,
        angle = random() * Math.PI * 2
      const c = cos(angle)
      const v = 0.5 + 0.5 * Math.sign(c) * (1 - (1 - Math.abs(c)) ** 1.75)
      const spread = random() < 0.14 ? 32 : 3.8
      for (let axis = 0; axis < 2; axis++) {
        const x = spline(inner, t, axis) * (1 - v) + spline(outer, t, axis) * v
        field[i * 5 + axis] =
          (x -
            (axis ? 492 : 440) +
            (random() + random() - 1) * spread +
            sin(angle) * sin(t * 0.7 + axis) * 14) /
          (axis ? 660 : 700)
      }
      field[i * 5 + 2] = sin((t * Math.PI) / 5) * 0.15 + sin(angle) * 0.13
      field[i * 5 + 3] = random()
      field[i * 5 + 4] = random()
    }
    let id = 0,
      last = 0
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let image: ImageData
    const wake = new KnotWake()
    let px = 0, py = 0, hovering = false, dpr = 1
    const move = (event: PointerEvent) => {
      if (media.matches || !event.isPrimary) return
      px = event.offsetX
      py = event.offsetY
      if (!hovering) wake.update(px, py, true, 0)
      hovering = true
    }
    const leave = () => {
      // Keep the last stretch of a fast sweep that crossed between frames.
      if (hovering) wake.update(px, py, true, 0)
      hovering = false
      wake.update(0, 0, false, 0)
    }
    const frame = (now: number) => {
      if (!last || now - last >= 1000 / 60 - 1) {
        const w = canvas.width,
          h = canvas.height
        const dt = last && !media.matches ? (now - last) * 0.001 : 0
        clock.current += dt
        const { xx, xy, xz, yx, yy, yz } = knotProjection(clock.current)
        const moving = wake.update(px, py, hovering, dt)
        if (moving) wake.prepare(Math.max(23, Math.min(51, (w / dpr) * 0.09)))
        const compact = innerWidth < 600
        const pixel = compact
          ? Math.max(1, Math.min(2.25, w / 360))
          : Math.max(0.85, Math.min(1.4, w / 680))
        // Blend the white grains in one reusable buffer, avoiding thousands
        // of changes to canvas.globalAlpha and drawing calls on each frame.
        const pixels = image.data
        pixels.fill(0)
        for (let i = 0; i < count; i++) {
          const k = i * 5
          const x = field[k], y = field[k + 1], z = field[k + 2]
          let sx = w * (0.5 + x * xx + y * xy + z * xz)
          let sy = h * (0.51 + x * yx + y * yy + z * yz)
          if (moving) {
            wake.scatter(sx / dpr, sy / dpr, field[k + 3], z)
            sx += wake.dx * dpr
            sy += wake.dy * dpr
          }
          const size = (0.55 + field[k + 3] * 1.08) * pixel
          const alpha = compact ? 0.23 + 0.64 * field[k + 4] : 0.1 + 0.49 * field[k + 4]
          // Fractional coverage keeps subpixel motion smooth on low-DPR screens.
          const right = Math.min(w, sx + size), bottom = Math.min(h, sy + size)
          const left = Math.max(0, Math.floor(sx))
          for (let row = Math.max(0, Math.floor(sy)); row < bottom; row++) {
            const opacity = alpha * (Math.min(row + 1, bottom) - Math.max(sy, row))
            for (let col = left; col < right; col++) {
              const coverage = opacity * (Math.min(col + 1, right) - Math.max(sx, col))
              const j = (row * w + col) * 4
              pixels[j] = pixels[j + 1] = pixels[j + 2] = 255
              pixels[j + 3] += (255 - pixels[j + 3]) * coverage
            }
          }
        }
        ctx.putImageData(image, 0, 0)
        last = now
      }
      if (!media.matches && !document.hidden) id = requestAnimationFrame(frame)
    }
    const update = () => {
      cancelAnimationFrame(id)
      hovering = false
      wake.update(0, 0, false, 2)
      if (!visible || document.hidden) return
      dpr = Math.min(innerWidth < 600 ? 2 : 1.4, devicePixelRatio)
      const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr)
      if (!w || !h) return
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      if (!image || image.width !== w || image.height !== h) image = ctx.createImageData(w, h)
      last = 0
      frame(performance.now())
    }
    const resize = new ResizeObserver(update)
    resize.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(canvas)
    canvas.addEventListener("pointerenter", move)
    canvas.addEventListener("pointermove", move)
    canvas.addEventListener("pointerleave", leave)
    canvas.addEventListener("pointercancel", leave)
    document.addEventListener("visibilitychange", update)
    media.addEventListener("change", update)
    return () => {
      resize.disconnect()
      observer.disconnect()
      cancelAnimationFrame(id)
      canvas.removeEventListener("pointerenter", move)
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerleave", leave)
      canvas.removeEventListener("pointercancel", leave)
      document.removeEventListener("visibilitychange", update)
      media.removeEventListener("change", update)
    }
  }, [])
  return (
    <div className="portrait">
      <canvas ref={ref} className="study-art" aria-hidden="true" />
    </div>
  )
}
