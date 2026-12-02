import { useId } from 'react'
import { explorableSpecSchema, readSpec } from '@/features/figures'
import { ExplorableFigure } from '@/features/figures/ui/explorable/explorable-figure'
import type { ExplorableBlock as ExplorableBlockData } from '@/payload-types'
import { frameProps } from '../frame-props'
import { FigureShell, FigureUnavailable } from '../Shell'

type ExplorableBlockProps = Omit<ExplorableBlockData, 'spec'> & { bare?: boolean; spec: unknown }

export const ExplorableBlock = ({ bare, ...block }: ExplorableBlockProps) => {
  const frame = frameProps(block, useId())
  const { spec } = readSpec(explorableSpecSchema, block.spec)
  return (
    <FigureShell bare={bare} theme={block.theme}>
      {spec ? <ExplorableFigure {...frame} spec={spec} /> : <FigureUnavailable {...frame} />}
    </FigureShell>
  )
}
