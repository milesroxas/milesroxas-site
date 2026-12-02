import { z } from 'zod'
import {
  compileExpression,
  describeExpressionError,
  type ExpressionSource,
  RESERVED_NAMES,
} from './expression'
import { FIGURE_LIMITS } from './limits'
import { duplicateIndexes, id, label, type Report, reporter, specVersion } from './primitives'

/**
 * Explorable spec v1: a 3D scene a reader turns and tunes. The author states
 * what is plotted (layers), what the reader may change (params) and the path
 * through it (tour); the renderer owns camera framing, palette, lighting,
 * type, controls and motion, so every explorable reads as one system.
 */

const LIMITS = FIGURE_LIMITS.explorable

/** Scope slots every compiled expression reads from. Params follow, in spec order. */
export const EXPLORABLE_VARIABLES = ['x', 'y', 'z', 't', 'i', 'dzdx', 'dzdy'] as const
type Variable = (typeof EXPLORABLE_VARIABLES)[number]

export const slotMap = (variables: readonly Variable[], paramIds: readonly string[]) =>
  new Map<string, number>([
    ...variables.map((name) => [name, EXPLORABLE_VARIABLES.indexOf(name)] as const),
    ...paramIds.map((name, index) => [name, EXPLORABLE_VARIABLES.length + index] as const),
  ])

const expression = (what: string) =>
  z
    .union([z.number(), z.string().trim().min(1, 'must not be empty')], {
      error: 'expected a number or an expression string',
    })
    .describe(what)

const domain = z
  .tuple([z.number(), z.number()])
  .refine(([low, high]) => low < high, 'must run from low to high, e.g. [-3, 3]')

const tick = z.strictObject({ value: z.number(), label })

const axis = z.strictObject({
  label: label.describe('Axis name with its unit, e.g. "Learning rate" or "Height (m)".'),
  domain: domain.describe('[min, max] of the data on this axis. The box spans exactly this.'),
  ticks: z
    .array(tick)
    .max(LIMITS.ticks)
    .optional()
    .describe('Named ticks, e.g. weekdays on a bars axis. Omitted: five even numeric ticks.'),
})

const verticalAxis = axis.extend({
  domain: domain
    .optional()
    .describe(
      'Set it whenever a param changes the heights, so the box does not rescale while the reader drags. Omitted: fitted to the first view.',
    ),
})

const paramId = z
  .string()
  .max(FIGURE_LIMITS.id)
  .regex(/^[a-z][A-Za-z0-9]*$/, 'use letters and numbers, starting with a lowercase letter')

const param = z.strictObject({
  id: paramId.describe('Name expressions read, e.g. "rate" or "stepSize".'),
  label: label.describe('Slider label the reader sees.'),
  min: z.number(),
  max: z.number(),
  value: z.number().describe('Starting value, inside [min, max].'),
  step: z.number().positive().optional().describe('Slider increment. Omitted: (max - min) / 100.'),
  unit: z.string().max(12).optional().describe('Printed after the value, e.g. "ms" or "°".'),
})

const color = z
  .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
  .optional()
  .describe('Series slot 1 to 4. Omitted: the next free slot in layer order.')

const layerBase = {
  id: id.describe('Referenced by the tour, paths, vectors and markers.'),
  label: label.describe('Name in the legend, where the reader can show and hide the layer.'),
}

const surface = z.strictObject({
  type: z.literal('surface'),
  ...layerBase,
  z: expression('Height as an expression of x, y and params, e.g. "sin(x) * cos(y) * amp".'),
  resolution: z
    .number()
    .int()
    .min(8)
    .max(LIMITS.resolution)
    .optional()
    .describe('Grid cells per side. Omitted: 64. Raise only for sharp detail.'),
  contours: z
    .number()
    .int()
    .min(0)
    .max(16)
    .optional()
    .describe('Contour lines drawn on the surface, evenly spaced in height. Omitted: none.'),
  shading: z
    .enum(['height', 'flat'])
    .optional()
    .describe(
      'height: tinted by height (default). flat: one series color, for comparing surfaces.',
    ),
  opacity: z.number().min(0.2).max(1).optional().describe('Below 1 shows what is under it.'),
  color,
})

