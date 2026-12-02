import { notFound } from 'next/navigation'
import { sectionChildComponents, withBlockReveal } from '@/blocks/shared/content-block-renderer'
import { Container } from '@/components/Container'
import { layoutDiagram } from '@/features/figures'
import { checkFigureBlock } from '@/features/figures/authoring'
import { diagramSpecSchema } from '@/features/figures/spec/diagram'
import { readSpec } from '@/features/figures/spec/read'
import { loadFigure } from '../load'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'figure lab', robots: { index: false, follow: false } }

/**
 * Dev-only: one figure block, from `.figures/<name>.json` or a corpus example,
 * rendered through the same component and reveal a post uses, with the
 * authoring check above it. What an agent screenshots before it saves.
 */
export default async function FigureLabPage({ params }: { params: Promise<{ name: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { name } = await params
  const loaded = loadFigure(name)
  if (!loaded) notFound()
  const report = checkFigureBlock(loaded.value)
  const block: Record<string, unknown> & { id: string } = {
    id: `lab-${name}`,
    ...(loaded.value as Record<string, unknown>),
  }
  if (block.blockType === 'diagram' && !report.errors.length) {
    const { spec } = readSpec(diagramSpecSchema, block.spec)
    if (spec) block.geometry = await layoutDiagram(spec)
  }
  const Block = sectionChildComponents[block.blockType as keyof typeof sectionChildComponents] as
    | React.ComponentType<Record<string, unknown>>
    | undefined
  return (
    <main className="pt-28 pb-24">
      <Container>
        <div
          className="border-border mb-10 rounded-md border p-4 font-mono text-xs"
          data-figure-check
        >
          <p>
            {loaded.source} <strong>{name}</strong> · {report.blockType} ·{' '}
            {report.errors.length ? `${report.errors.length} errors` : 'no errors'} ·{' '}
            {report.warnings.length} warnings
          </p>
          {[
            ...report.errors.map((issue) => ['error', issue] as const),
            ...report.warnings.map((issue) => ['warning', issue] as const),
          ].map(([level, issue]) => (
            <p
              className={level === 'error' ? 'text-destructive' : 'text-muted-foreground'}
              key={`${level}${issue.path}${issue.message}`}
            >
              {level} {issue.path || '(block)'}: {issue.message}
            </p>
          ))}
        </div>
      </Container>
      {Block && !report.errors.length
        ? withBlockReveal(String(block.blockType), block.id, <Block {...block} />)
        : null}
    </main>
  )
}
