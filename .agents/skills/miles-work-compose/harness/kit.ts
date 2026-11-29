import type { Media, Work } from '@/payload-types'

export type Layout = Work['layout']
export type Section = Extract<Layout[number], { blockType: 'section' }>
export type Block = NonNullable<Section['blocks']>[number]
export type RichText = NonNullable<NonNullable<Work['intro']>['body']>

/** What the opening renders. `slug` names the route folder and the media folder. */
export type Opening = Pick<
  Work,
  'title' | 'client' | 'industry' | 'role' | 'capabilities' | 'hero' | 'intro' | 'link'
> & { slug: string }

export type Variant = {
  /** The direction, in a word: "Quiet", "Evidence first". Never "Option A". */
  name: string
  /** What this variant varies, in a phrase. */
  axis: string
  layout: Section[]
}

/** Rich text from plain paragraphs. For lists, bold or links use the builders in `src/stories/fixtures.ts`. */
export const prose = (...paragraphs: string[]): RichText =>
  ({
    root: {
      type: 'root',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: paragraphs.map((content) => ({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: content,
            version: 1,
          },
        ],
      })),
    },
  }) as RichText

/** One section of the entry. `name` is the heading text, as the spec asks of `blockName`; `''` for a live section that has none. */
export const section = (
  name: string,
  blocks: Block[],
  design: Pick<Section, 'customize' | 'theme' | 'background' | 'spacing' | 'stack'> = {},
): Section => ({ blockType: 'section', blockName: name || null, ...design, blocks })

let nextId = 900_000
const local = (
  file: string,
  mimeType: string,
  width: number,
  height: number,
  alt: string,
): Media => ({
  id: nextId++,
  alt,
  url: file,
  filename: file.split('/').pop(),
  mimeType,
  width,
  height,
  // Empty on purpose: a cache tag makes a query string, which the image optimizer refuses on a local path.
  updatedAt: '',
  createdAt: '',
})

const IMAGE_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
}

/** A file under `public/`, by its path from there: `/proto-media/<slug>/results.png`. */
export const image = (file: string, width: number, height: number, alt: string): Media =>
  local(
    file,
    IMAGE_TYPES[file.split('.').pop()?.toLowerCase() ?? ''] ?? 'image/png',
    width,
    height,
    alt,
  )

/** A silent loop under `public/`. */
export const loop = (file: string, width: number, height: number, alt: string): Media =>
  local(file, 'video/mp4', width, height, alt)

/** A labelled frame at the true size, for an artifact that does not exist yet. */
export const frame = (label: string, width: number, height: number): Media =>
  local(
    `/proto/ph/${width}x${height}/${encodeURIComponent(label)}`,
    'image/png',
    width,
    height,
    label,
  )

/** A Media or Videos document already in the CMS, pasted from `findMedia` or `findVideos`. */
export const uploaded = <T>(doc: unknown): T => doc as T
