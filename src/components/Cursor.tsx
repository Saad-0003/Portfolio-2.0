"use client"

import { useEffect, useRef } from "react"
import "./cursor.css"

export function Cursor() {
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = cursor.current!
    const label = layer.querySelector("span")!
    const root = document.documentElement
    const enabled = matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    )
    let target: Element | null = null

    function reset() {
      target = null
      root.removeAttribute("data-cursor")
      delete layer.dataset.mode
    }

    function track(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !enabled.matches) {
        if (target) reset()
        return
      }
      const element = event.target
      if (!(element instanceof Element)) return
      if (target !== element) {
        // Leave the photo console and precision tools in control of their own pointers.
        if (element.closest("[data-shell], input, textarea, [contenteditable], .experiment canvas")) {
          if (target) reset()
          return
        }
        target = element
        const action = element.closest("a[href], button:enabled, [role=button]")
        const note = action?.querySelector(".project-note")?.textContent
        if (note && note !== label.textContent) label.textContent = note
        layer.dataset.mode = note ? "note" : action ? "link" : "idle"
        if (!root.hasAttribute("data-cursor")) root.setAttribute("data-cursor", "")
      }
      layer.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    }

    const controller = new AbortController()
    const options = { signal: controller.signal }
    document.addEventListener("pointerover", track, options)
    document.addEventListener("pointermove", track, options)
    document.addEventListener("pointerdown", track, options)
    document.addEventListener("pointerleave", reset, options)
    document.addEventListener("pointercancel", reset, options)
    document.addEventListener("keydown", reset, options)
    window.addEventListener("blur", reset, options)
    enabled.addEventListener("change", reset, options)
    return () => {
      controller.abort()
      reset()
    }
  }, [])

  return (
    <div className="site-cursor" aria-hidden="true" ref={cursor}>
      <svg width="42" height="42" viewBox="0 0 42 42">
        <polygon points="1,21 11,3.68 31,3.68 41,21 31,38.32 11,38.32"
          vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="project-note" />
    </div>
  )
}