const curve = z.strictObject({
  type: z.literal('curve'),
  ...layerBase,
  x: expression('x as an expression of t and params.'),
  y: expression('y as an expression of t and params.'),
  z: expression('z as an expression of t and params.'),
  t: domain.describe('[start, end] of t.'),
  samples: z.number().int().min(16).max(LIMITS.samples).optional().describe('Omitted: 200.'),
  color,
})

const point = z.strictObject({
  x: z.number(),
  y: z.number(),
  z: z.number(),
  group: id.optional().describe("A group id from this layer's groups."),
  label: label.optional().describe('Shown on hover.'),
})

const points = z.strictObject({
  type: z.literal('points'),
  ...layerBase,
  points: z.array(point).min(1).max(LIMITS.points),
  groups: z
    .array(z.strictObject({ id, label }))
    .max(4)
    .optional()
    .describe('Each group takes its own series color and legend entry.'),
  color,
})

const bars = z.strictObject({
  type: z.literal('bars'),
  ...layerBase,
  bars: z
    .array(z.strictObject({ x: z.number(), y: z.number(), z: z.number(), label: label.optional() }))
    .min(1)
    .max(LIMITS.bars)
    .describe('One column per entry, standing on the floor at (x, y), z tall.'),
  color,
})

const path = z.strictObject({
  type: z.literal('path'),
  ...layerBase,
  on: id.describe('The surface layer the path walks on.'),
  start: z.strictObject({
    x: expression('Start x, from params.'),
    y: expression('Start y, from params.'),
  }),
  next: z
    .strictObject({
      x: expression('Next x from x, y, z, i, dzdx, dzdy and params, e.g. "x - rate * dzdx".'),
      y: expression('Next y, same names.'),
    })
    .describe('One iteration. dzdx and dzdy are the surface slope at the current point.'),
  iterations: expression(`How many steps, from params; capped at ${LIMITS.pathSteps}.`),
  color,
})

const vectors = z.strictObject({
  type: z.literal('vectors'),
  ...layerBase,
  u: expression('Arrow x component from x, y, z and params.'),
  v: expression('Arrow y component.'),
  w: expression('Arrow z component. Omitted: 0, arrows lie flat.').optional(),
  on: id.optional().describe('A surface layer the arrows sit on. Omitted: they sit at `level`.'),
  level: expression(
    'Height of the arrow plane when not on a surface. Omitted: the floor.',
  ).optional(),
  density: z
    .number()
    .int()
    .min(4)
    .max(LIMITS.vectorDensity)
    .optional()
    .describe('Arrows per side. Omitted: 10.'),
  color,
})

const layer = z.discriminatedUnion('type', [surface, curve, points, bars, path, vectors])
export type ExplorableLayer = z.infer<typeof layer>

const marker = z
  .strictObject({
    id,
    label: label.describe('Name printed beside the marker and in the live readout.'),
    follows: id.optional().describe('A path layer: the marker sits on its last point.'),
    on: id.optional().describe('A surface layer: the marker sits on it at (x, y).'),
    x: expression('x from params.').optional(),
    y: expression('y from params.').optional(),
    z: expression('z from params. Not used with on or follows.').optional(),
  })
  .describe('A labelled point whose values the reader sees change as they drag.')

const camera = z.strictObject({
  azimuth: z
    .number()
    .min(-180)
    .max(180)
    .optional()
    .describe('Degrees around the vertical axis. 0 looks along +y. Omitted: -35.'),
  elevation: z
    .number()
    .min(0)
    .max(90)
    .optional()
    .describe('Degrees above the floor. 90 looks straight down. Omitted: 28.'),
  zoom: z.number().min(0.6).max(2.5).optional().describe('Omitted: 1.'),
})

