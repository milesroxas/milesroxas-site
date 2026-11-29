---
name: miles-work-media
description: "Stage 6 of a work entry (case study) on milesroxas.com: works through the shot list with Miles, finding, capturing or making each image, loop, video, chart and diagram, showing him each one before it is uploaded, and writing the media ids into the draft. Use once the outline is approved, when Miles wants to sort out the visuals for a case study. Triggers on: media for the case study, shot list, screenshots, capture the screens, cover image, hero image, upload the media, make the loop, visuals for this work."
---

# Work media

Every artifact in an entry is evidence for the section it sits in. Miles decides what counts as evidence and approves each file before it goes up: uploads land in the production bucket, and nothing there is a draft.

Read first: `flow.md` and `spec.md` (Opening fields, Sections, Block chooser, Media) in `.agents/skills/miles-work-ask/references/`, `<Project>.md`, `<Project> Outline.md`, and the current draft from disk.

## Steps

### 1. The shot list, with him

Show the shot list (in `<Project> Outline.md`, or under `## Shot list` in `<Project>.md` when he came in with media only), updated to the current draft's callouts when a draft exists, plus two rows the sections do not hold: the hero (`hero.media`) and the share image (`meta.image`). Ask him to mark each row:

```
have    → he gives the path, or names where it lives
capture → the live product or a local build can show it
make    → it has to be produced: a loop, a film, a brand visual
figure  → a chart or a diagram; nothing to upload, the build stage writes its spec
cut     → the section loses this artifact
```

Never guess a mark. He knows which screens are current, which are under NDA and which he is not proud of.

A cut that leaves a decision section with no artifact makes that section an assertion. Say so once; he decides.

### 2. Route each row

```
What is the mark?
├── have    → check it against the spec: shape, size, the real product on screen. A miss is a question to him, never a silent crop
├── capture → reuse first: `findMedia` and `findVideos` for an upload that already shows it
│             otherwise screenshot the real product at 2x, light or dark as he says
├── make
│   ├── A loop or a film of the product → `emil-package-my-work`; the video rules in `miles-site-posts` → Media
│   └── A cover, poster or brand visual → `miles-visual-brand`
└── figure  → collect the data points and their source from the ledger; hand them to build
```

- **Protected work:** nothing leaves the machine to any service other than the site's own upload, and client names or data in a frame are a question to him before capture.

### 3. Show before upload

For each file, in the conversation: the image itself (or a frame and the path, for video), the section it proves, its caption from the draft, and its alt text. Batch by section, 3 files a message at most, so each one gets looked at.

```
His answer per file:
├── Approve → upload
├── Change  → redo, show again
└── Cut     → mark the row cut, remove the callout from the draft
```

### 4. Upload

Commands and flags: `spec.md` → Media. Alt text passes lint kind `altText` first. The last output line is the id.

After each upload, write the id into the shot list and, when a draft exists, into its callout (`Id: <n>`, and `Video: <n>` for a video with sound). An id kept only in the conversation is lost when the session ends, and the build stage starts from the notes.

### 5. Captions

A caption is copy, and copy changes on his word only. Before the lock, propose the new caption beside the file and apply it in the draft when he approves. After the lock, a caption change is a query for `miles-work-edit`, never an edit here.

## Gate

Every row has an id, is a figure with its data, or is cut, and Miles has approved each file. Add the sign-off row.

```
Where is the copy?
├── Locked → set `status: compose`, or `build` when a block map is already signed off. Stop
├── In an open stage → leave `status` as it is, say that media is done and which stage the copy is at
└── There is none (he came in with media only) → say the entry still needs copy, and ask whether he starts
      from the interview or brings a draft. Set `status` to the stage he names
```
