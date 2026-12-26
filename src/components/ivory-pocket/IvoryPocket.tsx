"use client"

import Image from "next/image"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { adjacent, crop, zoomBy, type Photo } from "./album"
import { useDevice } from "./useDevice"
import styles from "./pocket.module.css"

type Frame = { photo: Photo, image: HTMLImageElement }

function Picture({ frame, zoom, pixels, caption }: {
  frame: Frame
  zoom: number
  pixels: boolean
  caption: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { photo, image } = frame
  const { x, y, w, h } = crop(photo, zoom)
  useLayoutEffect(() => {
    if (!pixels) return
    const surface = canvas.current!
    surface.getContext("2d")?.drawImage(image, x, y, w, h, 0, 0, surface.width, surface.height)
  }, [image, pixels, x, y, w, h])

  return (
    <>
      <Image unoptimized loading="eager" src={photo.src} width={photo.width} height={photo.height}
        alt={photo.alt} draggable={false}
        style={{
          left: -100 * x / w + "%", top: -100 * y / h + "%",
          width: 100 * photo.width / w + "%", height: 100 * photo.height / h + "%",
          opacity: pixels ? 0 : 1,
        }}
      />
      {pixels && <canvas ref={canvas} width={74} height={60} aria-hidden="true" />}
      {caption && photo.caption && <span className={styles.caption}>{photo.caption}</span>}
    </>
  )
}

export function IvoryPocket({ photos }: { photos: readonly Photo[] }) {
  const slot = useDevice()
  const help = useId()
  const [id, setId] = useState<string | undefined>(photos[0]?.id)
  const [zoom, setZoom] = useState(100)
  const [caption, setCaption] = useState(false)
  const [pixels, setPixels] = useState(false)
  const [power, setPower] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [manual, setManual] = useState("")
  const [frame, setFrame] = useState<Frame>()
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const total = photos.length
  const usable = photos.filter(photo => !failed.has(photo.src))
  const current = photos.find(photo => photo.id === id) ?? usable[0] ?? photos[0]
  const index = photos.indexOf(current)
  const broken = current && failed.has(current.src)
  const ready = power && !!current && !broken && frame?.photo.src === current.src
  const navigate = power && total > 1
  const play = navigate && usable.length > 0

  if (current?.id !== id) {
    setId(current?.id)
    setZoom(100)
  }
  if (playing && !play) setPlaying(false)

  useEffect(() => {
    if (!power || !current || broken) return
    let cancelled = false
    const image = new window.Image()
    image.src = current.src
    image.decode().then(() => {
      if (cancelled) return
      setFrame({ photo: current, image })
      if (total > 1) {
        const next = photos[adjacent(index, 1, total)]
        if (!failed.has(next.src)) new window.Image().src = next.src
      }
    }, () => {
      if (!cancelled) setFailed(previous => new Set(previous).add(current.src))
    })
    return () => { cancelled = true }
  }, [power, current, broken, index, total, photos, failed])

  // A manual change replaces the effect, so the new frame gets a full interval.
  useEffect(() => {
    if (!playing) return
    let visible = false
    let timer: number
    function schedule() {
      window.clearTimeout(timer)
      if (visible && !document.hidden) {
        timer = window.setTimeout(() => {
          setZoom(100)
          setId(photos[adjacent(index, 1, total)].id)
        }, 3100)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(slot.current!)
    document.addEventListener("visibilitychange", schedule)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [playing, photos, total, index, slot])

  const pad = (n: number) => String(n).padStart(Math.max(2, String(total).length), "0")
  function step(direction: number) {
    if (!navigate) return
    const target = adjacent(index, direction, total)
    setId(photos[target].id)
    setZoom(100)
    setManual(`Photo ${target + 1} of ${total}. ${photos[target].alt}`)
  }

  const directions = [
    { key: "ArrowLeft", name: "Previous photo", mark: "‹", enabled: navigate, run: () => step(-1) },
    { key: "ArrowRight", name: "Next photo", mark: "›", enabled: navigate, run: () => step(1) },
    { key: "ArrowUp", name: "Zoom in", mark: "+", enabled: ready, run: () => setZoom(z => zoomBy(z, 1)) },
    { key: "ArrowDown", name: "Zoom out", mark: "−", enabled: ready, run: () => setZoom(z => zoomBy(z, -1)) },
  ]

  return (
    <div ref={slot} className={styles.slot} role="group" aria-label="Ivory Pocket" aria-describedby={help}
      onKeyDown={event => {
        if (event.metaKey || event.altKey || event.ctrlKey) return
        const direction = directions.find(d => d.key === event.key)
        if (direction?.enabled) {
          event.preventDefault()
          direction.run()
        }
      }}>
      <span id={help} className="sr-only">
        Left and right change photos. Up and down zoom. A toggles captions and B toggles pixels.
        Start plays the slideshow. PWR turns the screen on or off.
      </span>
      <span className="sr-only" role="status">{power && manual}</span>
      <div className={styles.scale}>
        <div className={styles.shell} data-power={power}>
          <div className={styles.bezel}>
            <div className={styles.window}>
              <div className={styles.display} aria-hidden={!power}>
                {broken ? <span>Photo unavailable</span> : current && frame &&
                  <Picture frame={frame} zoom={zoom} pixels={pixels} caption={power && caption} />}
              </div>
              <button type="button" aria-label="Advance photo" disabled={!navigate} onClick={() => step(1)} />
            </div>
            <div className={styles.strip}>
              <span>SA / MEMORY</span>
              {power && <span>{pad(index + 1)} / {pad(total)}</span>}
            </div>
          </div>
          <div className={styles.pad}>
            {directions.map(d => (
              <button key={d.key} type="button" aria-label={d.name} disabled={!d.enabled}
                onClick={d.run}><span>{d.mark}</span></button>
            ))}
          </div>
          <button className={styles.a} type="button" aria-label="A — Captions" aria-pressed={caption}
            disabled={!ready} onClick={() => setCaption(value => !value)}><span>A</span></button>
          <button className={styles.b} type="button" aria-label="B — Pixel mode" aria-pressed={pixels}
            disabled={!ready} onClick={() => setPixels(value => !value)}><span>B</span></button>
          <button className={styles.power} type="button" aria-label="PWR — Power" aria-pressed={power}
            onClick={() => { setPlaying(false); setPower(value => !value); setManual("") }}>
            <span><i />PWR</span>
          </button>
          <button className={styles.start} type="button" aria-label={playing ? "Stop slideshow" : "Start slideshow"}
            aria-pressed={playing} disabled={!play} onClick={() => setPlaying(value => !value)}>
            <span><i />{playing ? "STOP" : "START"}</span>
          </button>
          <div className={styles.speaker} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
