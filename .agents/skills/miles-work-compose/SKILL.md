---
name: miles-work-compose
description: "Stage 7 of a work entry (case study) on milesroxas.com: prototypes the page's composition with Miles before anything is written to the CMS. Builds three different arrangements of the site's real blocks, holding the entry's real copy and media, at a throwaway dev-only route behind a picker; he flips, picks, mixes; the block map he chooses is written down and the prototype deleted. Use when the copy and media are ready to lay out, or when Miles asks how a work page or one of its sections should be laid out. Triggers on: compose the page, composition, layout options, which blocks, block map, prototype the case study, prototype the page, mock up the page, show me a few layouts, try a few compositions, how should this section look, riff, mix."
---

# Work compose

A composition is which block carries each part of each section. Miles judges it rendered, at full size, with the real words and files in it: a block map in a table reads the same for a page that works and one that does not.

This skill is `emil-prototype` run on one work page. Load `~/.claude/skills/emil-prototype/SKILL.md` and follow its seven phases. This file holds only what a work page fixes or changes in them.

Read first: `flow.md` and `spec.md` (Sections, Block chooser) in `.agents/skills/miles-work-ask/references/`. Then `<Project>.md`, the current draft and the shot list, when the work has notes.

`<slug>` below is the work's site slug when it is live, otherwise the project name in kebab-case.

## Hard rules

1. **Never write to the CMS.** No `create*`, `update*`, `patchBlock`, `insertBlock`, `moveBlock`, and no `pnpm cms:upload`. Reads are fine: `findWorks`, `findMedia`, `findVideos`, `outlineDocument`, `getBlock`. The MCP is production, and the point of this stage is to choose before anything exists there.
2. **The draft's words are never changed, cut or reordered.** All copy lives once, in `content.ts`; a variant file holds no sentence of its own. A layout that only works with different words is a different draft, and that is `miles-work-edit`'s call.
3. **Only what the CMS can hold.** Existing blocks with their existing options. No `className`, no new component, no CSS. `miles-work-build` has to rebuild the pick exactly, from fields.
4. **Real media at its real size.** A block is chosen by the artifact's shape, so a 16:9 stand-in for a portrait screenshot picks the wrong block.
5. **Never commit the prototype.** Miles commits in this checkout mid-session; step 3 keeps the files out of his `git status`.

## What changes in emil-prototype

| Phase | Here |
| --- | --- |
| 1 Scope | The whole page. When he asks for one section: build that section and the one before and after it; leave the rest of the page out, and vary only the one he named |
| 2 Recon | Done: the materials are the site's blocks. A live work's current layout is variant 1, named Baseline, rebuilt as found even where it breaks the spec; say which spec rules it breaks |
| 3 Loadout | `emil-design-foundations` only, for hierarchy and spacing: they are all a composition can change. Skip every other emil skill, the two "every run" ones (`emil-ui-polish`, `emil-touch-and-accessibility`) included: they judge the blocks' own code, which no variant may touch. A flaw in a block itself goes under Parked in `<Project>.md`, or into your reply when there is no note |
| 5 Harness | Copy the one in `harness/`. Never write your own: it is tested against the real work page, and its picker is the verbatim one |
| 6 Table | No pick in any table of this stage, as emil says. This overrides flow rule 5: he is about to look for himself. Give yours only when he asks, or answers "your pick" |
| 7 Decision | The block map, then teardown. Nothing is promoted: the CMS build is the next stage |

## Steps

### 1. Ask

One message. Say what the prototype will hold: which copy (draft version, or the live page), which artifacts are real files and which are labelled frames. Then ask:

- The whole page, or the sections he is unsure of?
- A block or a live work he wants this to look like, or wants ruled out?

```
Is the copy locked, or live?
├── Yes → continue
└── No → say once that a later edit can break the fit. Continue on the current version when he says go
```

### 2. Directions, before any variant code

Run `node .agents/skills/miles-work-compose/scripts/blocks.mjs` for the blocks a section can hold. For every block you mean to propose, run it again with the slug and open the config file it names: the crop a block forces on its media and the length its fields allow are only there. He approves the directions on what you tell him here, so a limit found after this step costs a round.

Three variants; up to five when he asks. Each takes a different position on at least one axis, and you can name it in a phrase:

| Axis | One end | Other end |
| --- | --- | --- |
| What follows the heading | the artifact | the paragraph |
| Density | one large artifact | several small ones |
| Interaction | everything on the page | grouped behind tabs, a carousel or a list |
| Rhythm | even bands | sections set apart by theme or spacing |

Two variants that differ only in `layout: left | right`, `textSize` or `theme` are one variant. Replace one.

Send a table: name, axis, and the blocks for each section by admin label (Stacked, Split, Pair). Under it, per variant:

- **Crops and limits:** each artifact a block will crop, and to what; each field the copy overruns.
- **Not from you:** every label you had to supply. Tabs, Media list, Step list and Insight list need short titles the draft lacks. Shorten one from the item's own caption or heading; a `blockName` is an admin note, never copy. He approves or rewrites each before it is built.

He rules directions in or out here; he judges them only rendered. Stop.

### 3. Install

