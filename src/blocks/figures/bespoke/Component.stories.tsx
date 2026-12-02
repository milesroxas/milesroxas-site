import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { BESPOKE_FIGURES } from '@/features/figures/bespoke/definitions'
import { blockControls } from '@/stories/block-controls'
import { BespokeFigureBlock } from './Component'

/**
 * Coded figures a CMS row picks by id (docs/figures.md). Each loads its own
 * chunk; the server render at its default props is the view without
 * JavaScript. `pnpm figure new` appends a story here.
 */
const controls = blockControls<typeof BespokeFigureBlock>('bespokeFigure')

const figure = (id: keyof typeof BESPOKE_FIGURES) => ({
  figure: id,
  title: BESPOKE_FIGURES[id].label,
  textAlternative: BESPOKE_FIGURES[id].textAlternative,
})

const meta = {
  title: 'Blocks/Figures/Bespoke',
  component: BespokeFigureBlock,
  parameters: { layout: 'fullscreen' },
  argTypes: controls.argTypes,
  args: {
    ...controls.args,
    blockType: 'bespokeFigure',
    id: 'story-bespoke',
    ...figure('streak-curl-vs-gradient-v1'),
  },
} satisfies Meta<typeof BespokeFigureBlock>

export default meta

type Story = StoryObj<typeof meta>

export const CurlVsGradient: Story = {}

export const DashAnatomy: Story = { args: figure('streak-dash-anatomy-v1') }
