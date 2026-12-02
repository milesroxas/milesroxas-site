import type { Block } from 'payload'
import { BLOCK_GROUPS } from '@/blocks/shared/groups'
import {
  type ExplorableSpec,
  explorableSpecJsonSchema,
  explorableSpecSchema,
} from '@/features/figures'
import { figureFrameFields } from '../shared'
import { specField } from '../spec-field'

/** What a new block opens with: the smallest spec that has something to turn and drag. */
const STARTER_SPEC: ExplorableSpec = {
  specVersion: 1,
  axes: {
    x: { label: 'x', domain: [-3, 3] },
    y: { label: 'y', domain: [-3, 3] },
    z: { label: 'Height', domain: [-1.5, 1.5] },
  },
  params: [{ id: 'amp', label: 'Amplitude', min: 0, max: 1.5, value: 1 }],
  layers: [{ type: 'surface', id: 'wave', label: 'Wave', z: 'amp * sin(x) * cos(y)' }],
}

/**
 * Explorable: an interactive 3D figure from a JSON spec (docs/figures.md).
 * The author states layers, params and a tour; the renderer owns framing,
 * palette, lighting, controls and motion.
 */
export const Explorable: Block = {
  slug: 'explorable',
  admin: { group: BLOCK_GROUPS.figures },
  dbName: ({ tableName }) => `${tableName}_explorable`,
  interfaceName: 'ExplorableBlock',
  labels: { singular: 'Explorable', plural: 'Explorables' },
  fields: [
    ...figureFrameFields(),
    specField({
      defaultValue: STARTER_SPEC,
      description:
        'A 3D scene the reader turns and tunes: surfaces, curves, points, bars, paths and vector fields from expressions or data, sliders for params, and a guided tour. Start from an example: pnpm figure example.',
      jsonSchema: explorableSpecJsonSchema,
      schema: explorableSpecSchema,
    }),
  ],
}