const stop = z.strictObject({
  title: label.describe('What this stop shows, e.g. "Too large a step overshoots".'),
  body: z
    .string()
    .trim()
    .min(1)
    .max(LIMITS.body)
    .describe('One or two sentences: what to look at and why it matters.'),
  set: z
    .record(z.string(), z.number())
    .optional()
    .describe(
      'Param values this stop moves to, by param id. A stop is absolute: a param it omits returns to its own `value`. The values ease into place.',
    ),
  camera: camera.optional(),
  show: z.array(id).optional().describe('Layer ids visible at this stop. Omitted: every layer.'),
})

const shape = z.strictObject({
  specVersion,
  axes: z.strictObject({ x: axis, y: axis, z: verticalAxis }),
  params: z
    .array(param)
    .max(LIMITS.params)
    .optional()
    .describe('Sliders the reader drags. Expressions read them by id.'),
  layers: z.array(layer).min(1).max(LIMITS.layers),
  markers: z.array(marker).max(LIMITS.markers).optional(),
  camera: camera.optional().describe('The opening view.'),
  tour: z
    .array(stop)
    .max(LIMITS.steps)
    .optional()
    .describe(
      'Guided stops. The figure opens on the first, so its set and camera are the starting state.',
    ),
})

type Shape = z.infer<typeof shape>

/** Slot names a layer or marker can reach from each field, before params. */
const CONTEXTS = {
  surfaceZ: ['x', 'y'],
  curve: ['t'],
  start: [],
  next: ['x', 'y', 'z', 'i', 'dzdx', 'dzdy'],
  iterations: [],
  vector: ['x', 'y', 'z'],
  level: [],
  marker: [],
} as const satisfies Record<string, readonly Variable[]>

const SAMPLE_VARIABLES: Record<Variable, number[]> = {
  x: [0, 0.25, 0.5, 0.75, 1],
  y: [0, 0.25, 0.5, 0.75, 1],
  z: [0.5],
  t: [0, 0.25, 0.5, 0.75, 1],
  i: [0, 1, 5],
  dzdx: [0.5],
  dzdy: [-0.5],
}

const lerp = (range: readonly [number, number], at: number) => range[0] + (range[1] - range[0]) * at

/**
 * Compiles one expression field against the names its context allows, and
 * refuses one that is a number nowhere it is sampled (a `log` of a negative
 * domain, a division by a param that starts at zero).
 */
const checkExpression = (
  spec: Shape,
  source: ExpressionSource | undefined,
  context: readonly Variable[],
  path: PropertyKey[],
  report: Report,
): string[] => {
  if (source === undefined) return []
  const params = spec.params ?? []
  const { error, expression } = compileExpression(
    source,
    slotMap(
      context,
      params.map((param) => param.id),
    ),
  )
  if (error) {
    report(path, describeExpressionError(source, error))
    return []
  }
  const scope = new Float64Array(EXPLORABLE_VARIABLES.length + params.length)
  params.forEach((param, index) => {
    scope[EXPLORABLE_VARIABLES.length + index] = param.value
  })
  const ranges: Partial<Record<Variable, readonly [number, number]>> = {
    x: spec.axes.x.domain,
    y: spec.axes.y.domain,
    z: spec.axes.z.domain,
  }
  const read = (name: Variable, at: number) => {
    const range = ranges[name]
    return range ? lerp(range, at) : at
  }
  const variables = context.filter((name) => expression.names.includes(name))
  const samples = variables.reduce<number[][]>(
    (rows, name) =>
      rows.flatMap((row) =>
        (name === 'i' || name === 'dzdx' || name === 'dzdy' || !ranges[name]
          ? SAMPLE_VARIABLES[name]
          : SAMPLE_VARIABLES[name].map((at) => read(name, at))
        ).map((value) => [...row, value]),
      ),
    [[]],
  )
  const finite = samples.some((values) => {
    values.forEach((value, index) => {
      scope[EXPLORABLE_VARIABLES.indexOf(variables[index] as Variable)] = value
    })
    return Number.isFinite(expression.evaluate(scope))
  })
  if (!finite)
    report(path, 'is not a finite number anywhere it was sampled at the starting param values')
  return expression.names
}

