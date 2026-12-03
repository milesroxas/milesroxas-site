import type { ExplorableLayer, ExplorableSpec } from '../../spec/explorable'
import { colorSlotDemand, EXPLORABLE_VARIABLES, slotMap } from '../../spec/explorable-slots'
import { compileExpression, type Evaluate, type ExpressionSource } from '../../spec/expression'

/**
 * Everything about an explorable that is math, not drawing: compiled
 * expressions, the data-to-world mapping, the camera basis and the axis
 * labels. Pure and React-free, so the server poster, the live SVG fallback and
 * the WebGL scene all frame and evaluate the scene identically.
 */

export type CameraState = { azimuth: number; elevation: number; zoom: number }
export type Vec3 = [number, number, number]

/** World box: x and depth span [-1, 1], height [0, BOX_HEIGHT]. */
export const BOX_HEIGHT = 1.2
export const BOX_CENTER: Vec3 = [0, BOX_HEIGHT / 2, 0]
/** Half the visible height at zoom 1, with room around the box for its labels. */
export const VIEW_HALF_HEIGHT = 1.62
export const VIEW_ASPECT = 4 / 3

export const DEFAULT_CAMERA: CameraState = { azimuth: -35, elevation: 28, zoom: 1 }

const SLOT = (name: (typeof EXPLORABLE_VARIABLES)[number]) => EXPLORABLE_VARIABLES.indexOf(name)
const X = SLOT('x')
const Y = SLOT('y')
const Z = SLOT('z')
const T = SLOT('t')
const I = SLOT('i')
const DZDX = SLOT('dzdx')
const DZDY = SLOT('dzdy')

type Range = readonly [number, number]

const compile = (
  source: ExpressionSource | undefined,
  slots: Map<string, number>,
  fallback = 0,
): Evaluate => {
  if (source === undefined) return () => fallback
  const { expression } = compileExpression(source, slots)
  // The spec was validated against the same compiler; a stale row draws flat rather than throwing.
  return expression?.evaluate ?? (() => fallback)
}

type CompiledLayer =
  | { type: 'surface'; z: Evaluate; resolution: number }
  | { type: 'curve'; x: Evaluate; y: Evaluate; z: Evaluate; t: Range; samples: number }
  | { type: 'points' }
  | { type: 'bars' }
  | {
      type: 'path'
      on: number
      startX: Evaluate
      startY: Evaluate
      nextX: Evaluate
      nextY: Evaluate
      iterations: Evaluate
    }
  | {
      type: 'vectors'
      on: number
      u: Evaluate
      v: Evaluate
      w: Evaluate
      level: Evaluate
      density: number
    }

type CompiledMarker =
  | { kind: 'follows'; layer: number }
  | { kind: 'on'; layer: number; x: Evaluate; y: Evaluate }
  | { kind: 'free'; x: Evaluate; y: Evaluate; z: Evaluate }

export type ExplorableModel = ReturnType<typeof explorableModel>

/** Series slot (1 to 4) per layer; a grouped points layer gets one per group. */
const assignColors = (layers: ExplorableLayer[]): number[][] => {
  const taken = new Set<number>(layers.flatMap((layer) => (layer.color ? [layer.color] : [])))
  let next = 1
  const free = () => {
    while (taken.has(next) && next < 4) next++
    const slot = next
    taken.add(slot)
    return slot
  }
  return layers.map((layer) => {
    const demand = colorSlotDemand(layer)
    if (!demand) return []
    if (layer.color && demand === 1) return [layer.color]
    return Array.from({ length: demand }, free)
  })
}

