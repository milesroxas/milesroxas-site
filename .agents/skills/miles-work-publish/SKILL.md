---
name: miles-work-publish
description: "Stage 9 of a work entry (case study) on milesroxas.com: runs the proof with Miles on the rendered CMS draft, applies his corrections, publishes only when he says so, then checks the live page and closes out the notes. Use when a work draft is built and Miles wants to proof, review, fix or publish it. Triggers on: proof the case study, proofread, check the preview, corrections, ready to publish, publish the work, go live, ship the case study."
---

# Work proof and publish

The proof is Miles reading the page as a visitor will see it. You cannot open the draft preview: it accepts team members only. Never say or imply that you looked at the render. What you can check is the data, and you say so.

Read first: `flow.md` and `spec.md` in `.agents/skills/miles-work-ask/references/`, `<Project>.md`, and the locked draft from disk. When he came in at this stage with no locked note, the CMS draft is the only copy: "the note" below then means nothing to update.

## Steps

### 1. Hand him the proof

Send the admin link (`https://www.milesroxas.com/admin/collections/works/<work_id>`, then Live Preview) and ask for three reads:

1. **The card and the 15 seconds:** the work card, the hero, the intro. Would he click it?
2. **The 60-second scan:** headings and captions only, at desktop width.
3. **The full read, on his phone:** every section, every loop playing, every image sharp.

Ask him to send corrections as a list, each with the section it is in.

### 2. Sort each correction

```
What kind is it?
├── A typo, a spacing or a punctuation slip → fix in the CMS and in the locked note, same turn
├── A wording change → it is his text: apply it in both places, lint it, report what the lint flags
├── Layout he can name (this block, this size, this order) → `patchBlock` or `moveBlock`; update those rows of the block map
├── Layout he cannot name ("this section doesn't work") → `miles-work-compose` on that section, then patch the CMS to the pick
├── Media (wrong crop, blurry, wrong file) → back to `miles-work-media` for that row, then patch the block
└── Structure (a section should go, move or split; the angle reads wrong) → stop. That is an edit pass: set `status: edit` and say why
```

Every CMS write in this step carries `draft: true`. Every copy change lands in the note and the CMS together: the next refresh of this work starts from the note, and a fix made only on the site is lost then.

After each batch, list what changed and ask him to reload the preview. Repeat until he has no corrections.

### 3. Before the word

Run the Verify list in `spec.md`. Then send the checks only he can answer, as one list he answers with a word each:

- Is it protected? Is the access setup as he wants it?
- Which `relatedWorks`, if any?
- Should the home page or the works index feature it? That is a separate change to another document: on a yes, write it under Parked and do it after this work is live.
- Does anyone at the client need to see it first?

### 4. Publish

```
Has Miles said "publish" for this work, in this conversation, after his last correction?
├── No → do not publish. "Looks good" is not the word; ask
└── Yes → `updateDocument`, collection `works`, the `id`, `draft: false`, `data` holding the unchanged `title`.
          Then `findWorks` by id, without `draft: true`, which returns the published version:
          ├── `_status` is `published` and its section headings match `outlineDocument` → step 5
          └── Anything else → stop. Leave `status` at `proof`. Tell him what the read returned, and for a work
                that was live before, whether its public URL still loads. Never retry with another tool or payload
```

Publish with `updateDocument`, never `updateWorks`: the site tool sends `_status: published`, and the generated one can leave the document a draft and take a live work off the site.

Publishing is public the moment it saves, and caches and crawlers keep what they fetched. An approval from an earlier session, or for another work, does not carry over.

### 5. After it is live

1. Open `https://www.milesroxas.com/works/<slug>` and confirm the page loads with every section. Say how you looked.
2. Check the share data: `meta.title`, `meta.description`, `meta.image` are set on the published document.
3. `<Project>.md`: add the sign-off row with the URL and the date, set `status: published`.
4. `.agents/skills/miles-work-ask/references/inventory.md`: add or update this work's row, with its gaps column empty or listing what he chose to leave.
5. Report the URL, what you checked, and what you did not.

## Changing a published work

A change to a live entry is never made straight on the page.

```
How big is the change?
├── A typo, a broken link, one swapped file → the small fix below
└── Anything else a reader would notice → enter through "No project note yet" in `flow.md`
```

The small fix skips the three reads, the checks in step 3 and the Verify list. It needs no project note; when one exists, change it too.

1. Compare the published copy (`findWorks`) with the latest draft (`outlineDocument`, `getBlock`). They differ → he has unpublished changes that would go live with the fix. Tell him and ask before any write.
2. Make the fix with `draft: true`: `updateDocument` for a field, `patchBlock` for text or media in a block.
3. Show old against new. Fix only what he named, even when `inventory.md` lists other gaps for this work; name those once.
4. Publish by step 4, on his "publish".
