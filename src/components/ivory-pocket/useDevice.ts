import { useEffect, useLayoutEffect, useRef } from "react"

export function useDevice() {
  const slot = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = slot.current!
    function resize() {
      const scale = Math.min(1.02, (node.clientWidth - 5) / 246, (node.clientHeight - 14) / 368)
      node.style.setProperty("--scale", String(Math.max(0, scale)))
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const node = slot.current!
    const tilt = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)")
    let frame = 0
    let x = 0
    let y = 0
    function move(event: PointerEvent) {
      if (!tilt.matches || event.pointerType === "touch") return
      x = event.clientX
      y = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const rect = node.getBoundingClientRect()
        const normalize = (value: number) => Math.min(1, Math.max(-1, value * 2 - 1))
        node.style.setProperty("--rx", -3 * normalize((y - rect.top) / rect.height) + "deg")
        node.style.setProperty("--ry", 3.5 * normalize((x - rect.left) / rect.width) + "deg")
        node.dataset.tilt = ""
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      delete node.dataset.tilt
      node.style.removeProperty("--rx")
      node.style.removeProperty("--ry")
    }
    node.addEventListener("pointermove", move)
    node.addEventListener("pointerleave", reset)
    node.addEventListener("pointercancel", reset)
    tilt.addEventListener("change", reset)
    return () => {
      reset()
      node.removeEventListener("pointermove", move)
      node.removeEventListener("pointerleave", reset)
      node.removeEventListener("pointercancel", reset)
      tilt.removeEventListener("change", reset)
    }
  }, [])
  return slot
}
