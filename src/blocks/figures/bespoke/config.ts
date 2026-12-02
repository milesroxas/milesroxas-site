import type { Block } from 'payload'
import { BLOCK_GROUPS } from '@/blocks/shared/groups'
import { describeIssues, readSpec } from '@/features/figures'
import {
  BESPOKE_FIGURE_IDS,
  BESPOKE_FIGURES,
  bespokePropsSchema,
  isBespokeFigureId,
} from '@/features/figures/bespoke/definitions'
import { figureFrameFields } from '../shared'

const catalogue = BESPOKE_FIGURE_IDS.map((id) => `${id} (${BESPOKE_FIGURES[id].label})`).join(', ')

/**
 * Bespoke figure: a one-off interactive figure that lives in code, referenced
 * by id with a small props object (docs/figures.md). `figure` is validated
 * text, not a select, so a new figure is not a migration. The text
 * alternative may be left empty: the registry's is stored on save
 * (`plugins/figures`), so one is always indexed.
 */
export const BespokeFigureBlockConfig: Block = {
  slug: 'bespokeFigure',
  admin: { group: BLOCK_GROUPS.figures },
  dbName: ({ tableName }) => `${tableName}_bespoke`,
  interfaceName: 'BespokeFigureBlock',
  labels: { singular: 'Bespoke figure', plural: 'Bespoke figures' },
  fields: [
    {
      name: 'figure',
      type: 'text',
      required: true,
      validate: (value: null | string | undefined) =>
        isBespokeFigureId(value) ? true : `Choose a registered figure: ${catalogue}.`,
      admin: { description: `The figure's id in the code registry. Available: ${catalogue}.` },
    },
    ...figureFrameFields().map((field) =>
      'name' in field && field.name === 'textAlternative' ? { ...field, required: false } : field,
    ),
    {
      name: 'props',
      type: 'json',
      validate: (value, { siblingData }) => {
        const id = (siblingData as { figure?: unknown })?.figure
        if (!isBespokeFigureId(id) || value === null || value === undefined) return true
        const { issues } = readSpec(bespokePropsSchema(id), value)
        return issues ? describeIssues(issues) : true
      },
      admin: {
        description:
          'Optional starting values. Each figure documents its own (pnpm figure list); leave empty for its defaults.',
      },
    },
  ],
}
