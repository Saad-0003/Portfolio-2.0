const { sin, cos, exp, sqrt, min, max } = Math
const rows = 100
const stride = rows + 1

// Sample a draped sheet in 3D. Each vertical strip has the same screen x,
// so it can be shaded and depth-tested without tessellating into triangles.
export function createCloth(preview: boolean) {
  const cols = preview ? 112 : 200
  const y = new Float32Array((cols + 1) * stride)
  const z = new Float32Array(y.length)
  const tone = new Float32Array(y.length)
  const edge = new Float32Array(stride)
  const surface = document.createElement("canvas")
  const raster = surface.getContext("2d")!
  let image: ImageData
  let depth = new Float32Array(0)
  // A repeatable plain weave, anchored to material coordinates as the folds move.
  const weave = new Int8Array(128 * 128)
  for (let i = 0; i < weave.length; i++) {
    const x = i % 128, y = i >> 7
    const over = ((x >> 1) + (y >> 1)) % 2
    const yarn = (over ? x : y) % 2
    const fleck = (Math.imul(i ^ (i >> 4), 2654435761) >>> 28) - 8
    weave[i] = (yarn ? 5 : -5) + fleck * 0.7
  }

  return function cloth(
    ctx: CanvasRenderingContext2D, time: number, pin: { x: number; y: number },
    held: boolean, age: number,
  ) {
    const { width: w, height: h } = ctx.canvas
    const resolution = min(1, (preview ? 520 : 1080) / w, 650 / h)
    const width = Math.round(w * resolution), height = Math.round(h * resolution)
    if (!width || !height) return
    if (!image || image.width !== width || image.height !== height) {
      surface.width = width
      surface.height = height
      image = raster.createImageData(width, height)
      depth = new Float32Array(height)
    }
    const pixels = image.data
    pixels.fill(0)
    const aspect = w / h
    for (let i = 0; i <= cols; i++) {
      const u = i / cols
      for (let j = 0; j <= rows; j++) {
        const v = j / rows, k = i * stride + j
        const a = u * 8 - 2.4 * v - time * 0.65
        const fold = 19 * u + 2.4 * v + 1.7 * sin(4 * v + 3 * u - time * 0.55)
        const ripple = 36 * u - 6 * v + 1.6 * sin(a) + time * 0.75
        const crease = 2 * fold + 2.1 * sin(5 * v + a)
        const x = 0.09 + 0.82 * u
        let py = 0.5 + (v - 0.5) * (0.56 + 0.036 * sin(a))
          - 0.13 * (u - 0.5) + 0.082 * sin(a + 0.35) + 0.03 * cos(fold)
          + 0.014 * sin(ripple) + 0.009 * sin(crease)
        let pz = 0.1 * cos(a) + 0.054 * sin(fold) + 0.015 * cos(crease)
          + 0.012 * sin(ripple) + 0.028 * cos(v * 8 - 2.5 * u)
          + 0.004 * sin(72 * u + 9 * v - time + 1.8 * sin(fold))
        if (held || age < 3.5) {
          const dx = (pin.x - x + 0.15 * (py - 0.5)) * aspect, dy = pin.y - py
          const r = sqrt(dx * dx + dy * dy)
          const lift = held ? 0.16 * exp(-18 * r * r)
            : 0.115 * cos(27 * r - 11 * age) * exp(-1.9 * age - 14 * (r - age * 0.33) ** 2)
          py -= lift
          pz += lift * 1.4
        }
        y[k] = py
        z[k] = pz
      }
    }

    // Broad diffuse light and soft reflected light keep the cotton matte.
    for (let i = 0; i <= cols; i++) {
      const left = i ? stride : 0, right = i < cols ? stride : 0
      const dx = aspect * 0.82 * (left + right) / (stride * cols)
      for (let j = 0; j <= rows; j++) {
        const k = i * stride + j
        const top = j ? k - 1 : k, bottom = j < rows ? k + 1 : k
        const dy = y[bottom] - y[top], dz = z[bottom] - z[top]
        const nx = (y[k + right] - y[k - left]) * dz - (z[k + right] - z[k - left]) * dy
        const ny = -dx * dz, nz = dx * dy
        const inv = (nz < 0 ? -1 : 1) / sqrt(nx * nx + ny * ny + nz * nz + 1e-15)
        const diffuse = (-0.43 * nx - 0.56 * ny + 0.71 * nz) * inv
        const ambient = 174 + 96 * z[k] - 12 * (j / rows)
        tone[k] = min(248, ambient + 78 * diffuse)
      }
    }

    // The free edges curl as the sheet moves. Vary the visible extent
    // along the weft instead of clipping the ends into straight lines.
    const span = width * 0.82
    for (let j = 0; j <= rows; j++) {
      const hem = j / rows - 0.5
      edge[j] = 0.026 * hem + 0.011 * sin(hem * 9 + time) + 0.025
    }
    for (let x = Math.ceil(width * 0.09); x < width * 0.91; x++) {
      const u = (x - width * 0.09) / span * cols
      const i = min(cols - 1, Math.floor(u)), f = u - i
      depth.fill(-1)
      let py = 0, pz = 0, shade = 0
      for (let j = 0; j <= rows; j++) {
        const k = i * stride + j
        const nextY = height * (y[k] + (y[k + stride] - y[k]) * f)
        const nextZ = z[k] + (z[k + stride] - z[k]) * f
        const nextTone = tone[k] + (tone[k + stride] - tone[k]) * f
        if (j && nextY !== py) {
          const from = max(0, Math.ceil(min(py, nextY)))
          const to = min(height, Math.ceil(max(py, nextY)))
          const inv = 1 / (nextY - py)
          const u0 = u / cols
          const inside = min(u0 - edge[j], 0.95 + edge[j] - u0)
          if (inside < -0.005) {
            py = nextY
            pz = nextZ
            shade = nextTone
            continue
          }
          for (let row = from; row < to; row++) {
            const v = (row - py) * inv
            const distance = pz + v * (nextZ - pz)
            if (distance < depth[row]) continue
            const hem = edge[j - 1] + v * (edge[j] - edge[j - 1])
            const coverage = min(1, (u0 - hem) * span, (0.95 + hem - u0) * span)
            if (coverage <= 0) continue
            depth[row] = distance
            const along = (j - 1 + v) / rows
            const threads = Math.floor(along * height * 0.56)
            const fiber = weave[((threads & 127) << 7) + (x & 127)]
            const seam = min((u0 - hem) * span, (0.95 + hem - u0) * span,
              min(along, 1 - along) * height * 0.56)
            const border = preview ? 4 : 8
            const stitch = seam < border ? -9 : seam < border + 1 ? -32 : seam < border + 2 ? 8 : 0
            const color = shade + v * (nextTone - shade) + fiber + stitch
            const index = (row * width + x) * 4
            // Chartreuse studio light on the preview, neutral cotton in the study.
            pixels[index] = preview ? color * 1.14 - 44 : color
            pixels[index + 1] = preview ? color * 1.14 - 22 : color
            pixels[index + 2] = preview ? color * 1.18 - 126 : color - 3
            pixels[index + 3] = coverage * 255
          }
        }
        py = nextY
        pz = nextZ
        shade = nextTone
      }
    }
    raster.putImageData(image, 0, 0)
    ctx.save()
    if (preview) {
      ctx.translate(w / 2, h / 2)
      ctx.rotate(-0.18)
      ctx.scale(1.36, 1.36)
      ctx.translate(-w / 2, -h / 2)
    }
    ctx.transform(1, 0, -0.15 * aspect, 1, 0.075 * w, 0)
    ctx.drawImage(surface, 0, 0, w, h)
    ctx.restore()
  }
}