export function explorableModel(spec: ExplorableSpec) {
  const params = spec.params ?? []
  const paramIds = params.map((param) => param.id)
  const slots = (...names: (typeof EXPLORABLE_VARIABLES)[number][]) => slotMap(names, paramIds)
  const layerIndex = new Map(spec.layers.map((layer, index) => [layer.id, index]))

  const layers: CompiledLayer[] = spec.layers.map((layer) => {
    switch (layer.type) {
      case 'surface':
        return {
          type: 'surface',
          z: compile(layer.z, slots('x', 'y')),
          resolution: layer.resolution ?? 64,
        }
      case 'curve':
        return {
          type: 'curve',
          x: compile(layer.x, slots('t')),
          y: compile(layer.y, slots('t')),
          z: compile(layer.z, slots('t')),
          t: layer.t,
          samples: layer.samples ?? 200,
        }
      case 'path': {
        const next = slots('x', 'y', 'z', 'i', 'dzdx', 'dzdy')
        return {
          type: 'path',
          on: layerIndex.get(layer.on) ?? -1,
          startX: compile(layer.start.x, slots()),
          startY: compile(layer.start.y, slots()),
          nextX: compile(layer.next.x, next),
          nextY: compile(layer.next.y, next),
          iterations: compile(layer.iterations, slots()),
        }
      }
      case 'vectors': {
        const at = slots('x', 'y', 'z')
        return {
          type: 'vectors',
          on: layer.on ? (layerIndex.get(layer.on) ?? -1) : -1,
          u: compile(layer.u, at),
          v: compile(layer.v, at),
          w: compile(layer.w, at),
          level: compile(layer.level, slots(), Number.NaN),
          density: layer.density ?? 10,
        }
      }
      default:
        return { type: layer.type }
    }
  })

  const markers: CompiledMarker[] = (spec.markers ?? []).map((marker) => {
    if (marker.follows !== undefined)
      return { kind: 'follows', layer: layerIndex.get(marker.follows) ?? -1 }
    const x = compile(marker.x, slots())
    const y = compile(marker.y, slots())
    if (marker.on !== undefined) return { kind: 'on', layer: layerIndex.get(marker.on) ?? -1, x, y }
    return { kind: 'free', x, y, z: compile(marker.z, slots()) }
  })

  const scope = new Float64Array(EXPLORABLE_VARIABLES.length + params.length)
  const xDomain = spec.axes.x.domain
  const yDomain = spec.axes.y.domain

  /** A tour stop is absolute: each param's own value, then whatever the stop sets. */
  const paramsAt = (stop: number): number[] => {
    const values = spec.tour?.[stop]?.set ?? {}
    return params.map((param) => values[param.id] ?? param.value)
  }
  const startParams = () => paramsAt(0)

  const model = {
    spec,
    params,
    paramIndex: new Map(paramIds.map((paramId, index) => [paramId, index])),
    layerIndex,
    colors: assignColors(spec.layers),
    xDomain,
    yDomain,
    /** Fixed for the life of the figure, so the box never rescales under the reader's hand. */
    zDomain: (spec.axes.z.domain ?? [0, 0]) as Range,
    paramsAt,
    startParams,
    startCamera: (): CameraState => ({
      ...DEFAULT_CAMERA,
      ...stripUndefined(spec.camera ?? {}),
      ...stripUndefined(spec.tour?.[0]?.camera ?? {}),
    }),
    startVisible: (): boolean[] => visibleAt(spec, 0),
    bindParams(values: readonly number[]) {
      values.forEach((value, index) => {
        scope[EXPLORABLE_VARIABLES.length + index] = value
      })
    },
    surfaceAt(layer: number, x: number, y: number): number {
      const compiled = layers[layer]
      if (compiled?.type !== 'surface') return Number.NaN
      scope[X] = x
      scope[Y] = y
      return compiled.z(scope)
    },
    layers,
    markers,
    scope,
  }
  if (!spec.axes.z.domain) model.zDomain = fitZDomain(model, startParams())
  return model
}

const stripUndefined = <T extends object>(value: T): Partial<T> =>
  Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as Partial<T>

export const visibleAt = (spec: ExplorableSpec, stop: number): boolean[] => {
  const show = spec.tour?.[stop]?.show
  return spec.layers.map((layer) => !show || show.includes(layer.id))
}

const lerp = (range: Range, at: number) => range[0] + (range[1] - range[0]) * at

