import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CHART_CORPUS, DIAGRAM_CORPUS } from '@/features/figures/corpus'
import { EXPLORABLE_CORPUS } from '@/features/figures/explorable-corpus'

/** Drafts written by `pnpm figure example --out .figures/<name>.json`, and the corpus examples. */
const DRAFTS = join(process.cwd(), '.figures')
const NAME = /^[A-Za-z0-9_-]+$/

export const draftNames = (): string[] =>
  existsSync(DRAFTS)
    ? readdirSync(DRAFTS)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .filter((name) => NAME.test(name))
        .sort()
    : []

export const exampleNames = () => ({
  explorable: Object.keys(EXPLORABLE_CORPUS),
  chart: Object.keys(CHART_CORPUS),
  diagram: Object.keys(DIAGRAM_CORPUS),
})

/** A draft file wins over an example of the same name, so an edited copy previews as edited. */
export function loadFigure(name: string): { source: 'draft' | 'example'; value: unknown } | null {
  if (!NAME.test(name)) return null
  const file = join(DRAFTS, `${name}.json`)
  if (existsSync(file)) {
    try {
      return { source: 'draft', value: JSON.parse(readFileSync(file, 'utf8')) }
    } catch (error) {
      return { source: 'draft', value: { parseError: (error as Error).message } }
    }
  }
  const explorable = EXPLORABLE_CORPUS[name]
  if (explorable)
    return { source: 'example', value: { blockType: 'explorable', width: 'wide', ...explorable } }
  const chart = CHART_CORPUS[name]
  if (chart) return { source: 'example', value: { blockType: 'chart', width: 'wide', ...chart } }
  const diagram = DIAGRAM_CORPUS[name]
  if (diagram)
    return { source: 'example', value: { blockType: 'diagram', width: 'wide', ...diagram } }
  return null
}
