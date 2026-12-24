"use client"

import { ChevronDown } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { useCompact } from "./useCompact"

export function ContactDrawer({ children }: { children: ReactNode }) {
  const compact = useCompact()
  const [open, setOpen] = useState(false)
  const drawer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (compact && open && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawer.current?.scrollIntoView({ block: "nearest" })
    }
  }, [compact, open])

  return (
    <div className="contact-drawer" ref={drawer}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="contact-links"
        onClick={() => setOpen(!open)}
      >
        Links <ChevronDown aria-hidden="true" size={20} />
      </button>
      <div
        id="contact-links"
        inert={compact && !open}
        onTransitionEnd={(e) => {
          if (open && e.propertyName === "grid-template-rows") {
            drawer.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
          }
        }}
      >
        <div className="contact">{children}</div>
      </div>
    </div>
  )
}