/** A domain that holds every height the first view draws, padded and rounded outward. */
function fitZDomain(model: ExplorableModel, params: number[]): Range {
  const scene = evaluateScene(model, params, { surfaceResolution: 24, curveSamples: 80 })
  let low = Number.POSITIVE_INFINITY
  let high = Number.NEGATIVE_INFINITY
  const take = (value: number) => {
    if (!Number.isFinite(value)) return
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  for (const layer of scene.layers) {
    if (layer.type === 'surface') layer.heights.forEach(take)
    if (layer.type === 'curve' || layer.type === 'path')
      for (let index = 2; index < layer.points.length; index += 3)
        take(layer.points[index] as number)
  }
  for (const layer of model.spec.layers) {
    if (layer.type === 'points') for (const point of layer.points) take(point.z)
    if (layer.type === 'bars') for (const bar of layer.bars) take(bar.z)
  }
  if (!Number.isFinite(low)) return [0, 1]
  if (low === high) return [low - 1, high + 1]
  const pad = (high - low) * 0.05
  return [niceFloor(low - pad, high - low), niceCeil(high + pad, high - low)]
}

const niceStep = (span: number, count = 5): number => {
  const raw = span / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const unit = raw / power
  return (unit < 1.5 ? 1 : unit < 3 ? 2 : unit < 7 ? 5 : 10) * power
}
const niceFloor = (value: number, span: number) =>
  Math.floor(value / niceStep(span, 10)) * niceStep(span, 10)
const niceCeil = (value: number, span: number) =>
  Math.ceil(value / niceStep(span, 10)) * niceStep(span, 10)

export type SceneLayer =
  | { type: 'surface'; size: number; heights: Float32Array }
  | { type: 'curve' | 'path'; points: Float32Array }
  | { type: 'points' | 'bars' }
  | { type: 'vectors'; origins: Float32Array; vectors: Float32Array }

export type SceneMarker = { position: Vec3 | null }
export type Scene = { layers: SceneLayer[]; markers: SceneMarker[] }

export type SceneQuality = { surfaceResolution?: number; curveSamples?: number }

/** Heights in data units on an (n + 1)² grid, row-major from (xMin, yMin). */
const sampleSurface = (model: ExplorableModel, index: number, size: number): Float32Array => {
  const heights = new Float32Array((size + 1) * (size + 1))
  for (let row = 0; row <= size; row++) {
    const y = lerp(model.yDomain, row / size)
    for (let col = 0; col <= size; col++)
      heights[row * (size + 1) + col] = model.surfaceAt(index, lerp(model.xDomain, col / size), y)
  }
  return heights
}

const slope = (model: ExplorableModel, layer: number, x: number, y: number): [number, number] => {
  const hx = (model.xDomain[1] - model.xDomain[0]) * 1e-3
  const hy = (model.yDomain[1] - model.yDomain[0]) * 1e-3
  return [
    (model.surfaceAt(layer, x + hx, y) - model.surfaceAt(layer, x - hx, y)) / (2 * hx),
    (model.surfaceAt(layer, x, y + hy) - model.surfaceAt(layer, x, y - hy)) / (2 * hy),
  ]
}

const MAX_ITERATIONS = 200

/**
 * Evaluates every layer and marker at one set of param values. Called on every
 * slider tick, so it allocates only its output arrays and reuses one scope.
 */
export function evaluateScene(
  model: ExplorableModel,
  params: readonly number[],
  quality: SceneQuality = {},
): Scene {
  model.bindParams(params)
  const { scope } = model
  const paths: (Float32Array | null)[] = []
  const layers = model.layers.map((layer, index): SceneLayer => {
    switch (layer.type) {
      case 'surface': {
        const size = Math.min(layer.resolution, quality.surfaceResolution ?? layer.resolution)
        return { type: 'surface', size, heights: sampleSurface(model, index, size) }
      }
      case 'curve': {
        const samples = Math.min(layer.samples, quality.curveSamples ?? layer.samples)
        const points = new Float32Array(samples * 3)
        for (let step = 0; step < samples; step++) {
          scope[T] = lerp(layer.t, step / (samples - 1))
          points[step * 3] = layer.x(scope)
          points[step * 3 + 1] = layer.y(scope)
          points[step * 3 + 2] = layer.z(scope)
        }
        return { type: 'curve', points }
      }
      case 'path': {
        const points = walkPath(model, layer)
        paths[index] = points
        return { type: 'path', points }
      }
      case 'vectors':
        return { type: 'vectors', ...sampleVectors(model, layer) }
      default:
        return { type: layer.type }
    }
  })
  model.bindParams(params)
  const markers = model.markers.map((marker): SceneMarker => {
    if (marker.kind === 'follows') {
      const points = paths[marker.layer]
      if (!points || points.length < 3) return { position: null }
      const end = points.length - 3
      return {
        position: [points[end] as number, points[end + 1] as number, points[end + 2] as number],
      }
    }
    const x = marker.x(scope)
    const y = marker.y(scope)
    const z = marker.kind === 'on' ? model.surfaceAt(marker.layer, x, y) : marker.z(scope)
    return { position: [x, y, z].every(Number.isFinite) ? [x, y, z] : null }
  })
  return { layers, markers }
}

function walkPath(
  model: ExplorableModel,
  layer: Extract<CompiledLayer, { type: 'path' }>,
): Float32Array {
  const { scope } = model
  const count = Math.max(0, Math.min(MAX_ITERATIONS, Math.floor(layer.iterations(scope))))
  let x = layer.startX(scope)
  let y = layer.startY(scope)
  const out: number[] = []
  for (let step = 0; step <= count; step++) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) break
    x = Math.min(model.xDomain[1], Math.max(model.xDomain[0], x))
    y = Math.min(model.yDomain[1], Math.max(model.yDomain[0], y))
    const z = model.surfaceAt(layer.on, x, y)
    out.push(x, y, z)
    if (step === count) break
    const [dzdx, dzdy] = slope(model, layer.on, x, y)
    scope[X] = x
    scope[Y] = y
    scope[Z] = z
    scope[I] = step
    scope[DZDX] = dzdx
    scope[DZDY] = dzdy
    const nextX = layer.nextX(scope)
    const nextY = layer.nextY(scope)
    x = nextX
    y = nextY
  }
  return Float32Array.from(out)
}

