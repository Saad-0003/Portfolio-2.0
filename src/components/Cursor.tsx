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
      if (target !== element || target.closest("[data-screen]")) {
        if (element.closest("input, textarea, [contenteditable], .experiment canvas")) {
          if (target) reset()
          return
        }
        target = element
        const source = element.closest<HTMLElement>("[data-cursor-label]")
        const note = source?.dataset.cursorLabel
        const action = element.closest("a[href], button:enabled:not(.art-hit), [role=button]")
        const mode = note ? "note" : action ? "link" : "idle"
        if (note && note !== label.textContent) {
          label.textContent = note
          layer.style.setProperty("--letters", String(note.length))
        }
        // Reuse the gallery's accent and text colors. Photo captions use the default blue.
        if (source?.dataset.slug) layer.dataset.slug = source.dataset.slug
        else if (layer.dataset.slug) delete layer.dataset.slug
        if (layer.dataset.mode !== mode) layer.dataset.mode = mode
        if (!root.hasAttribute("data-cursor")) root.setAttribute("data-cursor", "")
      }
      layer.style.setProperty("--x", event.clientX + "px")
      layer.style.setProperty("--y", event.clientY + "px")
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
      <span className="project-note" />
    </div>
  )
}
