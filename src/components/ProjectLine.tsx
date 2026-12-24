import { useLayoutEffect, useRef } from "react"

// A continuous elastic curve with a little slack and a weighted midpoint.
export function ProjectLine({ slug }: { slug: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const position = useRef<number[]>([])

  useLayoutEffect(() => {
    const layer = svg.current!
    const stage = layer.parentElement!
    const name = stage.querySelector<HTMLElement>(".project-name[data-active]")!
    const card = stage.querySelector<HTMLElement>(".project-card")!
    const curve = layer.querySelector("path")!
    const [start, end] = layer.querySelectorAll("circle")
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0, last = 0, pull = 0, sag = 0
    let goal: number[] = []
    let mid = 0
    const point = position.current

    function draw(now: number) {
      frame = 0
      const dt = last ? Math.min(50, now - last) : 16
      last = now
      const follow = reduced.matches ? 1 : 1 - Math.exp(-dt / 68)
      let moving = false
      goal.forEach((value, i) => {
        const diff = value - (point[i] ?? value)
        point[i] = value - diff * (1 - follow)
        if (Math.abs(diff) > .15) moving = true
      })
      const [x, y, right, targetY] = point
      const span = right - x
      const tension = Math.min(50, span * .1) + pull * Math.min(1, span / 270)
      sag += (tension - sag) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 112))
      const bend = Math.min(Math.abs(y - targetY) * .6, span * .24)
      curve.setAttribute("d", `M${x} ${y} C${x + span * .35} ${y + sag - bend}
        ${right - span * .32} ${targetY + sag + bend} ${right} ${targetY}`)
      start.setAttribute("cx", String(x))
      start.setAttribute("cy", String(y))
      end.setAttribute("cx", String(right))
      end.setAttribute("cy", String(targetY))
      if (!reduced.matches && (moving || Math.abs(tension - sag) > .15)) request()
      else last = 0
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function measure() {
      const origin = layer.getBoundingClientRect()
      const a = name.getBoundingClientRect()
      // Ignore the temporary entrance transform when anchoring the endpoint.
      const cardLeft = card.offsetLeft
      const margin = Math.min(24, (cardLeft + origin.left - a.right) / 9)
      goal = [a.right + margin - origin.left, a.top + a.height / 2 - origin.top,
        cardLeft - margin, card.offsetTop]
      mid = (a.top + a.bottom) / 2
      request()
    }
    function move(event: PointerEvent) {
      if (reduced.matches || event.pointerType !== "mouse") return
      pull = Math.max(-30, Math.min(30, (event.clientY - mid) * .45))
      request()
    }
    const resize = new ResizeObserver(measure)
    for (const el of [stage, name, card]) resize.observe(el)
    stage.addEventListener("pointermove", move)
    reduced.addEventListener("change", measure)
    measure()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      stage.removeEventListener("pointermove", move)
      reduced.removeEventListener("change", measure)
    }
  }, [slug])

  return (
    <svg ref={svg} className="project-line" aria-hidden>
      <path stroke="currentColor" fill="none" />
      <circle r="3.4" /><circle r="3.4" />
    </svg>
  )
}
