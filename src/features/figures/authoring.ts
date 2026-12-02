import { BESPOKE_FIGURE_IDS, bespokePropsSchema, isBespokeFigureId } from './bespoke/definitions'
import { chartSpecSchema } from './spec/chart'
import { diagramSpecSchema } from './spec/diagram'
import { type ExplorableSpec, explorableSpecSchema, usedNames } from './spec/explorable'
import { FIGURE_LIMITS } from './spec/limits'
import { readSpec, type SpecIssue } from './spec/read'
import { evaluateScene, explorableModel } from './ui/explorable/model'

/**
 * The check an author runs before saving a figure block (`pnpm figure check`,
 * the figure lab): the same schemas the save runs, the frame's limits, the
 * house style the MCP server enforces, and quality warnings a schema cannot
 * express. Errors block a save; warnings are what a reviewer would say.
 */

export const FIGURE_BLOCK_TYPES = ['chart', 'diagram', 'explorable', 'bespokeFigure'] as const
export type FigureBlockType = (typeof FIGURE_BLOCK_TYPES)[number]

export type FigureBlockReport = {
  blockType: string
  errors: SpecIssue[]
  warnings: SpecIssue[]
}

const FRAME_LIMITS = { title: 120, textAlternative: 1000, caption: 300 } as const

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Every string in a value with its path: the words the house style applies to. */
const strings = (value: unknown, path: string, out: { path: string; text: string }[] = []) => {
  if (typeof value === 'string') out.push({ path, text: value })
  else if (Array.isArray(value))
    for (const [index, item] of value.entries()) strings(item, `${path}[${index}]`, out)
  else if (isRecord(value))
    for (const [key, child] of Object.entries(value))
      strings(child, path ? `${path}.${key}` : key, out)
  return out
}

const prefix = (issues: SpecIssue[] | undefined, at: string): SpecIssue[] =>
  (issues ?? []).map((issue) => ({ ...issue, path: issue.path ? `${at}.${issue.path}` : at }))

/**
 * Heights past the z domain flatten against the box, silently. Samples every
 * surface, curve and path at the opening values and at each tour stop.
 */
function clippedLayers(spec: ExplorableSpec): SpecIssue[] {
  const model = explorableModel(spec)
  const [low, high] = model.zDomain
  const slack = (high - low) * 0.02
  const worst = new Map<number, { value: number; stop: number }>()
  const stops = Math.max(1, spec.tour?.length ?? 0)
  for (let stop = 0; stop < stops; stop++) {
    const scene = evaluateScene(model, model.paramsAt(stop), {
      curveSamples: 80,
      surfaceResolution: 32,
    })
    scene.layers.forEach((layer, index) => {
      const values =
        layer.type === 'surface'
          ? layer.heights
          : layer.type === 'curve' || layer.type === 'path'
            ? layer.points?.filter((_, at) => at % 3 === 2)
            : undefined
      for (const value of values ?? []) {
        const over = value > high + slack ? value : value < low - slack ? value : undefined
        if (over === undefined || !Number.isFinite(over)) continue
        const prior = worst.get(index)
        const distance = (at: number) => Math.max(at - high, low - at)
        if (!prior || distance(over) > distance(prior.value))
          worst.set(index, { value: over, stop })
      }
    })
  }
  return [...worst].map(([index, { value, stop }]) => ({
    path: `spec.layers[${index}]`,
    message: `reaches ${Number(value.toPrecision(3))}${spec.tour?.length ? ` at tour stop ${stop + 1}` : ''}, outside the z domain [${low}, ${high}]: it flattens against the box. Widen axes.z.domain or narrow a slider`,
  }))
}

