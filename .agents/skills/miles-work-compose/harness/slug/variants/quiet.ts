import { section, type Variant } from '../../kit'
import { copy, media } from '../content'

// A sample: delete this file once your own variants exist.
// One export per section, so a mix can take this section into another variant.
export const first = section(copy.first.heading, [
  {
    blockType: 'richTransition',
    heading: copy.first.heading,
    body: copy.first.body,
    layout: 'left',
    headingLevel: 'h2',
  },
  {
    blockType: 'fullMedia',
    showContent: true,
    body: copy.first.results,
    media: media.results,
    width: 'contained',
    aspectRatio: '16-9',
  },
])

export const quiet: Variant = {
  name: 'Quiet',
  axis: 'one artifact per section, text leads',
  layout: [first],
}
