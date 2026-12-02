import type { Block } from 'payload'
import { AppDownload } from '@/blocks/app-download/config'
import { Carousel } from '@/blocks/Carousel/config'
import { Code } from '@/blocks/Code/config'
import { Content } from '@/blocks/Content/config'
import { Caption } from '@/blocks/caption/config'
import { CarouselSplit } from '@/blocks/carousel-split/config'
import { CarouselTabs } from '@/blocks/carousel-tabs/config'
import { CtaLink } from '@/blocks/cta-link/config'
import { Faq } from '@/blocks/faq/config'
import { FeatureHeadingOffset } from '@/blocks/feature/HeadingOffset/config'
import { FeatureImageStatement } from '@/blocks/feature/ImageStatement/config'
import { FeatureTabs } from '@/blocks/feature/Tabs/config'
import { BespokeFigureBlockConfig } from '@/blocks/figures/bespoke/config'
import { Chart } from '@/blocks/figures/chart/config'
import { Diagram } from '@/blocks/figures/diagram/config'
import { Explorable } from '@/blocks/figures/explorable/config'
import { FullMedia } from '@/blocks/full-media/config'
import { ImagePair } from '@/blocks/image-pair/config'
import { InsightList } from '@/blocks/insight-list/config'
import { MediaContentSplit } from '@/blocks/media-content-split/config'
import { MediaList } from '@/blocks/media-list/config'
import { RichTextBlock } from '@/blocks/rich-text/config'
import { RichTransition } from '@/blocks/rich-transition/config'
import { SplitContentNarrow } from '@/blocks/split-content/config'
import { SplitImageOffset } from '@/blocks/split-image-offset/config'
import { StepList } from '@/blocks/step-list/config'
import { YouTube } from '@/blocks/youtube/config'

/**
 * The figure blocks (docs/figures.md), named so a surface that builds its run
 * by hand takes the same pair. `plugins/figures` finds the collections that
 * offer them by slug, so a new surface needs no registration.
 */
export const figureBlocks: Block[] = [Chart, Diagram, Explorable, BespokeFigureBlockConfig]

/**
 * The Section-nestable run, ported from sas-site (docs/archive/composer-roadmap.md,
 * Phase 3) without its story blocks. Stated once so every
 * composition surface offers the same blocks under the same group labels.
 * Each collection nests this run inside its own Section instance and spreads
 * it into its top-level drawer list.
 *
 * Ordered by `admin.group`: the blocks drawer renders groups in
 * first-appearance order.
 */
export const sectionNestableBlocks: Block[] = [
  // Section heading
  RichTransition,
  FeatureHeadingOffset,
  // Media and content
  FullMedia,
  MediaContentSplit,
  SplitContentNarrow,
  MediaList,
  CarouselSplit,
  ImagePair,
  SplitImageOffset,
  // Media
  FeatureImageStatement,
  Caption,
  YouTube,
  // Text
  RichTextBlock,
  Code,
  // Figures
  ...figureBlocks,
  // Interactive
  Faq,
  Carousel,
  CarouselTabs,
  FeatureTabs,
  // Lists
  InsightList,
  StepList,
  // Forms & CTAs
  AppDownload,
  CtaLink,
]

/**
 * Everything a Section can nest: the run plus this site's multi-column
 * `content` block (Custom group, "Columns"). Content stays out of the run
 * itself because the run is spread into every top-level drawer list, and
 * Custom must close that list rather than land mid-order.
 */
export const sectionChildBlocks: Block[] = [
  ...sectionNestableBlocks,
  // Custom
  Content,
]