function explorableWarnings(spec: ExplorableSpec, block: Record<string, unknown>): SpecIssue[] {
  const warnings: SpecIssue[] = []
  const warn = (path: string, message: string) => warnings.push({ path, message })
  const used = usedNames(spec)
  const params = spec.params ?? []
  params.forEach((param, index) => {
    if (!used.has(param.id))
      warn(
        `spec.params[${index}]`,
        `"${param.id}" is never read by a layer or marker: use it or remove the slider`,
      )
  })
  if (params.length > 4)
    warn(
      'spec.params',
      `${params.length} sliders: past four, readers stop knowing which one matters`,
    )
  const tour = spec.tour ?? []
  if (params.length && !tour.length)
    warn('spec.tour', 'no tour: add two to four stops that each show one thing the sliders can do')
  if (tour.length === 1)
    warn(
      'spec.tour',
      'a tour of one stop is a caption: add a second stop or move it to the caption',
    )
  tour.forEach((stop, index) => {
    if (index > 0 && !stop.set && !stop.camera && !stop.show)
      warn(`spec.tour[${index}]`, 'changes nothing on screen: give it a set, a camera or a show')
    if (stop.body.length > 240)
      warn(
        `spec.tour[${index}].body`,
        'over 240 characters: one or two sentences read better beside a figure',
      )
  })
  for (const [index, layer] of spec.layers.entries()) {
    if (layer.type === 'points' && layer.points.length > 800)
      warn(
        `spec.layers[${index}].points`,
        `${layer.points.length} points: hover and the SVG view thin past 800`,
      )
    if (layer.type === 'surface' && (layer.resolution ?? 64) > 96 && spec.layers.length > 2)
      warn(
        `spec.layers[${index}].resolution`,
        'a fine surface beside other layers: keep it at 96 or less',
      )
  }
  warnings.push(...clippedLayers(spec))
  if (!block.title) warn('title', 'no title: a title says what the figure shows and anchors it')
  if (typeof block.textAlternative === 'string' && block.textAlternative.length < 80)
    warn('textAlternative', 'under 80 characters: say what the figure shows and the takeaway')
  return warnings
}

/** Checks one figure block as it would be saved (`blockType`, frame fields and spec or figure id). */
export function checkFigureBlock(block: unknown): FigureBlockReport {
  if (!isRecord(block))
    return {
      blockType: 'unknown',
      errors: [{ path: '', message: 'must be a block object' }],
      warnings: [],
    }
  const blockType = String(block.blockType ?? '')
  const errors: SpecIssue[] = []
  const warnings: SpecIssue[] = []
  if (!(FIGURE_BLOCK_TYPES as readonly string[]).includes(blockType)) {
    errors.push({ path: 'blockType', message: `must be one of ${FIGURE_BLOCK_TYPES.join(', ')}` })
    return { blockType, errors, warnings }
  }

  const needsAlternative = blockType !== 'bespokeFigure'
  if (
    needsAlternative &&
    (typeof block.textAlternative !== 'string' || !block.textAlternative.trim())
  )
    errors.push({
      path: 'textAlternative',
      message: 'is required: what the figure shows and the takeaway',
    })
  for (const [field, limit] of Object.entries(FRAME_LIMITS)) {
    const value = block[field]
    if (typeof value === 'string' && value.length > limit)
      errors.push({ path: field, message: `is ${value.length} characters; the limit is ${limit}` })
  }
  if ('geometry' in block)
    errors.push({ path: 'geometry', message: 'is computed on save: remove it' })

  for (const { path, text } of strings(block, ''))
    if (text.includes('—'))
      errors.push({
        path,
        message: 'contains an em dash, which the site refuses: use a colon, comma or period',
      })

  if (blockType === 'chart')
    errors.push(...prefix(readSpec(chartSpecSchema, block.spec).issues, 'spec'))
  if (blockType === 'diagram')
    errors.push(...prefix(readSpec(diagramSpecSchema, block.spec).issues, 'spec'))
  if (blockType === 'explorable') {
    const { issues, spec } = readSpec(explorableSpecSchema, block.spec)
    errors.push(...prefix(issues, 'spec'))
    if (spec) warnings.push(...explorableWarnings(spec, block))
  }
  if (blockType === 'bespokeFigure') {
    if (!isBespokeFigureId(block.figure))
      errors.push({ path: 'figure', message: `must be one of ${BESPOKE_FIGURE_IDS.join(', ')}` })
    else if (block.props !== undefined && block.props !== null)
      errors.push(
        ...prefix(readSpec(bespokePropsSchema(block.figure), block.props).issues, 'props'),
      )
  }
  return { blockType, errors, warnings }
}

export const EXPLORABLE_LIMITS = FIGURE_LIMITS.explorable
