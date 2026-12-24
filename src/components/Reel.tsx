import { useLayoutEffect, useRef, type ReactNode } from "react"

const number = (value: number) => String(value).padStart(2, "0")

type Props = {
  label: string
  item: string
  entries: readonly { title: string; slug: string }[]
  active: number
  select: (index: number) => void
  enabled?: boolean
  className?: string
  centerBeforeOpen?: boolean
  children: (index: number) => ReactNode
}

export function Reel({
  label, item, entries, active, select, enabled = true, className, centerBeforeOpen, children,
}: Props) {
  const track = useRef<HTMLOListElement>(null)
  const step = useRef(0)
  const measuredWidth = useRef(0)
  const position = useRef(active)
  const last = entries.length - 1

  useLayoutEffect(() => {
    position.current = active
  }, [active])

  useLayoutEffect(() => {
    if (!enabled) return
    const el = track.current!
    // Re-center the same entry on rotation and when returning from a detail page.
    const measure = () => {
      measuredWidth.current = el.clientWidth
      step.current = (el.scrollWidth - measuredWidth.current) / Math.max(1, last)
      el.scrollLeft = position.current * step.current
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)

    // A touch release can occasionally leave the browser between snap points
    // without a scrollend event. Let native momentum finish before correcting.
    let timer: number | undefined
    function cancel() {
      clearTimeout(timer)
      timer = undefined
    }
    function settle() {
      timer = undefined
      const distance = step.current
      if (!distance || el.clientWidth !== measuredWidth.current) return
      const left = Math.max(0, Math.min(last, Math.round(el.scrollLeft / distance))) * distance
      if (Math.abs(left - el.scrollLeft) < 2) return
      el.scrollTo({
        left,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      })
    }
    function schedule() {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 180)
    }
    function release(event: TouchEvent) {
      if (!event.touches.length) schedule()
    }
    function scrolling() {
      if (timer !== undefined) schedule()
    }
    el.addEventListener("touchstart", cancel, { passive: true })
    el.addEventListener("touchend", release, { passive: true })
    el.addEventListener("touchcancel", release, { passive: true })
    el.addEventListener("scroll", scrolling, { passive: true })
    return () => {
      resize.disconnect()
      cancel()
      el.removeEventListener("touchstart", cancel)
      el.removeEventListener("touchend", release)
      el.removeEventListener("touchcancel", release)
      el.removeEventListener("scroll", scrolling)
    }
  }, [enabled, last])

  function move(i: number) {
    if (!enabled || i < 0 || i > last) return
    track.current?.scrollTo({
      left: i * step.current,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return (
    <div
      className={className ?? "reel"}
      role={enabled ? "group" : undefined}
      aria-roledescription={enabled ? "carousel" : undefined}
      aria-label={enabled ? label : undefined}
      onKeyDown={(e) => {
        if (!enabled || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
        e.preventDefault()
        const next = active + (e.key === "ArrowRight" ? 1 : -1)
        if (next < 0 || next > last) return
        if (track.current?.contains(e.target as Node)) {
          track.current.querySelectorAll("a")[next].focus({ preventScroll: true })
        } else {
          e.currentTarget.querySelectorAll<HTMLButtonElement>(".reel-progress button")[next]
            ?.focus({ preventScroll: true })
        }
        move(next)
      }}
    >
      <ol
        ref={track}
        className="reel-track"
        onScroll={(e) => {
          // Ignore re-snapping against the old width before ResizeObserver runs.
          if (!enabled || !step.current || e.currentTarget.clientWidth !== measuredWidth.current) return
          const nearest = Math.round(e.currentTarget.scrollLeft / step.current)
          const i = Math.max(0, Math.min(last, nearest))
          if (i !== position.current) {
            position.current = i
            select(i)
          }
        }}
      >
        {entries.map((entry, i) => (
          <li
            key={entry.slug}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) move(i)
            }}
            onClickCapture={(e) => {
              if (!centerBeforeOpen || i === active || e.ctrlKey || e.metaKey || e.shiftKey) return
              e.preventDefault()
              e.stopPropagation()
              move(i)
            }}
          >
            {children(i)}
          </li>
        ))}
      </ol>
      {enabled && (
        <div className="reel-controls">
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {entries[active].title}, {active + 1} of {entries.length}
          </span>
          <div className="reel-count">
            <span aria-hidden="true">{number(active + 1)}</span>
            <div className="reel-progress">
              <i aria-hidden="true" style={{ transform: `scaleX(${(active + 1) / entries.length})` }} />
              {entries.map((entry, i) => (
                <button
                  key={entry.slug}
                  type="button"
                  aria-label={`Show ${item} ${i + 1} of ${entries.length}, ${entry.title}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => move(i)}
                />
              ))}
            </div>
            <span aria-hidden="true">{number(entries.length)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
