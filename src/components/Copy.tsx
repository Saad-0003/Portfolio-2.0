"use client"
import { Copy as CopyIcon } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"

export function Copy() {
  const [manual, setManual] = useState("")
  return (
    <span className="copy">
      <button
        onClick={async () => {
          const value = location.href
          try {
            await navigator.clipboard.writeText(value)
            setManual("")
            toast.success("Link copied")
          } catch {
            setManual(value)
            toast.error("Copy unavailable. Copy the selected text manually.")
          }
        }}
      >
        Copy link
        <CopyIcon size={16} aria-hidden="true" />
      </button>
      {manual && (
        <input
          name="copy-value"
          autoComplete="off"
          spellCheck={false}
          readOnly
          aria-label="Project URL"
          value={manual}
          ref={(el) => {
            if (el) {
              el.focus()
              el.select()
            }
          }}
          onBlur={() => setManual("")}
        />
      )}
    </span>
  )
}