function sampleVectors(model: ExplorableModel, layer: Extract<CompiledLayer, { type: 'vectors' }>) {
  const { scope } = model
  const n = layer.density
  const origins = new Float32Array(n * n * 3)
  const vectors = new Float32Array(n * n * 3)
  const level = layer.level(scope)
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      const at = (row * n + col) * 3
      const x = lerp(model.xDomain, (col + 0.5) / n)
      const y = lerp(model.yDomain, (row + 0.5) / n)
      const z =
        layer.on >= 0
          ? model.surfaceAt(layer.on, x, y)
          : Number.isFinite(level)
            ? level
            : model.zDomain[0]
      scope[X] = x
      scope[Y] = y
      scope[Z] = z
      origins[at] = x
      origins[at + 1] = y
      origins[at + 2] = z
      vectors[at] = layer.u(scope)
      vectors[at + 1] = layer.v(scope)
      vectors[at + 2] = layer.w(scope)
    }
  return { origins, vectors }
}

const unit = (value: number, range: Range) => (value - range[0]) / (range[1] - range[0])
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Data to world. Out-of-box heights are held at the lid or the floor. */
export const toWorld = (
  model: ExplorableModel,
  x: number,
  y: number,
  z: number,
  out: Vec3 = [0, 0, 0],
): Vec3 => {
  out[0] = unit(x, model.xDomain) * 2 - 1
  out[1] = (Number.isFinite(z) ? clamp01(unit(z, model.zDomain)) : 0) * BOX_HEIGHT
  out[2] = 1 - unit(y, model.yDomain) * 2
  return out
}

/** World units per data unit on each axis: a vector field's arrows are scaled with it. */
export const worldScale = (model: ExplorableModel): Vec3 => [
  2 / (model.xDomain[1] - model.xDomain[0]),
  BOX_HEIGHT / (model.zDomain[1] - model.zDomain[0]),
  -2 / (model.yDomain[1] - model.yDomain[0]),
]

export const heightUnit = (model: ExplorableModel, z: number) =>
  Number.isFinite(z) ? clamp01(unit(z, model.zDomain)) : 0

const RAD = Math.PI / 180

/** The camera's direction from the box centre, and the screen's right and up in world space. */
export function cameraBasis({ azimuth, elevation }: CameraState) {
  const el = Math.min(89.5, Math.max(0.5, elevation)) * RAD
  const az = azimuth * RAD
  const toCamera: Vec3 = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)]
  const right: Vec3 = [Math.cos(az), 0, -Math.sin(az)]
  const up: Vec3 = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)]
  return { right, toCamera, up }
}

