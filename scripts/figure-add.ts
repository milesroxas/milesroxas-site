import { readFileSync } from 'node:fs'
import { checkFigureBlock } from '@/features/figures/authoring'

/**
 * `pnpm figure add <name> --post <id|slug> (--after "<phrase>" | --section <n>) [--publish]`
 * puts a checked draft into a post on the LOCAL database, to see it in a real
 * post before the production MCP can hold it. `--after` places it right after
 * the block whose text contains the phrase; `--section` appends it to section
 * n (1-based). A figure with the same title already in the post is replaced in
 * place, so re-running after an edit updates it. Saves a draft unless
 * `--publish`. Refuses any database but local Docker.
 */

type Block = { blockType?: string; blocks?: Block[]; id?: string; [key: string]: unknown }

const USAGE =
  'Usage: pnpm figure add <name> --post <id|slug> (--after "<phrase>" | --section <n>) [--publish]'

export async function addToPost(file: string, args: string[]) {
  const flag = (name: string) => {
    const at = args.indexOf(name)
    return at >= 0 ? args[at + 1] : undefined
  }
  const post = flag('--post')
  const after = flag('--after')
  const sectionFlag = flag('--section')
  if (!post || (!after && !sectionFlag)) throw new Error(USAGE)

  process.loadEnvFile('.env')
  const host = new URL(process.env.POSTGRES_URL ?? 'postgres://missing').hostname
  if (host !== '127.0.0.1' && host !== 'localhost')
    throw new Error(`POSTGRES_URL points at ${host}: figure add writes to the local database only`)
  // The dev server owns the schema; this run only writes rows.
  process.env.PAYLOAD_DB_PUSH = 'false'

  const block = JSON.parse(readFileSync(file, 'utf8')) as Block
  if (checkFigureBlock(block).errors.length)
    throw new Error(`${file} has errors: run pnpm figure check ${file} and fix them first`)

  const [{ default: config }, { getPayload }] = await Promise.all([
    import('@payload-config'),
    import('payload'),
  ])
  const payload = await getPayload({ config })
  const doc = /^\d+$/.test(post)
    ? await payload.findByID({ collection: 'posts', id: Number(post), draft: true, depth: 0 })
    : (
        await payload.find({
          collection: 'posts',
          where: { slug: { equals: post } },
          draft: true,
          depth: 0,
          limit: 1,
        })
      ).docs[0]
  if (!doc) throw new Error(`No post ${post}`)
  if (doc.source === 'external')
    throw new Error(
      `Post ${doc.id} is external: its page links out and never renders a layout. Pick an internal post.`,
    )

  const layout = structuredClone((doc.layout ?? []) as Block[])
  const sections = layout.filter((entry) => entry.blockType === 'section')
  if (!sections.length)
    throw new Error(
      `Post ${doc.id} has no sections yet: write its body first (miles-site-posts), then add the figure.`,
    )

  // Re-running after an edit replaces the earlier copy instead of adding a second.
  let replaced = false
  for (const section of sections) {
    const at = (section.blocks ?? []).findIndex(
      (child) => child.blockType === block.blockType && child.title === block.title,
    )
    if (at >= 0 && section.blocks) {
      section.blocks[at] = { ...block, id: section.blocks[at]?.id }
      replaced = true
    }
  }

  let where = 'its earlier place'
  if (!replaced && after) {
    const needle = after.toLowerCase()
    const hits = sections.flatMap((section, sectionIndex) =>
      (section.blocks ?? [])
        .map((child, childIndex) => ({ child, childIndex, section, sectionIndex }))
        .filter(({ child }) => JSON.stringify(child).toLowerCase().includes(needle)),
    )
    if (hits.length !== 1)
      throw new Error(
        hits.length
          ? `"${after}" appears in ${hits.length} blocks: use a longer phrase`
          : `"${after}" is in no block of post ${doc.id}: copy a phrase from the paragraph`,
      )
    const [hit] = hits
    if (!hit) throw new Error('unreachable')
    hit.section.blocks?.splice(hit.childIndex + 1, 0, block)
    where = `section ${hit.sectionIndex + 1}, after block ${hit.childIndex + 1}`
  } else if (!replaced) {
    const at = Number(sectionFlag)
    const section = sections[at - 1]
    if (!section) throw new Error(`Post ${doc.id} has ${sections.length} sections; --section ${at}`)
    section.blocks = [...(section.blocks ?? []), block]
    where = `the end of section ${at}`
  }

  const publish = args.includes('--publish')
  await payload.update({
    collection: 'posts',
    id: doc.id,
    data: { layout, ...(publish ? { _status: 'published' } : {}) },
    draft: !publish,
    context: { disableRevalidate: true },
  } as Parameters<typeof payload.update>[0])

  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'
  console.log(
    [
      `${replaced ? 'Replaced' : 'Added'} ${block.blockType} "${String(block.title ?? '')}" in post ${doc.id} at ${where}, ${publish ? 'published locally' : 'as a draft'}.`,
      publish
        ? `Page: ${base}/posts/${doc.slug}`
        : `Admin (live preview): ${base}/admin/collections/posts/${doc.id}`,
    ].join('\n'),
  )
  process.exit(0)
}
