/**
 * Iso-lines of a height grid by marching squares, as segment endpoints in grid
 * units: `[col, row, level]` per endpoint, two per segment. The caller maps
 * grid units to the world, so the server and the canvas share one contour.
 */
export function contourSegments(
  heights: Float32Array,
  size: number,
  count: number,
  range: readonly [number, number],
): [number, number, number][] {
  const n = size + 1
  const out: [number, number, number][] = []
  for (let step = 1; step <= count; step++) {
    const level = range[0] + ((range[1] - range[0]) * step) / (count + 1)
    for (let row = 0; row < size; row++)
      for (let col = 0; col < size; col++) {
        const a = heights[row * n + col] as number
        const b = heights[row * n + col + 1] as number
        const c = heights[(row + 1) * n + col + 1] as number
        const d = heights[(row + 1) * n + col] as number
        if (![a, b, c, d].every(Number.isFinite)) continue
        const crossings: [number, number][] = []
        const edge = (h0: number, h1: number, x0: number, y0: number, x1: number, y1: number) => {
          if (h0 < level === h1 < level) return
          const t = (level - h0) / (h1 - h0)
          crossings.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t])
        }
        edge(a, b, col, row, col + 1, row)
        edge(b, c, col + 1, row, col + 1, row + 1)
        edge(c, d, col + 1, row + 1, col, row + 1)
        edge(d, a, col, row + 1, col, row)
        for (let at = 0; at + 1 < crossings.length; at += 2) {
          const [p, q] = [crossings[at], crossings[at + 1]] as [[number, number], [number, number]]
          out.push([p[0], p[1], level], [q[0], q[1], level])
        }
      }
  }
  return out
}