export type Basis = ReturnType<typeof cameraBasis>

/** World point to view units, centred on the box: [right, up, toward the camera]. */
export const projectPoint = (basis: Basis, point: Vec3): Vec3 => {
  const dx = point[0] - BOX_CENTER[0]
  const dy = point[1] - BOX_CENTER[1]
  const dz = point[2] - BOX_CENTER[2]
  return [
    dx * basis.right[0] + dy * basis.right[1] + dz * basis.right[2],
    dx * basis.up[0] + dy * basis.up[1] + dz * basis.up[2],
    dx * basis.toCamera[0] + dy * basis.toCamera[1] + dz * basis.toCamera[2],
  ]
}

export type AxisLabel = {
  key: string
  kind: 'tick' | 'title'
  text: string
  position: Vec3
  align: 'start' | 'middle' | 'end'
}

export const ticksFor = (
  axis: { domain?: Range; ticks?: { value: number; label: string }[] },
  range: Range,
) => {
  if (axis.ticks?.length)
    return axis.ticks.map((tick) => ({ value: tick.value, label: tick.label }))
  const step = niceStep(range[1] - range[0], 4)
  const first = Math.ceil(range[0] / step - 1e-9)
  const last = Math.floor(range[1] / step + 1e-9)
  const ticks: { value: number; label: string }[] = []
  for (let k = first; k <= last; k++)
    ticks.push({ value: k * step, label: formatNumber(k * step, step) })
  return ticks
}

/** Tick values for a domain, as world fractions along their edge. */
export const gridTicks = (model: ExplorableModel) => ({
  x: ticksFor(model.spec.axes.x, model.xDomain),
  y: ticksFor(model.spec.axes.y, model.yDomain),
  z: ticksFor(model.spec.axes.z, model.zDomain),
})

const LABEL_GAP = 0.14
const TITLE_GAP = 0.42

/**
 * Tick and title anchors for the current view: x and y on the floor edges
 * nearest the camera, z up the floor corner furthest left on screen, so the
 * labels never sit behind the plot.
 */
export const Z_LABELS_MAX_ELEVATION = 70

export function axisLabels(model: ExplorableModel, camera: CameraState): AxisLabel[] {
  const basis = cameraBasis(camera)
  const nearZ = basis.toCamera[2] >= 0 ? 1 : -1
  const nearX = basis.toCamera[0] >= 0 ? 1 : -1
  const ticks = gridTicks(model)
  const labels: AxisLabel[] = []
  const alignFor = (point: Vec3) => {
    const [sx] = projectPoint(basis, point)
    return Math.abs(sx) < 0.25 ? 'middle' : sx < 0 ? 'end' : 'start'
  }
  for (const tick of ticks.x) {
    const wx = unit(tick.value, model.xDomain) * 2 - 1
    const position: Vec3 = [wx, 0, nearZ * (1 + LABEL_GAP)]
    labels.push({
      key: `x${tick.value}`,
      kind: 'tick',
      text: tick.label,
      position,
      align: 'middle',
    })
  }
  for (const tick of ticks.y) {
    const wz = 1 - unit(tick.value, model.yDomain) * 2
    const position: Vec3 = [nearX * (1 + LABEL_GAP), 0, wz]
    labels.push({
      key: `y${tick.value}`,
      kind: 'tick',
      text: tick.label,
      position,
      align: 'middle',
    })
  }
  const xTitle: Vec3 = [0, 0, nearZ * (1 + TITLE_GAP)]
  const yTitle: Vec3 = [nearX * (1 + TITLE_GAP), 0, 0]
  labels.push({
    key: 'xt',
    kind: 'title',
    text: model.spec.axes.x.label,
    position: xTitle,
    align: alignFor(xTitle),
  })
  labels.push({
    key: 'yt',
    kind: 'title',
    text: model.spec.axes.y.label,
    position: yTitle,
    align: alignFor(yTitle),
  })

  // From near overhead the vertical axis collapses to a point; color and contours carry height.
  if (camera.elevation > Z_LABELS_MAX_ELEVATION) return labels
  const corner = zEdgeCorner(camera)
  const out: [number, number] = [Math.sign(corner[0]) * LABEL_GAP, Math.sign(corner[2]) * LABEL_GAP]
  for (const tick of ticks.z) {
    const position: Vec3 = [
      corner[0] + out[0],
      unit(tick.value, model.zDomain) * BOX_HEIGHT,
      corner[2] + out[1],
    ]
    labels.push({ key: `z${tick.value}`, kind: 'tick', text: tick.label, position, align: 'end' })
  }
  labels.push({
    key: 'zt',
    kind: 'title',
    text: model.spec.axes.z.label,
    position: [corner[0] + out[0], BOX_HEIGHT + 0.16, corner[2] + out[1]],
    align: 'end',
  })
  return labels
}

