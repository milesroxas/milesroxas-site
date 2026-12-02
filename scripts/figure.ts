import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import type { z } from 'zod'
import { checkFigureBlock, FIGURE_BLOCK_TYPES } from '@/features/figures/authoring'
import { BESPOKE_FIGURE_IDS, BESPOKE_FIGURES } from '@/features/figures/bespoke/definitions'
import { CHART_CORPUS, DIAGRAM_CORPUS } from '@/features/figures/corpus'
import { EXPLORABLE_CORPUS } from '@/features/figures/explorable-corpus'
import {
  EXPRESSION_CONSTANTS,
  EXPRESSION_FUNCTIONS,
  EXPRESSION_LIMITS,
} from '@/features/figures/spec/expression'
import {
  chartSpecJsonSchema,
  diagramSpecJsonSchema,
  explorableSpecJsonSchema,
} from '@/features/figures/spec/json-schema'

/**
 * Figure authoring from the terminal (docs/figures.md). Every subcommand
 * reads the same schemas the CMS saves through, so a block that passes
 * `check` here saves there.
 *
 *   pnpm figure list                       what can be made: kinds, examples, bespoke ids
 *   pnpm figure example <name> [--out <f>] an example as a block JSON, ready to edit
 *   pnpm figure check <file.json>...       errors (block the save) and warnings (review)
 *   pnpm figure schema <kind>              the spec's JSON Schema, field descriptions included
 *   pnpm figure functions                  what an explorable expression may call
 *   pnpm figure shot <name> [--page <path>] screenshots on the dev server: the lab, or the figure in a page
 *   pnpm figure add <name> --post <id|slug> [--section <n>] [--publish]   into a LOCAL post
 *   pnpm figure new <id> --label "<text>"  scaffold a bespoke figure: definition, component, story
 *
 * Drafts live in `.figures/<name>.json` (git-ignored); the dev server shows
 * one at `/figure-lab/<name>`.
 */

const DRAFTS = '.figures'

type Example = {
  blockType: string
  title: string
  textAlternative: string
  caption?: string
  spec: unknown
}

const examples = (): Map<string, Example> => {
  const all = new Map<string, Example>()
  for (const [name, entry] of Object.entries(EXPLORABLE_CORPUS))
    all.set(name, { blockType: 'explorable', ...entry })
  for (const [name, entry] of Object.entries(CHART_CORPUS))
    all.set(name, { blockType: 'chart', ...entry })
  for (const [name, entry] of Object.entries(DIAGRAM_CORPUS))
    all.set(name, { blockType: 'diagram', ...entry })
  return all
}

const flag = (args: string[], name: string) => {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : undefined
}

const devUrl = (name: string) => {
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : ''
  const port = /^DEV_PORT=(\d+)/m.exec(env)?.[1] ?? '3000'
  return `http://localhost:${port}/figure-lab/${name}`
}

function list() {
  const out: string[] = [`Figure blocks: ${FIGURE_BLOCK_TYPES.join(', ')}`, '']
  out.push('Examples (pnpm figure example <name>):')
  for (const [name, example] of examples())
    out.push(`  ${name.padEnd(22)} ${example.blockType.padEnd(11)} ${example.title}`)
  out.push('', 'Bespoke figures (blockType bespokeFigure, figure: <id>):')
  for (const id of BESPOKE_FIGURE_IDS) {
    const definition = BESPOKE_FIGURES[id]
    const props = Object.entries((definition.props as z.ZodObject).shape)
      .map(([key, value]) => `${key}: ${(value as z.ZodType).description ?? ''}`)
      .join('; ')
    out.push(`  ${id}  ${definition.label}${props ? `\n      props: ${props}` : ''}`)
  }
  console.log(out.join('\n'))
}