```bash
P="src/app/(frontend)/proto"; H=".agents/skills/miles-work-compose/harness"
[ -f "$P/kit.ts" ] || { mkdir -p "$P" && cp "$H"/{Stage.tsx,kit.ts,picker.css} "$P/" && cp -R "$H/ph" "$P/"; }
mkdir -p "$P/<slug>" "public/proto-media/<slug>" && cp -R "$H/slug/." "$P/<slug>/"
for line in 'src/app/(frontend)/proto/' 'public/proto-media/'; do grep -qxF "$line" .git/info/exclude || echo "$line" >> .git/info/exclude; done
```

The page is a `.dev.tsx` route: a production build never compiles it. The two `.git/info/exclude` lines are local to this clone and stay after teardown.

### 4. `content.ts`, once

Replace the sample. Copy and opening fields come from the draft version, word for word.

```
Where is each artifact?
├── The work is live → `findWorks` by id with `depth: 2` returns every media document populated; pass each through `uploaded()`
├── The shot-list row has an id → `findMedia` or `findVideos` by id; pass the document through `uploaded()`
├── The file exists, not uploaded → copy it into `public/proto-media/<slug>/`; `image()` or `loop()` with its true pixel size
└── Not made yet → `frame('<shot # and what it shows>', <planned width>, <planned height>)`
```

### 5. Variants

One file per variant in `variants/`, one `export const` per section, all listed in `variants/index.ts` in picker order. Delete the sample `quiet.ts`. The spec's Sections rules bind every variant but Baseline.

Copy each block's shape from the sample story `blocks.mjs <slug>` names. A misspelt field is not an error: the block renders without it.

Then `./node_modules/.bin/tsc --noEmit -p tsconfig.json 2>&1 | grep 'proto/'` must print nothing.

### 6. Run it and look

```
lsof -nP -iTCP:3000 -sTCP:LISTEN
├── A process whose working directory is this repo (`lsof -a -p <pid> -d cwd -Fn`) → use it
├── Any other process → stop and tell him
└── Nothing → `pnpm dev`, in the background. If its log stops on a schema prompt, never answer it: stop the server and tell him
```

In a worktree the port is `DEV_PORT` in its `.env`.

```bash
node .agents/skills/miles-work-compose/scripts/shots.mjs http://localhost:3000/proto/<slug> <scratchpad dir>
node .agents/skills/miles-work-compose/scripts/shots.mjs http://localhost:3000/proto/<slug> <scratchpad dir> 390
```

Read every `-band` image before he sees the page. He is never the one who finds the broken variant.

```
What is wrong?
├── `errors` is not empty, or a block is blank → a field is wrong. Fix it, shoot again
├── A crop cuts off what the caption points at
│   ├── A block option fixes it (ratio, size, side) → change it, shoot again
│   └── The block forces that crop → keep the variant. It goes in the hand-over as this variant's cost,
│         with the block that would show the artifact whole
├── A heading sits alone at the foot of a band, or two variants look the same at 390 → say so in the hand-over
└── Nothing → hand over
```

Tabs, a Media list and a carousel are shot in their first state only. Say that; he clicks through the rest.

### 7. Hand over

1. `http://localhost:3000/proto/<slug>`. Keys: `1` to `N` or `←` `→` switch, `R` replays the entrances.
2. One desktop band image per variant, of the section that differs most, in the message.
3. emil's table: variant, axis, when it is the right choice, its cost.

Then stop. The choice is his.

### 8. Rounds

His reply can hold several of these. Apply each that it holds:

```
├── Parts of more than one variant ("Quiet, with the tabs from Dense") → emil's MIX.md. A row is a section.
│     Build `<Base>+` as a new file that imports the named sections; the originals stay in the picker
├── An option on a block (side, ratio, size, theme, spacing) → change it in that variant
├── None of them → riff: a new set around what he leaned toward, from step 2
├── A word → not here. One line under Parked, for `miles-work-edit`
└── Something no block does → say so and name the nearest block. A new block or option is site work: Parked
```

After any change: shoot that variant again, read the bands, and show him the changed one. A pick that came with a change ("the second, but flipped") reaches the gate when he has seen the changed version and still picks it.

## Gate

Miles picks a variant, as it now stands.

```
Does the work have a project note?
├── Yes → write the block map under `## Block map` in `<Project>.md`, then the sign-off row
└── No (one-off help) → give the block map in your reply. No note, no row, no `status`
```

1. **The block map:** the variant's name and axis; one row per block in page order (`section | block | options that differ from the default | copy it holds | media`); every label he approved; each rejected variant with his reason in his words, or "no reason given".
2. **Tear down,** unless he says to keep it: delete `src/app/(frontend)/proto/<slug>` and `public/proto-media/<slug>`; when no other work is in them, delete `proto/` and `proto-media/` themselves; stop the dev server only if you started it. With no dev server left running, delete `.next/dev/types` too: it still names the deleted route, and `tsc` fails on it until the next `pnpm dev`. `git status` shows no `proto` path.
3. **`status`:** `build` when the copy is locked and every shot-list row has an id, a figure or a cut. Otherwise leave it, and say which stage is still open and that a change to a section's parts reopens its rows in the map.
