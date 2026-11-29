import { notFound } from 'next/navigation'

import PageClient from '@/app/(frontend)/works/[slug]/page.client'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { ContentsButton } from '@/features/contents'
import { WorkHero } from '@/heros/WorkHero'
import type { Work } from '@/payload-types'
import { WorkIntro } from '@/sections/WorkIntro'

import { Stage } from '../Stage'
import '../picker.css'
import { opening } from './content'
import { variants } from './variants'

export const metadata = { title: 'proto', robots: { index: false, follow: false } }

type Args = { searchParams: Promise<{ v?: string }> }

/** The work page as the site renders it, once per variant. Nothing here reads or writes the CMS. */
export default async function Proto({ searchParams }: Args) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { v } = await searchParams
  const asked = (Number.parseInt(v ?? '1', 10) || 1) - 1
  const initial = Math.min(Math.max(asked, 0), variants.length - 1)

  return (
    <>
      <PageClient work={opening as unknown as Work} />
      <Stage initial={initial} names={variants.map((variant) => variant.name)}>
        {variants.map((variant) => (
          <article className="relative z-10" key={variant.name}>
            <WorkHero {...opening} />
            <div data-slot="work-body">
              {opening.intro?.body && (
                <WorkIntro body={opening.intro.body} title={opening.intro.title} />
              )}
              <RenderBlocks blocks={variant.layout} />
            </div>
            <ContentsButton />
          </article>
        ))}
      </Stage>
    </>
  )
}
