---
name: miles-work-build
description: "Stage 8 of a work entry (case study) on milesroxas.com: lays the locked copy and approved media into CMS blocks through the milesroxas-cms MCP, from the block map he picked in the compose stage, and saves it as a draft. Use when the copy is locked and the media has ids, or when Miles asks to build, lay out or load a case study into the CMS. Triggers on: build the case study, put it in the CMS, load the work entry, create the work draft, save the CMS draft."
---

# Work build

Build is layout, never writing. Every word comes from the locked version and every file from the shot list. When the layout needs a word the draft does not have, that is a query for `miles-work-edit`.

Read first: `flow.md` and `spec.md` in `.agents/skills/miles-work-ask/references/`, `<Project>.md`, the locked draft from disk, `docs/mcp.md`, and "Editing a live post" in `.agents/skills/miles-site-posts/SKILL.md` (the same tool rules hold for works).

```
Is there a locked version, or a version whose skipped lock has its sign-off row?
├── No → stop. Name the missing input ("Out of order" in `flow.md`)
└── Yes
    ├── A callout with no id, no figure and no cut? → ask: wait for media, or build without that artifact
    └── Otherwise → continue
```

## Steps

### 1. Fields

Run `describeFields` for `works` and for every block type you plan to use. Shapes change; a field name from memory fails the save or, worse, is ignored.

Resolve `client` and `capabilities` to ids (`findClients`, `findCapabilities`). A record that does not exist is a question to Miles before you create it.

### 2. The block map

```
Does `<Project>.md` hold a `## Block map` with a sign-off row?
├── Yes → build exactly that: every block, option and approved label as written. No second round
└── No → he came in past compose. Say that `miles-work-compose` shows the layout rendered before anything
          is written, and ask: compose first, or build from a table?
          └── A table → one row per block (`section | block | holds | media`), each block from the spec's
                block chooser. Where two blocks fit, show both. He confirms or changes rows before any write
```

A block decides how the evidence reads on the page. He has seen every block rendered and you have not, so the choice is never yours alone.

### 3. Save as a draft

```
Is `work_id` set in `<Project>.md`?
├── No → `createDocument`, collection `works`, `draft: true`. Write the new id into `<Project>.md`
└── Yes (a refresh)
    ├── Read the current layout with `outlineDocument` (the latest draft) and the published one with `findWorks`.
    │     They differ → he has unpublished changes in the CMS. Ask before saving over them
    ├── Sections that survive keep their block `id`
    └── `updateDocument` with `draft: true`. The live page stays as it is until publish
```

- **Every write carries `draft: true`.** The MCP is production. A write without it can publish, or unpublish a live work that has a newer draft.
- **`updateWorks` takes top-level fields; `createDocument` and `updateDocument` take `data`.** A `data` wrapper on `updateWorks` is ignored without an error.
- **Markdown fields refuse `<word>`.** Fix the character, never the meaning; a wording change goes back to edit.
- **A `show*` field (`showCallout`, `showList`, `showBody`, `showEyebrow`) reads true when the field it gates has content.** To hide something, leave the field empty. Sending the gate as `false` clears the content.
- **Protected work:** set `isProtected` and `fallbackWork` from the brief, in the same save. A protected work with no fallback named is a question to him first.

A refused save names each problem by path. Fix those paths and resend. Never drop a block to get a save through.

### 4. Verify

Run the Verify list in `spec.md`. Then compare word for word: every heading, body and caption in `outlineDocument` and `getBlock` against the locked draft. A difference is a bug in the build; fix the CMS to match the note.

### 5. Report

1. The admin link: `https://www.milesroxas.com/admin/collections/works/<id>`
2. Any row that had to differ from the block map, and why. A refused field is the only reason; taste is not.
3. What the Verify list returned.
4. That the rendered page has not been looked at: the draft preview accepts team members only, so the first eyes on it are his, in the next stage.

## Gate

The block map is the one he picked or confirmed, the draft is saved, Verify passes, and he has the admin link. Add the sign-off row with the work id, set `status: proof`, and stop. Nothing is published here.
