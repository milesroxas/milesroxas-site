/**
 * The figure palette as numbers, for the WebGL scene. The SVG renderer reads
 * the same tokens through CSS (`color-mix(in oklab, …)`), so both mix the
 * height ramp in OKLab and a surface reads the same in either.
 */

export type Rgb = [number, number, number]

export type FigurePalette = {
  series: Rgb[]
  rampLow: Rgb
  rampHigh: Rgb
  ink: Rgb
  muted: Rgb
  grid: Rgb
}

export const PALETTE_TOKENS = {
  series: ['--figure-1', '--figure-2', '--figure-3', '--figure-4'],
  rampLow: '--figure-ramp-low',
  rampHigh: '--figure-ramp-high',
  ink: '--foreground',
  muted: '--muted-foreground',
  grid: '--border',
} as const

let probe: CanvasRenderingContext2D | null = null

/** Any CSS color the browser understands (hex, rgb, oklch, a var() chain) as sRGB 0..1. */
const resolveColor = (element: Element, token: string): Rgb => {
  const raw = getComputedStyle(element).getPropertyValue(token).trim() || 'currentColor'
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probe) return [0.5, 0.5, 0.5]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = '#808080'
  probe.fillStyle = raw === 'currentColor' ? getComputedStyle(element).color : raw
  probe.fillRect(0, 0, 1, 1)
  const [r = 128, g = 128, b = 128] = probe.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

export const readPalette = (element: Element): FigurePalette => ({
  series: PALETTE_TOKENS.series.map((token) => resolveColor(element, token)),
  rampLow: resolveColor(element, PALETTE_TOKENS.rampLow),
  rampHigh: resolveColor(element, PALETTE_TOKENS.rampHigh),
  ink: resolveColor(element, PALETTE_TOKENS.ink),
  muted: resolveColor(element, PALETTE_TOKENS.muted),
  grid: resolveColor(element, PALETTE_TOKENS.grid),
})

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

const toOklab = ([r, g, b]: Rgb): Rgb => {
  const lr = toLinear(r)
  const lg = toLinear(g)
  const lb = toLinear(b)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** OKLab to linear sRGB: three.js vertex colors are linear. */
const oklabToLinear = ([L, a, b]: Rgb): Rgb => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clamp = (c: number) => Math.min(1, Math.max(0, c))
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

/** A sampled OKLab ramp in linear RGB, so a vertex color is one table read. */
export const rampTable = (low: Rgb, high: Rgb, size = 64): Float32Array => {
  const a = toOklab(low)
  const b = toOklab(high)
  const table = new Float32Array(size * 3)
  for (let index = 0; index < size; index++) {
    const t = index / (size - 1)
    const [r, g, bl] = oklabToLinear([
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ])
    table[index * 3] = r
    table[index * 3 + 1] = g
    table[index * 3 + 2] = bl
  }
  return table
}

export const linear = ([r, g, b]: Rgb): Rgb => [toLinear(r), toLinear(g), toLinear(b)]
export const gamma = ([r, g, b]: Rgb): Rgb => [toGamma(r), toGamma(g), toGamma(b)]
