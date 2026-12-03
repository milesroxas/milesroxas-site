import type { ExplorableLayer } from './explorable'

// Zod-free, so the figure's client runtime can read these without shipping the schema.

/** Scope slots every compiled expression reads from. Params follow, in spec order. */
export const EXPLORABLE_VARIABLES = ['x', 'y', 'z', 't', 'i', 'dzdx', 'dzdy'] as const
export type Variable = (typeof EXPLORABLE_VARIABLES)[number]

export const slotMap = (variables: readonly Variable[], paramIds: readonly string[]) =>
  new Map<string, number>([
    ...variables.map((name) => [name, EXPLORABLE_VARIABLES.indexOf(name)] as const),
    ...paramIds.map((name, index) => [name, EXPLORABLE_VARIABLES.length + index] as const),
  ])

/** Series slots: a height-shaded surface takes none, a grouped points layer one per group. */
export const colorSlotDemand = (layer: ExplorableLayer): number => {
  if (layer.type === 'surface' && (layer.shading ?? 'height') === 'height') return 0
  if (layer.type === 'points' && layer.groups?.length) return layer.groups.length
  return 1
}
