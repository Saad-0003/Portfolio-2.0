type Crop = { x: number; y: number; w: number; h: number }

// An ordered screen makes midtones read as ink dots, with no random flicker.
const bayer = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]

export function drawScreen(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  crop: Crop,
  pixels: boolean,
  halftone: boolean,
) {
  const context = canvas.getContext("2d")
  if (!context) return
  const { width, height } = canvas
  context.fillStyle = "#101113"
  context.fillRect(0, 0, width, height)
  context.imageSmoothingQuality = "high"
  context.drawImage(image, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height)

  // Keep the crop fixed. Only the pattern and shading of its pixels change.
  const source = context.getImageData(0, 0, width, height).data
  const output = context.createImageData(width, height)
  const data = output.data
  const cell = pixels ? 1 : 2
  let phase = 0
  const paint = () => {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4
        const dot = bayer[((y / cell) & 3) * 4 + ((x / cell) & 3)]
        // Two slow waves move a band of light across the pixel grid in steps.
        const wave = pixels
          ? Math.sin(x * .15 + y * .09 - phase) + .55 * Math.cos(y * .23 + phase)
          : 0
        if (halftone) {
          const luma = source[i] * .3 + source[i + 1] * .59 + source[i + 2] * .11
          const paper = luma + wave * 16 > (dot + .5) * 16
          data[i] = paper ? 247 : 30
          data[i + 1] = paper ? 242 : 29
          data[i + 2] = paper ? 227 : 34
        } else {
          const shade = Math.round(wave * 3) * 4 + dot - 8
          for (let c = 0; c < 3; c++) {
            data[i + c] = Math.round((source[i + c] + shade) / 17) * 17
          }
        }
        data[i + 3] = 255
      }
    }
    context.putImageData(output, 0, 0)
  }
  paint()
  if (!pixels) return

  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  let visible = false
  let timer: number | undefined
  function update() {
    window.clearInterval(timer)
    if (visible && !document.hidden && !motion.matches) {
      timer = window.setInterval(() => {
        phase += Math.PI / 16
        paint()
      }, 125)
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  observer.observe(canvas)
  document.addEventListener("visibilitychange", update)
  motion.addEventListener("change", update)
  return () => {
    observer.disconnect()
    document.removeEventListener("visibilitychange", update)
    motion.removeEventListener("change", update)
    window.clearInterval(timer)
  }
}