const checkIds = (spec: Shape, report: Report) => {
  const named: { id: string; path: PropertyKey[] }[] = [
    ...(spec.params ?? []).map((param, index) => ({ id: param.id, path: ['params', index, 'id'] })),
    ...spec.layers.map((layer, index) => ({ id: layer.id, path: ['layers', index, 'id'] })),
    ...(spec.markers ?? []).map((marker, index) => ({
      id: marker.id,
      path: ['markers', index, 'id'],
    })),
  ]
  for (const entry of named)
    if (RESERVED_NAMES.has(entry.id))
      report(entry.path, `"${entry.id}" is a reserved name in expressions; choose another id`)
  for (const index of duplicateIndexes(named, (entry) => entry.id)) {
    const entry = named[index]
    if (entry) report(entry.path, `"${entry.id}" is already used by a param, layer or marker`)
  }
  for (const [index, param] of (spec.params ?? []).entries()) {
    if (param.min >= param.max) report(['params', index, 'max'], 'must be greater than min')
    else if (param.value < param.min || param.value > param.max)
      report(['params', index, 'value'], `must sit inside [${param.min}, ${param.max}]`)
  }
}

const checkLayers = (spec: Shape, report: Report): Set<string> => {
  const used = new Set<string>()
  const use = (names: string[]) => {
    for (const name of names) used.add(name)
  }
  const surfaces = new Set(
    spec.layers.filter((layer) => layer.type === 'surface').map((layer) => layer.id),
  )
  const paths = new Set(
    spec.layers.filter((layer) => layer.type === 'path').map((layer) => layer.id),
  )
  const inDomain = (value: number, range: readonly [number, number] | undefined) =>
    !range || (value >= range[0] && value <= range[1])

  for (const [index, layer] of spec.layers.entries()) {
    const at = (...rest: PropertyKey[]) => ['layers', index, ...rest]
    const check = (
      source: ExpressionSource | undefined,
      context: readonly Variable[],
      path: PropertyKey[],
    ) => use(checkExpression(spec, source, context, path, report))
    switch (layer.type) {
      case 'surface':
        check(layer.z, CONTEXTS.surfaceZ, at('z'))
        break
      case 'curve':
        for (const key of ['x', 'y', 'z'] as const) check(layer[key], CONTEXTS.curve, at(key))
        if (layer.t[0] >= layer.t[1]) report(at('t'), 'must run from low to high')
        break
      case 'path':
        if (!surfaces.has(layer.on))
          report(at('on'), `must name a surface layer; "${layer.on}" is not one`)
        check(layer.start.x, CONTEXTS.start, at('start', 'x'))
        check(layer.start.y, CONTEXTS.start, at('start', 'y'))
        check(layer.next.x, CONTEXTS.next, at('next', 'x'))
        check(layer.next.y, CONTEXTS.next, at('next', 'y'))
        check(layer.iterations, CONTEXTS.iterations, at('iterations'))
        break
      case 'vectors':
        if (layer.on && !surfaces.has(layer.on))
          report(at('on'), `must name a surface layer; "${layer.on}" is not one`)
        for (const key of ['u', 'v', 'w'] as const) check(layer[key], CONTEXTS.vector, at(key))
        check(layer.level, CONTEXTS.level, at('level'))
        break
      case 'points': {
        const groups = new Set((layer.groups ?? []).map((group) => group.id))
        for (const pIndex of duplicateIndexes(layer.groups ?? [], (group) => group.id))
          report(at('groups', pIndex, 'id'), 'repeats a group id')
        layer.points.forEach((point, pIndex) => {
          if (point.group !== undefined && !groups.has(point.group))
            report(
              at('points', pIndex, 'group'),
              `"${point.group}" is not one of this layer's groups`,
            )
          for (const key of ['x', 'y', 'z'] as const)
            if (!inDomain(point[key], spec.axes[key].domain))
              report(at('points', pIndex, key), `${point[key]} is outside axes.${key}.domain`)
        })
        break
      }
      case 'bars':
        layer.bars.forEach((bar, bIndex) => {
          for (const key of ['x', 'y', 'z'] as const)
            if (!inDomain(bar[key], spec.axes[key].domain))
              report(at('bars', bIndex, key), `${bar[key]} is outside axes.${key}.domain`)
        })
        break
    }
  }

  for (const [index, marker] of (spec.markers ?? []).entries()) {
    const at = (...rest: PropertyKey[]) => ['markers', index, ...rest]
    if (marker.follows !== undefined) {
      if (!paths.has(marker.follows))
        report(at('follows'), `must name a path layer; "${marker.follows}" is not one`)
      continue
    }
    if (marker.x === undefined) report(at('x'), 'is required unless the marker follows a path')
    if (marker.y === undefined) report(at('y'), 'is required unless the marker follows a path')
    if (marker.on !== undefined) {
      if (!surfaces.has(marker.on))
        report(at('on'), `must name a surface layer; "${marker.on}" is not one`)
      if (marker.z !== undefined) report(at('z'), 'comes from the surface; remove it or remove on')
    } else if (marker.z === undefined)
      report(at('z'), 'is required unless the marker is on a surface')
    for (const key of ['x', 'y', 'z'] as const)
      use(checkExpression(spec, marker[key], CONTEXTS.marker, at(key), report))
  }
  return used
}

