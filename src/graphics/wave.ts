export function randomSequence(seed = 16308) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Pairs of projected rim curves, sampled at 100-unit intervals along the flow.
// Each cross section rolls between the two rims, including through inversions.
const sheets = [
  [
    [542, 518, 493, 532, 620, 665, 681, 658, 601, 584, 595, 506, 466, 501, 566, 519, 441],
    [541, 516, 482, 410, 512, 529, 563, 529, 486, 442, 327, 240, 249, 422, 431, 377, 322],
  ],
  [
    [562, 519, 494, 536, 618, 684, 763, 748, 687, 658, 674, 520, 455, 491, 566, 524, 450],
    [560, 529, 493, 550, 580, 584, 594, 539, 485, 451, 322, 217, 222, 407, 434, 365, 341],
  ],
  [
    [554, 524, 489, 416, 532, 514, 471, 468, 487, 432, 340, 276, 310, 423, 430, 381, 338],
    [552, 520, 493, 541, 607, 629, 654, 628, 580, 592, 595, 535, 472, 500, 571, 524, 450],
  ],
  [
    [546, 526, 486, 397, 501, 518, 425, 422, 442, 306, 248, 237, 274, 374, 423, 360, 325],
    [540, 526, 493, 569, 635, 682, 690, 656, 603, 564, 477, 363, 394, 432, 427, 390, 361],
  ],
  [
    [550, 526, 481, 532, 633, 667, 689, 641, 589, 564, 501, 596, 607, 662, 651, 557, 463],
    [543, 521, 490, 554, 583, 593, 575, 533, 482, 440, 330, 205, 231, 437, 563, 505, 435],
  ],
  [
    [545, 523, 478, 390, 464, 550, 561, 538, 484, 454, 357, 243, 255, 431, 541, 505, 426],
    [554, 529, 483, 419, 474, 552, 571, 542, 484, 454, 352, 221, 245, 441, 544, 523, 442],
  ],
]
function spline(ys: number[], x: number) {
  const i = Math.floor(x),
    t = x - i
  const a = ys[Math.max(i - 1, 0)],
    b = ys[i],
    c = ys[i + 1],
    d = ys[Math.min(i + 2, 16)]
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

export function wave(count: number) {
  const random = randomSequence()
  const position = new Float32Array(count * 3)
  const grain = new Float32Array(count * 4)
  const gaussian = () => (random() + random() + random() + random() - 2) * 1.73
  for (let i = 0; i < count; i++) {
    const r = random()
    const band = r < 0.29 ? 0 : r < 0.49 ? 1 : r < 0.68 ? 2 : r < 0.83 ? 3 : r < 0.94 ? 4 : 5
    const rims = sheets[band]
    const u = random(),
      x = 0.55 + 14.72 * (u + 0.043 * Math.sin(u * 2 * Math.PI) + 0.036 * Math.sin(u * Math.PI))
    const phase = random() * Math.PI * 2
    const v = phase + x * 0.48,
      depth = Math.sin(v)
    const a = spline(rims[0], x),
      b = spline(rims[1], x)
    const crest = Math.exp(-(((x - 10.6) / 2.2) ** 2))
    const dust = random() < 0.21 - 0.075 * crest
    const scatter = dust ? 21 + random() * 19 : 1.25 + random() ** 2 * 6
    const cosine = Math.cos(v)
    const roll = Math.sign(cosine) * (1 - (1 - Math.abs(cosine)) ** (2.45 + 2.2 * crest))
    const y =
      a +
      (b - a) * (0.5 + 0.5 * roll) +
      (1 - roll * roll) * (12 * Math.sin(x * 1.6 + band) + 6 * Math.sin(phase * 8 + x))
    const tail = Math.min(1, Math.pow(Math.sin(u * Math.PI), 0.33) * 1.4)
    const taper = band === 5 ? Math.min(1, Math.abs(x - 5) * 0.6) : 1
    position[3 * i] = (x * 100 + gaussian() * scatter * 0.4) / 1586
    position[3 * i + 1] = (y + gaussian() * scatter) / 992
    position[3 * i + 2] = depth
    const highlight = 0.88 + 0.36 * crest * Math.abs(roll)
    grain[4 * i] = phase
    grain[4 * i + 1] = (0.35 + 0.65 * random()) * tail * taper * (dust ? 0.73 : highlight)
    grain[4 * i + 2] = 1.24 + random() * 1.54
    grain[4 * i + 3] = band
  }
  return { position, grain }
}

export function mobileScale(w: number, h: number) {
  // Keep the folds proportional to the width, even on tall phone displays.
  if (w > 1024) return Math.min(1, Math.max(0.6, (w / Math.max(1, h)) * 0.82))
  return Math.min(1, Math.max(0.32, (w / Math.max(1, h)) * 1.04))
}
