#!/usr/bin/env node
// Prints the blocks a work section can hold, from the manifest the repo generates
// out of the block configs (pnpm generate:block-controls).
//   node blocks.mjs              one line per block: what it holds, what can vary
//   node blocks.mjs <slug>...    every field of those blocks, with options and the editor's notes
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const manifest = JSON.parse(
  readFileSync(resolve(root, 'src/stories/block-controls/manifest.generated.json'), 'utf8'),
)

// Not for a new work entry: the band itself, and the legacy top-level blocks (spec.md, Sections).
const SKIP = new Set([
  'section',
  'archive',
  'callout',
  'cta',
  'formBlock',
  'mediaBlock',
  'slider',
  'tabs',
  'content',
])

// Where a block's config and stories live: rows of a list, crops and limits are only there.
const sources = (slug) => {
  const blocks = resolve(root, 'src/blocks')
  for (const entry of readdirSync(blocks, { recursive: true })) {
    if (!String(entry).endsWith('config.ts')) continue
    const file = resolve(blocks, String(entry))
    if (!readFileSync(file, 'utf8').includes(`slug: '${slug}'`)) continue
    const folder = dirname(file)
    const stories = readdirSync(folder).filter((name) => name.endsWith('.stories.tsx'))
    return [file, ...stories.map((name) => resolve(folder, name))].map((path) =>
      path.slice(root.length + 1),
    )
  }
  return []
}

const options = (field) => (field.options ?? []).map((option) => option.value).join(' | ')
const isDesign = (field) => field.group === 'Design' || field.name === 'theme'

const asked = process.argv.slice(2)
const unknown = asked.filter((slug) => !manifest[slug])
if (unknown.length > 0) {
  console.error(`No such block: ${unknown.join(', ')}`)
  process.exit(1)
}

if (asked.length === 0) {
  for (const block of Object.values(manifest)) {
    if (SKIP.has(block.slug)) continue
    const holds = block.fields
      .filter((field) => !isDesign(field) && !field.options)
      .map((field) => field.name)
    const varies = block.fields
      .filter((field) => field.options && field.name !== 'theme')
      .map((field) => `${field.name}: ${options(field)}`)
    console.log(`${block.slug} (${block.label})`)
    console.log(`  holds   ${holds.join(', ')}`)
    if (varies.length > 0) console.log(`  varies  ${varies.join('; ')}`)
  }
} else {
  for (const slug of asked) {
    const block = manifest[slug]
    console.log(`${block.slug} (${block.label})`)
    for (const field of block.fields) {
      const parts = [field.name]
      if (field.options) parts.push(`= ${options(field)}`)
      if (field.defaultValue !== undefined)
        parts.push(`(default ${JSON.stringify(field.defaultValue)})`)
      if (field.if)
        parts.push(`[shown when ${field.if.arg} is ${field.if.truthy === false ? 'off' : 'on'}]`)
      console.log(`  ${parts.join(' ')}`)
      if (field.description) console.log(`      ${field.description}`)
    }
    const [config, ...stories] = sources(slug)
    if (config) console.log(`  rows, crops and limits: ${config}`)
    for (const story of stories) console.log(`  a valid sample: ${story}`)
  }
}