/** The floor corner whose vertical edge carries the z ticks. */
export const zEdgeCorner = (camera: CameraState): Vec3 => {
  const basis = cameraBasis(camera)
  const corners: Vec3[] = [
    [-1, 0, -1],
    [1, 0, -1],
    [1, 0, 1],
    [-1, 0, 1],
  ]
  return corners.reduce((left, candidate) =>
    projectPoint(basis, candidate)[0] < projectPoint(basis, left)[0] ? candidate : left,
  )
}

const MINUS = '−'

/** Up to three significant digits, a true minus sign, no trailing zeros. */
export function formatNumber(value: number, step?: number): string {
  if (!Number.isFinite(value)) return '–'
  const magnitude = Math.abs(value)
  const decimals =
    step !== undefined && step > 0
      ? Math.min(4, (String(step).split('.')[1] ?? '').length)
      : magnitude >= 100
        ? 0
        : magnitude >= 10
          ? 1
          : 2
  const text = (Math.abs(value) < 10 ** -(decimals + 1) ? 0 : value).toFixed(decimals)
  const trimmed = decimals > 0 && step === undefined ? text.replace(/\.?0+$/, '') : text
  return trimmed.startsWith('-') ? `${MINUS}${trimmed.slice(1)}` : trimmed
}

export const paramStep = (param: { min: number; max: number; step?: number }) =>
  param.step ?? niceStep(param.max - param.min, 100)

/** Half a bar's footprint in world units: a share of the tightest spacing between bars. */
export const barHalfWidth = (model: ExplorableModel, bars: { x: number; y: number }[]) => {
  const spacing = (values: number[], range: readonly [number, number]) => {
    const sorted = [...new Set(values)].sort((a, b) => a - b)
    let gap = range[1] - range[0]
    for (let index = 1; index < sorted.length; index++)
      gap = Math.min(gap, (sorted[index] as number) - (sorted[index - 1] as number))
    return (gap / (range[1] - range[0])) * 2
  }
  const tightest = Math.min(
    spacing(
      bars.map((bar) => bar.x),
      model.xDomain,
    ),
    spacing(
      bars.map((bar) => bar.y),
      model.yDomain,
    ),
  )
  return Math.min(0.12, tightest * 0.32)
}

/** Arrows scaled so the longest fills most of one grid cell, in world units. */
export function arrowSegments(
  model: ExplorableModel,
  layer: Extract<SceneLayer, { type: 'vectors' }>,
): { from: Vec3; to: Vec3 }[] {
  const scale = worldScale(model)
  const count = layer.origins.length / 3
  const density = Math.round(Math.sqrt(count)) || 1
  const world: Vec3[] = []
  let longest = 0
  for (let index = 0; index < count; index++) {
    const v: Vec3 = [
      (layer.vectors[index * 3] as number) * scale[0],
      (layer.vectors[index * 3 + 2] as number) * scale[1],
      (layer.vectors[index * 3 + 1] as number) * scale[2],
    ]
    const length = Math.hypot(v[0], v[1], v[2])
    if (Number.isFinite(length)) longest = Math.max(longest, length)
    world.push(v)
  }
  const fit = longest > 0 ? ((2 / density) * 0.8) / longest : 0
  return world.map((v, index) => {
    const from = toWorld(
      model,
      layer.origins[index * 3] as number,
      layer.origins[index * 3 + 1] as number,
      layer.origins[index * 3 + 2] as number,
    )
    const ok = v.every(Number.isFinite)
    return {
      from,
      to: ok ? [from[0] + v[0] * fit, from[1] + v[1] * fit, from[2] + v[2] * fit] : from,
    }
  })
}
