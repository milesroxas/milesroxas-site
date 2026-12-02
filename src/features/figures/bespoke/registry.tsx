'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { BespokeFigureId, BespokeFigureProps } from './definitions'

/**
 * One chunk per figure: a page ships the code of the figures it renders and
 * no other. Each renders on the server at its starting props, which is the
 * static view a reader sees before (or without) JavaScript. `satisfies`
 * keeps this map and `./definitions` in step.
 */
export const BESPOKE_COMPONENTS = {
  'streak-curl-vs-gradient-v1': dynamic(() => import('./figures/curl-vs-gradient')),
  'streak-dash-anatomy-v1': dynamic(() => import('./figures/dash-anatomy')),
} satisfies { [Id in BespokeFigureId]: ComponentType<{ props?: BespokeFigureProps<Id> }> }

export function BespokeMount({ figure, props }: { figure: BespokeFigureId; props: unknown }) {
  const Figure = BESPOKE_COMPONENTS[figure] as ComponentType<{ props?: unknown }>
  return <Figure props={props} />
}
