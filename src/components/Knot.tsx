"use client"

import { useEffect, useRef } from "react"
import { knotPeriodSeconds, knotProjection, KnotWake } from "@/graphics/knot"
import { drawKnot, knotGrains } from "@/graphics/knotSurface"

export function Knot() {
  const ref = useRef<HTMLCanvasElement>(null)
  const clock = useRef(0)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const count = innerWidth < 600 ? 23500 : 44000
    const field = knotGrains(count)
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
        const projection = knotProjection(clock.current)
        const { xx, xy, xz, yx, yy, yz } = projection
        const light = document.documentElement.classList.contains("light")
        const moving = wake.update(px, py, hovering, dt)
        if (moving) wake.prepare(Math.max(23, Math.min(51, (w / dpr) * 0.09)))
        if (light) {
          ctx.clearRect(0, 0, w, h)
        } else {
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
            const alpha = compact ? 0.12 + 0.46 * field[k + 4] : 0.09 + 0.4 * field[k + 4]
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
        }
        // In dark mode only the grains scatter. Daylight bends the silk itself.
        drawKnot(ctx, projection, light, clock.current / knotPeriodSeconds, dpr,
          light && moving ? wake : undefined)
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
    const theme = new MutationObserver(update)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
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
      theme.disconnect()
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
