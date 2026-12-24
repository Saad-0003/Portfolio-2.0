"use client"

import { ChevronRight } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { useCompact } from "./useCompact"

export function ContactDrawer({ children }: { children: ReactNode }) {
  const compact = useCompact()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <div
      className="contact-drawer"
      onKeyDown={(event) => {
        if (compact && open && event.key === "Escape") {
          trigger.current?.focus()
          setOpen(false)
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="contact-links"
        onClick={() => setOpen(!open)}
      >
        Links <ChevronRight aria-hidden="true" size={17} />
      </button>
      <div id="contact-links" inert={compact && !open}>
        <div className="contact">{children}</div>
      </div>
    </div>
  )
}
