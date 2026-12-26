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
    const light = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)")
    let frame = 0
    let x = 0
    let y = 0
    function move(event: PointerEvent) {
      if (!light.matches || event.pointerType === "touch") return
      x = event.clientX
      y = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const rect = node.getBoundingClientRect()
        const position = (value: number) => Math.max(0, Math.min(100, 100 * value)) + "%"
        node.style.setProperty("--light-x", position((x - rect.left) / rect.width))
        node.style.setProperty("--light-y", position((y - rect.top) / rect.height))
        node.dataset.lit = ""
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      delete node.dataset.lit
      node.style.removeProperty("--light-x")
      node.style.removeProperty("--light-y")
    }
    node.addEventListener("pointermove", move)
    node.addEventListener("pointerleave", reset)
    node.addEventListener("pointercancel", reset)
    light.addEventListener("change", reset)
    return () => {
      reset()
      node.removeEventListener("pointermove", move)
      node.removeEventListener("pointerleave", reset)
      node.removeEventListener("pointercancel", reset)
      light.removeEventListener("change", reset)
    }
  }, [])
  return slot
}
