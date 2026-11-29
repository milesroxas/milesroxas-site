---
name: miles-work-ask
description: "Router over the miles-work-* skills for work entries (case studies) on milesroxas.com. Finds the stage a work entry is at in the editorial flow, from interview to publish, and runs the one skill for that stage. Holds the shared flow, the spec and the works inventory. Invoke as /miles-work-ask."
disable-model-invocation: true
---

# Ask about a work entry

A work entry is made with Miles in nine stages, each closed by him. Answer with **one skill**: name the stage, say in one line what he will be asked to do in it, then run it. Never run two stages in one turn; each stage starts from what he approved in the one before.

Two files rule every stage:

- **`references/flow.md`:** the stages, the gates, the notes, the rules of working with Miles, and what to do when he asks for a stage out of order.
- **`references/spec.md`:** what an entry must contain and how it is built.

## Route in one question

**What does `status` say in `Portfolio/Works/<Project>/<Project>.md`?** (the vault path is in `references/flow.md` → Files)

| `status` | Skill | Miles will |
| --- | --- | --- |
| no note | walk "No project note yet" in `references/flow.md`: it covers one-off help, a small fix to a live work, a new project, and material he already has | |
| `interview` | `/miles-work-interview` | finish the story, confirm the playback |
| `brief` | `/miles-work-brief` | pick the decisions and the angle |
| `outline` | `/miles-work-outline` | pick title, summary and headings |
| `draft` | `/miles-work-draft` | read one section at a time |
| `edit` | `/miles-work-edit` | accept or reject queries, lock the copy |
| `media` | `/miles-work-media` | supply or approve each artifact |
| `compose` | `/miles-work-compose` | flip between rendered layouts and pick one |
| `build` | `/miles-work-build` | receive the CMS draft |
| `proof` | `/miles-work-publish` | read the rendered draft, say "publish" |
| `published` | see "Changing a published work" in `/miles-work-publish` | |

When he wants an entry worked on and names no project, list the folders in `Portfolio/Works/` with each `status` and ask which one. One-off help needs no project.

## When he asks for a stage out of order

Walk "Out of order" in `references/flow.md`. Every stage skill walks the same tree, so the answer is the same whichever skill his words loaded.

## Overlaps

| If you're torn between | Ask | Then |
| --- | --- | --- |
| interview / brief | Has he confirmed the playback? | No → interview. A brief built on a half-told story argues the wrong thing. |
| outline / draft | Is it a heading or the order, or the sentences under it? | Structure → outline. Sentences → draft. |
| draft / edit | Is every section signed? | No → draft, where he reacts to new text, unless he asks for an edit pass by name. Yes → edit, where he answers queries on existing text. |
| edit / `miles-brand-content` | Is it this entry, or any other copy? | A work entry in the flow → edit, which uses brand-content for voice and claims. One field elsewhere, a bio, a post → brand-content. |
| compose / build | Is he choosing a layout, or loading the chosen one? | Choosing, or "show me" → compose: a local prototype, nothing in the CMS. Loading → build. |
| compose / `emil-prototype` | Is it a work page, or any other interface? | A work page or one of its sections → compose. Anything else → emil-prototype. |
| build / publish | Has he seen it rendered? | No → publish opens with the proof. Build ends at the admin link. |
| `miles-work-*` / `miles-site-posts` | Is the document a work or a post? | Posts have their own block rules. Never apply one to the other. |

## A work that is already live

`references/inventory.md` lists the live works and each one's gaps. Enter through "No project note yet" in `references/flow.md`. Every write is a draft over the live page, which stays as it is until he says "publish".

## When nothing fits

Say so. These skills cover `works` documents only. Posts → `miles-site-posts`. A bio, CV, LinkedIn post or any single field → `miles-brand-content`. A cover or poster on its own → `miles-visual-brand`. A film of the product on its own → `emil-package-my-work`. An audit of all works against the spec is planned and not built: until then, read `references/inventory.md` and check one work against the spec's Verify list by hand.
