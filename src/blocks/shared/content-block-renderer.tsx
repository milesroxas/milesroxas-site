import type React from 'react'
import { AppDownloadBlock } from '@/blocks/app-download/Component'
import { CarouselBlock } from '@/blocks/Carousel/Component'
import { CodeSectionBlock } from '@/blocks/Code/Section'
import { CaptionBlock } from '@/blocks/caption/Component'
import { CarouselSplitBlock } from '@/blocks/carousel-split/Component'
import { CarouselTabsBlock } from '@/blocks/carousel-tabs/Component'
import { CtaLinkBlock } from '@/blocks/cta-link/Component'
import { FaqBlock } from '@/blocks/faq/Component'
import { FeatureHeadingOffsetBlock } from '@/blocks/feature/HeadingOffset/Component'
import { FeatureImageStatementBlock } from '@/blocks/feature/ImageStatement/Component'
import { FeatureTabsBlock } from '@/blocks/feature/Tabs/Component'
import { BespokeFigureBlock } from '@/blocks/figures/bespoke/Component'
import { ChartBlock } from '@/blocks/figures/chart/Component'
import { DiagramBlock } from '@/blocks/figures/diagram/Component'
import { ExplorableBlock } from '@/blocks/figures/explorable/Component'
import { FullMediaBlock } from '@/blocks/full-media/Component'
import { ImagePairBlock } from '@/blocks/image-pair/Component'
import { InsightListBlock } from '@/blocks/insight-list/Component'
import { MediaContentSplitBlock } from '@/blocks/media-content-split/Component'
import { MediaListBlock } from '@/blocks/media-list/Component'
import { RichTextBlock } from '@/blocks/rich-text/Component'
import { RichTransitionBlock } from '@/blocks/rich-transition/Component'
import { SplitContentNarrowBlock } from '@/blocks/split-content/Component'
import { SplitImageOffsetBlock } from '@/blocks/split-image-offset/Component'
import { StepListBlock } from '@/blocks/step-list/Component'
import { YouTubeBlock } from '@/blocks/youtube/Component'
import { ScrollReveal } from '@/shared/ui/scroll-reveal'
import { blockReveal } from './reveal-variants'

/**
 * A slug-keyed component map. Each component takes its own block's props, so
 * the map is only ever indexed by slug and spread into, never called with a
 * statically known prop type.
 */
export type ContentBlockComponents = Record<string, React.ComponentType<never>>

/**
 * Components for the Section-nestable run, keyed by block slug: the render
 * mirror of `sectionNestableBlocks` in `section-blocks.ts`. Every collection
 * that offers the run renders it through this map, so the same CMS block
 * paints and moves identically wherever an editor places it. This site's
 * `content` block (Columns) is not here: `RenderBlocks` renders it through
 * the legacy wrapper, which carries its own theme and spacing.
 */
export const sectionChildComponents = {
  appDownload: AppDownloadBlock,
  bespokeFigure: BespokeFigureBlock,
  caption: CaptionBlock,
  carousel: CarouselBlock,
  carouselSplit: CarouselSplitBlock,
  carouselTabs: CarouselTabsBlock,
  chart: ChartBlock,
  code: CodeSectionBlock,
  ctaLink: CtaLinkBlock,
  diagram: DiagramBlock,
  explorable: ExplorableBlock,
  faq: FaqBlock,
  featureHeadingOffset: FeatureHeadingOffsetBlock,
  featureImageStatement: FeatureImageStatementBlock,
  featureTabs: FeatureTabsBlock,
  fullMedia: FullMediaBlock,
  imagePair: ImagePairBlock,
  insightList: InsightListBlock,
  mediaContentSplit: MediaContentSplitBlock,
  mediaList: MediaListBlock,
  richText: RichTextBlock,
  richTransition: RichTransitionBlock,
  splitContentNarrow: SplitContentNarrowBlock,
  splitImageOffset: SplitImageOffsetBlock,
  stepList: StepListBlock,
  youtube: YouTubeBlock,
}

/**
 * `node` inside the entrance `reveal-variants.ts` assigns `blockType`: its
 * own shell (`'self'`), the shared reveal over the block's markers, or the
 * block opening whole as one frame (`'frame'`). Spacing is the block's own
 * band; the wrapper never adds margin.
 */
export const withBlockReveal = (
  blockType: string,
  key: React.Key,
  node: React.ReactNode,
  className?: string,
) => {
  const reveal = blockReveal(blockType)
  if (reveal === 'self') {
    return (
      <div className={className} key={key}>
        {node}
      </div>
    )
  }
  if (reveal === 'frame') {
    return (
      <ScrollReveal as="div" className={className} key={key} variant="underMedia">
        <div data-reveal="media">{node}</div>
      </ScrollReveal>
    )
  }
  return (
    <ScrollReveal as="div" className={className} key={key} variant={reveal}>
      {node}
    </ScrollReveal>
  )
}

/**
 * One flat content block with its entrance. `bare` is set for blocks nested
 * inside a Section block: the block skips its own band (the Section painted
 * it) but keeps the same reveal wrapper it has at the top level, so a block
 * moves identically inside and outside a Section.
 */
export const renderContentBlock = (
  block: { blockType?: string | null },
  key: React.Key,
  bare: boolean,
  components: ContentBlockComponents,
) => {
  const { blockType } = block

  if (!blockType) return null
  const Block = components[blockType]
  if (!Block) return null

  return withBlockReveal(
    blockType,
    key,
    // @ts-expect-error there may be some mismatch between the expected types here
    <Block {...block} bare={bare || undefined} disableInnerContainer />,
  )
}