function example(args: string[]) {
  const name = args[0]
  const found = name ? examples().get(name) : undefined
  if (!found) {
    console.error(`Unknown example "${name ?? ''}". Run pnpm figure list.`)
    process.exit(1)
  }
  const block = { width: 'wide', ...found }
  const json = `${JSON.stringify(block, null, 2)}\n`
  const out = flag(args, '--out')
  if (!out) {
    process.stdout.write(json)
    return
  }
  writeFileSync(out, json)
  console.error(`Wrote ${out}.`)
  if (out.startsWith(`${DRAFTS}/`)) console.error(`Preview: ${devUrl(basename(out, '.json'))}`)
}

const VOICE_LINT = '.agents/skills/miles-brand-content/scripts/check-voice.mjs'

type VoiceFinding = { severity: string; path: string; message: string }

/** The brand voice lint (miles-brand-content) over a figure's reader-facing copy. */
function voiceIssues(block: unknown): { errors: VoiceFinding[]; warnings: VoiceFinding[] } {
  const none = { errors: [], warnings: [] }
  if (!existsSync(VOICE_LINT) || !block || typeof block !== 'object') return none
  const { caption, spec, textAlternative, title } = block as Record<string, unknown>
  const fields: { path: string; kind: string; text: string }[] = []
  const add = (path: string, kind: string, text: unknown) => {
    if (typeof text === 'string' && text.trim()) fields.push({ path, kind, text })
  }
  add('title', 'figureTitle', title)
  add('caption', 'caption', caption)
  add('textAlternative', 'body', textAlternative)
  const tour = (spec as { tour?: { title?: string; body?: string }[] } | undefined)?.tour
  tour?.forEach((stop, index) => {
    add(`spec.tour[${index}].title`, 'heading', stop.title)
    add(`spec.tour[${index}].body`, 'body', stop.body)
  })
  if (!fields.length) return none
  const file = join(mkdtempSync(join(tmpdir(), 'figure-voice-')), 'fields.json')
  writeFileSync(file, JSON.stringify({ fields }))
  let out: string
  try {
    out = execFileSync('node', [VOICE_LINT, '--target', 'cms', file], { encoding: 'utf8' })
  } catch (error) {
    out = String((error as { stdout?: string }).stdout ?? '')
  }
  const findings = (JSON.parse(out || '{"findings":[]}') as { findings: VoiceFinding[] }).findings
  return {
    errors: findings.filter((finding) => finding.severity === 'error'),
    warnings: findings.filter((finding) => finding.severity === 'warning'),
  }
}

function check(args: string[]) {
  const files = args.filter((arg) => !arg.startsWith('--'))
  if (!files.length) {
    console.error('Usage: pnpm figure check <file.json>...')
    process.exit(1)
  }
  let failed = false
  const reports: unknown[] = []
  for (const file of files) {
    let parsed: unknown
    try {
      parsed = JSON.parse(readFileSync(file, 'utf8'))
    } catch (error) {
      console.error(`${file}: not readable JSON (${(error as Error).message})`)
      failed = true
      continue
    }
    const blocks = Array.isArray(parsed) ? parsed : [parsed]
    blocks.forEach((block, index) => {
      const report = checkFigureBlock(block)
      const voice = voiceIssues(block)
      for (const finding of voice.errors)
        report.errors.push({ path: finding.path, message: `voice: ${finding.message}` })
      for (const finding of voice.warnings)
        report.warnings.push({ path: finding.path, message: `voice: ${finding.message}` })
      const where = blocks.length > 1 ? `${file}[${index}]` : file
      reports.push({ file: where, ...report })
      if (args.includes('--json')) return
      if (!report.errors.length && !report.warnings.length)
        console.log(`${where}: ok (${report.blockType})`)
      for (const issue of report.errors)
        console.log(`${where}: error   ${issue.path || '(block)'}: ${issue.message}`)
      for (const issue of report.warnings)
        console.log(`${where}: warning ${issue.path || '(block)'}: ${issue.message}`)
      if (!report.errors.length && file.startsWith(`${DRAFTS}/`))
        console.log(`${where}: preview ${devUrl(basename(file, '.json'))}`)
    })
    failed ||= reports.some((report) => (report as { errors: unknown[] }).errors.length > 0)
  }
  if (args.includes('--json')) console.log(JSON.stringify(reports, null, 2))
  process.exit(failed ? 1 : 0)
}

