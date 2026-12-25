export function randomSequence(seed = 16308) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Projected seams of the same twisted sheet. The two middle folds cross the
// outer ones at the leading edge and again just before the high crest.
const seams = [
  [0.14, 0.045, 0.081, 0.159, 0.193, 0.161, 0.09, 0.017, -0.046, -0.084, -0.078],
  [0.14, 0.049, 0.102, 0.214, 0.268, 0.253, 0.173, 0.049, -0.067, -0.129, -0.078],
  [0.14, 0.037, 0.069, 0.117, 0.112, 0.065, -0.047, -0.183, -0.254, -0.227, -0.078],
  [0.14, 0.021, 0.042, 0.09, 0.093, 0.045, -0.096, -0.241, -0.324, -0.277, -0.078],
  [0.14, 0.056, 0.084, 0.135, 0.142, 0.103, 0.009, -0.106, -0.18, -0.177, -0.078],
]

export const bands = seams.length - 1

export function seam(t: number, index: number) {
  const ys = seams[index]
  const i = Math.min(9, Math.floor(t * 10)), f = t * 10 - i
  const a = ys[i - 1] ?? 0.38, b = ys[i], c = ys[i + 1], d = ys[i + 2] ?? 2 * c - b + .09
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}

export function wave(count: number) {
  const random = randomSequence()
  const position = new Float32Array(count * 3)
  const grain = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const t = random(), angle = random() * Math.PI * 2
    const band = Math.floor(random() * bands)
    const v = 0.5 - 0.5 * Math.cos(angle)
    const dust = random() < 0.16
    const spread = (dust ? 0.041 : 0.007) * (0.35 + Math.sin(Math.PI * t))
    const a = seam(t, band), b = seam(t, band + 1)
    position[3 * i] = 0.02 + 0.96 * t + (random() - 0.5) * spread * 0.35
    position[3 * i + 1] = 0.5 + a + (b - a) * v + (random() + random() - 1) * spread
    position[3 * i + 2] = Math.sin(angle)
    const tail = Math.min(1, Math.sin(t * Math.PI) ** 0.45 * 1.7)
    grain[4 * i] = angle
    grain[4 * i + 1] = (0.19 + 0.62 * random()) * tail * (dust ? 0.56 : 1)
    grain[4 * i + 2] = 0.82 + random() * 1.5
    grain[4 * i + 3] = band + v
  }
  return { position, grain }
}

export function mobileScale(w: number, h: number) {
  return Math.min(1, Math.max(0.32, (w / Math.max(1, h)) * 1.04))
}

// On a phone, optically center the asymmetric crest between the nav and footer.
export function heroCenter(w: number, h: number) {
  return 0.5 - 0.042 * Math.max(0, Math.min(1, (h / Math.max(1, w) - 1) / 0.8))
}