/** Series slots: a height-shaded surface takes none, a grouped points layer one per group. */
export const colorSlotDemand = (layer: ExplorableLayer): number => {
  if (layer.type === 'surface' && (layer.shading ?? 'height') === 'height') return 0
  if (layer.type === 'points' && layer.groups?.length) return layer.groups.length
  return 1
}

const checkTour = (spec: Shape, report: Report) => {
  const params = new Map((spec.params ?? []).map((param) => [param.id, param]))
  const layers = new Set(spec.layers.map((layer) => layer.id))
  for (const [index, stop] of (spec.tour ?? []).entries()) {
    for (const [key, value] of Object.entries(stop.set ?? {})) {
      const param = params.get(key)
      if (!param) report(['tour', index, 'set', key], `"${key}" is not a param id`)
      else if (value < param.min || value > param.max)
        report(['tour', index, 'set', key], `must sit inside [${param.min}, ${param.max}]`)
    }
    for (const [lIndex, layerId] of (stop.show ?? []).entries())
      if (!layers.has(layerId))
        report(['tour', index, 'show', lIndex], `"${layerId}" is not a layer id`)
  }
  const slots = spec.layers.reduce((sum, layer) => sum + colorSlotDemand(layer), 0)
  if (slots > 4)
    report(
      ['layers'],
      `needs ${slots} series colors and there are 4: use shading "height" on a surface, or fewer groups`,
    )
}

export const explorableSpecSchema = shape.superRefine((spec, ctx) => {
  const report = reporter(ctx)
  checkIds(spec, report)
  checkLayers(spec, report)
  checkTour(spec, report)
})

export type ExplorableSpec = z.infer<typeof explorableSpecSchema>

/** Names each param is read by, for the authoring check (`pnpm figure check`): a param nobody reads is a dead slider. */
export const usedNames = (spec: ExplorableSpec): Set<string> => {
  const silent: Report = () => {}
  return checkLayers(spec, silent)
}