function schema(args: string[]) {
  const schemas = {
    chart: chartSpecJsonSchema,
    diagram: diagramSpecJsonSchema,
    explorable: explorableSpecJsonSchema,
  }
  const kind = args[0] as keyof typeof schemas
  if (!schemas[kind]) {
    console.error(`Usage: pnpm figure schema <${Object.keys(schemas).join('|')}>`)
    process.exit(1)
  }
  console.log(JSON.stringify(schemas[kind].schema, null, 2))
}

function functions() {
  const fns = Object.entries(EXPRESSION_FUNCTIONS).map(([name, fn]) => {
    const [low, high] = fn.arity
    return `${name}(${low === high ? low : `${low} to ${high}`} args)`
  })
  console.log(
    [
      'Operators: + - * / % ^ (power, right to left), comparisons < <= > >= == !=, && || !, and c ? a : b.',
      'Multiplication is always written: 2 * x, never 2x.',
      `Constants: ${Object.keys(EXPRESSION_CONSTANTS).join(', ')}.`,
      `Functions: ${fns.join(', ')}.`,
      'Names by field: surface z reads x, y; curve x/y/z read t; path next reads x, y, z, i, dzdx, dzdy;',
      'vectors read x, y, z; start, iterations, markers and level read params only. Every field reads every param id.',
      `Limits per expression: ${EXPRESSION_LIMITS.length} characters, ${EXPRESSION_LIMITS.nodes} terms, nesting depth ${EXPRESSION_LIMITS.depth}.`,
      'No loops or sums: write a short series out, and switch terms on with step(k, n) (1 once n >= k).',
    ].join('\n'),
  )
}

const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*-v\d+$/

