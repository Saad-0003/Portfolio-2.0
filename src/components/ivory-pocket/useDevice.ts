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

  return slot
}

type Sound = "tick" | "switch-on" | "switch-off"

export function useButtonSound() {
  const play = useRef<((name: Sound) => void) | null>(null)

  useEffect(() => {
    const clips = {
      tick: new Audio("/sounds/tick.wav"),
      "switch-on": new Audio("/sounds/switch-on.wav"),
      "switch-off": new Audio("/sounds/switch-off.wav"),
    }
    play.current = name => {
      const clip = clips[name]
      clip.currentTime = 0
      // Playback restrictions must never prevent a control action.
      void clip.play().catch(() => {})
    }
    return () => {
      play.current = null
      for (const clip of Object.values(clips)) clip.pause()
    }
  }, [])

  return (name: Sound) => play.current?.(name)
}