const pascal = (id: string) =>
  id
    .replace(/-v\d+$/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

function scaffold(args: string[]) {
  const id = args[0] ?? ''
  const label = flag(args, '--label')
  if (!ID.test(id) || !label) {
    console.error(
      'Usage: pnpm figure new <name-v1> --label "<what it shows>" (lowercase, hyphens, ends in -vN)',
    )
    process.exit(1)
  }
  if ((BESPOKE_FIGURE_IDS as string[]).includes(id)) {
    console.error(`${id} already exists.`)
    process.exit(1)
  }
  const file = id.replace(/-v\d+$/, '')
  const component = pascal(id)
  const root = 'src/features/figures/bespoke'
  const componentPath = join(root, 'figures', `${file}.tsx`)
  if (existsSync(componentPath)) {
    console.error(`${componentPath} already exists.`)
    process.exit(1)
  }
  writeFileSync(
    componentPath,
    `'use client'

import { useState } from 'react'
import { FigureControl } from '../../ui/figure-control'
import type { BespokeFigureProps } from '../definitions'

type Props = BespokeFigureProps<'${id}'>

const DEFAULTS = { amount: 0.5 } satisfies Required<Props>

/** ${label}. Server-rendered at its starting props; that render is the view without JavaScript. */
export default function ${component}({ props }: { props?: Props }) {
  const start = { ...DEFAULTS, ...props }
  const [amount, setAmount] = useState(start.amount)
  return (
    <div className="space-y-5">
      <svg aria-hidden="true" className="mx-auto block w-full max-w-md" viewBox="0 0 320 120">
        <rect className="fill-foreground" height={40} rx={20} width={40 + amount * 240} x={20} y={40} />
      </svg>
      <div className="mx-auto max-w-md">
        <FigureControl
          format={(value) => value.toFixed(2)}
          label="Amount"
          max={1}
          min={0}
          onChange={setAmount}
          origin={start.amount}
          step={0.01}
          value={amount}
        />
      </div>
    </div>
  )
}
`,
  )

  const definitions = join(root, 'definitions.ts')
  const definitionSource = readFileSync(definitions, 'utf8')
  const anchor = '} as const satisfies Record<'
  if (!definitionSource.includes(anchor)) throw new Error(`${definitions}: anchor not found`)
  writeFileSync(
    definitions,
    definitionSource.replace(
      anchor,
      `  '${id}': {
    label: ${JSON.stringify(label)},
    props: z.strictObject({
      amount: unit.optional().describe('Starting amount, 0 to 1. Default 0.5.'),
    }),
    textAlternative: 'TODO: what the figure shows and the takeaway, in plain sentences.',
  },
${anchor}`,
    ),
  )

  const registry = join(root, 'registry.tsx')
  const registrySource = readFileSync(registry, 'utf8')
  const registryAnchor = '} satisfies { [Id in BespokeFigureId]'
  writeFileSync(
    registry,
    registrySource.replace(
      registryAnchor,
      `  '${id}': dynamic(() => import('./figures/${file}')),\n${registryAnchor}`,
    ),
  )

  const stories = 'src/blocks/figures/bespoke/Component.stories.tsx'
  if (existsSync(stories))
    writeFileSync(
      stories,
      `${readFileSync(stories, 'utf8').trimEnd()}\n\nexport const ${component}: Story = { args: figure('${id}') }\n`,
    )

  console.log(
    [
      `Created ${componentPath}, and added ${id} to definitions.ts, registry.tsx and the stories.`,
      'Next: write the figure, its props schema and its textAlternative (replace the TODO),',
      'then pnpm figure check on a block that uses it, and look at it in Storybook.',
    ].join('\n'),
  )
}

async function shotDraft(args: string[]) {
  const name = args[0]?.replace(/\.json$/, '').replace(/^\.figures\//, '')
  if (!name || !existsSync(join(DRAFTS, `${name}.json`))) {
    console.error(`Usage: pnpm figure shot <name> (needs ${DRAFTS}/<name>.json and pnpm dev)`)
    process.exit(1)
  }
  const page = flag(args, '--page')
  const url = page ? devUrl(name).replace(/\/figure-lab\/.*$/, page) : devUrl(name)
  const title = page
    ? String(
        (JSON.parse(readFileSync(join(DRAFTS, `${name}.json`), 'utf8')) as { title?: string })
          .title ?? '',
      )
    : undefined
  if (
    !(await fetch(url)
      .then((response) => response.ok)
      .catch(() => false))
  ) {
    console.error(`${url} is not answering: start pnpm dev, then run this again.`)
    process.exit(1)
  }
  const { shot } = await import('./figure-shot')
  const { errors, written } = await shot(name, url, join(DRAFTS, 'shots'), title)
  console.log(written.join('\n'))
  for (const error of errors) console.log(`browser error: ${error}`)
  process.exit(errors.length ? 1 : 0)
}

function ensureDrafts() {
  if (!existsSync(DRAFTS)) mkdirSync(DRAFTS)
}

const [command, ...rest] = process.argv.slice(2)
switch (command) {
  case 'list':
    list()
    break
  case 'example':
    ensureDrafts()
    example(rest)
    break
  case 'check':
    check(rest)
    break
  case 'schema':
    schema(rest)
    break
  case 'functions':
    functions()
    break
  case 'shot':
    await shotDraft(rest)
    break
  case 'add': {
    const name = rest[0]?.replace(/\.json$/, '').replace(/^\.figures\//, '') ?? ''
    const { addToPost } = await import('./figure-add')
    await addToPost(join(DRAFTS, `${name}.json`), rest.slice(1))
    break
  }
  case 'new':
    scaffold(rest)
    break
  default:
    console.error(
      'Usage: pnpm figure <list|example|check|schema|functions|shot|add|new> (see scripts/figure.ts)',
    )
    process.exit(1)
}
