# Figures and long-form authoring

Charts, diagrams and interactive 3D explorables as CMS blocks an agent can write as validated text, bespoke coded figures a CMS row picks by id, plus Markdown input for prose. A team agent drafts over the `milesroxas-cms` MCP server ([mcp.md](mcp.md)); a person reviews in live preview and publishes.

Charts and diagrams were ported from sas-site (`~/SITES/sas-site`) in [composer-roadmap.md](archive/composer-roadmap.md) Phase 8. Explorables are new here; bespoke figures were ported later, with sas-site's two Streak figures as the first entries.

Agents make figures through the `miles-site-figures` skill (`.agents/skills/miles-site-figures`) and the `pnpm figure` toolkit below, never from a blank spec.

The principle: model the author's mental model, and the author is an LLM. It is reliable when it writes a constrained spec and a validator answers with precise errors. It is unreliable when it places pixels. So a spec says what, never where, and the renderer owns layout, palette, type and motion.

## Map

| Piece | File | Owns |
| --- | --- | --- |
| Spec schemas | `src/features/figures/spec/` | `chart.ts`, `diagram.ts`, `explorable.ts` (zod), `expression.ts` (the explorable math language), `limits.ts` (every ceiling, stated once), `read.ts` (the one parser), `json-schema.ts` (the same schemas as JSON Schema for the admin editor, `payload-types` and MCP) |
| Save-time layout | `src/features/figures/layout/` | `graph.ts` (ELK, flow and state), `sequence.ts` and `timeline.ts` (arithmetic, computed at render), `index.ts` (`LAYOUT_VERSION`, spec hash, budget, `currentLayout`) |
| Renderers | `src/features/figures/ui/` | `figure-frame.tsx` (shared shell), `canvas.ts` (how a drawing sizes to its frame), `text-lines.tsx` (the one way SVG type is set), `chart/` (model, table, legend, lazy canvas), `diagram/` (server SVG) |
| Blocks | `src/blocks/figures/` | `chart` and `diagram` configs and components, `shared.ts` (frame fields), `spec-field.ts`, `Shell.tsx` (band, container, grid) |
| Document boundary | `src/plugins/figures/index.ts` | Validation that answers on drafts, save-time diagram geometry |
| Markdown input | `src/fields/markdownInput.ts` | The write-only `markdown` and `replace` pair |
| Code block | `src/blocks/Code/` | One config, offered inline in a post body and in the Section run; the listing itself is the `components/ui/code-block.tsx` surface, whose `code-block-languages.ts` adds GLSL and shell |
| Series colors and motion | `src/app/(frontend)/globals.css`, section "Figures" | `--figure-1..4`, `--figure-reference`, the diagram entrance, the chart canvas fade, the data disclosure |
| Explorable renderer | `src/features/figures/ui/explorable/` | `model.ts` (pure: compiled expressions, world mapping, camera, axis labels), `store.ts` (params, camera, tour), `explorable-svg.tsx` (server poster and live fallback), `explorable-canvas.tsx` (lazy WebGL chunk), `explorable-ui.tsx` (stage, key, tour, controls, readout), `contours.ts` |
| Bespoke figures | `src/features/figures/bespoke/` | `definitions.ts` (ids, props schemas, text alternatives; server-safe), `registry.tsx` (one lazy chunk per figure), `figures/` (the components) |
| Authoring | `src/features/figures/authoring.ts`, `scripts/figure.ts`, `scripts/figure-shot.ts`, `src/app/(frontend)/figure-lab/` | The check the CLI and the lab share, the `pnpm figure` CLI, the dev-only preview route |
| Corpus | `src/features/figures/corpus.ts`, `explorable-corpus.ts` | Eight charts, eight diagrams and six explorables: fixtures for stories and tests, and the examples every new figure starts from |

Import the server-safe surface from `@/features/figures` (no React). Renderers import from `@/features/figures/ui/...` directly.

## Where the blocks are offered

Chart, Diagram, Explorable and Bespoke figure (group: Figures) and Code (group: Text) sit in the shared Section-nestable run (`src/blocks/shared/section-blocks.ts`), so Pages, Posts and Works offer them inside a Section and at the top level. `figureBlocks` names the four for a surface that builds its run by hand. `plugins/figures` finds the collections that offer them by slug, so a new surface needs no registration.

A figure's attribution group is `dataSource`, not `source`, following sas-site, where `source` is the story-copy select of a story-capable block. There are no story blocks here, so the name is only kept so the two sites' specs and MCP rules read the same.

## The frame every figure shares

`title`, `textAlternative` (required), `caption`, `dataSource` (`label`, `href`, https only), `width` (`text`, `wide`, `full` on the 8-column grid), `theme`. The frame renders the `<figure>`, a header row (the title with its anchor link and, flush right on the same baseline, whatever the kind hands over as `aside`: a chart's legend), the caption, and a native `<details>` holding the text alternative and the data view (a table for a chart, ordered lists for a diagram). All of it is server HTML. On a `wide` figure the header spans the drawing's columns, so the title sits over the drawing's left edge; the caption and disclosure stay on the reading column with the prose.

`title`, `caption` and `textAlternative` are TEXT_KEYS in the content walk (`src/shared/content/extract.ts`), so a figure reaches search and Ask through its words. `spec` and `geometry` are skipped there: they are data and coordinates, not prose.

## Charts

Kinds: bar, line, area, scatter, diverging bar. The spec is data and encoding only. Read the schema for the fields, their descriptions and their limits; nothing here restates them.

Decided once in the renderer and not authorable: the four categorical colors in fixed order (never cycled), a neutral for `reference` series that does not use up a categorical slot, 2px lines, bars capped at 24px with a rounded data end and a square baseline (whichever way the bar points), a 10% area wash, 8px dots with a surface ring, a hairline solid grid, text in text tokens, one y axis. A legend appears for two or more series, at the end of the title line, with keys that mirror the marks (a dashed stroke for a reference line). Category names read in ink and measure ticks in the muted token; tick and label numerals are tabular. Axes are named at the plot's corners: the left axis on a line above its ticks, the bottom axis under the right end of its run. Direct labels are selective: bar caps only for one standing series with few rows, bar tips for up to two lying series while the bars stay few, line ends only while they sit far enough apart to read (`directLabels`).

Series are re-keyed to fixed slots (`s0`..`s3`) before they reach Recharts. An authored key never becomes a data key, a CSS variable or a class, so nothing from the CMS reaches a stylesheet.

The chart library is one lazy chunk, requested when the figure comes within a screen of the viewport (`lazy-chart.tsx`). The frame reserves the chart's box from its kind first, so loading never moves the page. A page with no chart downloads nothing.

### Palette record

Four slots, light and dark selected separately (`--figure-1..4`, `globals.css`). Both sets live in the two palettes, so a figure follows its ground, not the site theme: a chart in an inverted band on a light visit takes the dark steps, and on a dark visit the light ones. Validated with the dataviz validator on every surface a figure can sit on:

```bash
V=scripts/validate_palette.js   # run from the dataviz skill's directory (the skill is bundled with Claude Code, not on disk here)
node $V "#2a78d6,#d95926,#15936a,#b57a00" --mode light --surface "#ffffff"   # page (and an inverted band on a dark visit)
node $V "#2a78d6,#d95926,#15936a,#b57a00" --mode light --surface "#ebebeb"   # neutral band
node $V "#3987e5,#d95926,#199e70,#c98500" --mode dark  --surface "#0f0e12"   # dark theme (and an inverted band on a light visit)
node $V "#3987e5,#d95926,#199e70,#c98500" --mode dark  --surface "#1c1b20"   # always-dark panel, light visit
node $V "#3987e5,#d95926,#199e70,#c98500" --mode dark  --surface "#08080a"   # always-dark panel, dark visit
```

2026-11-16, brand palette grounds: every mark still clears 3:1 for non-text contrast (WCAG ratio only; the separation checks were not re-run): 3.06 to 4.26 on light grounds, 4.41 to 6.26 on dark ones. 2026-09-19: every check passes on all five. Worst adjacent CVD separation 8.4 (target 8), worst normal-vision separation 18.1 (floor 15), every mark at or above 3:1 against its ground. Re-run before changing a value. A `brand` band is not in the record: avoid charts on it until it is.

## Diagrams

Kinds: flow, state, sequence, timeline. A spec has no coordinates; a position on a node is an unknown key and is refused.

Flow and state are laid out by ELK when the document is saved, and the result is stored in the block's hidden `geometry` field: node boxes with the wrapped lines they were sized for, routed edge points, label boxes, canvas size, the hash of the spec and `LAYOUT_VERSION`. A left-to-right graph also stores a top-down twin. Sequence and timeline are plain arithmetic and are computed where they render. No layout engine ever runs during a page render.

`geometry` is never read from the request. The plugin reuses the saved geometry when the spec hash and layout version still match and recomputes otherwise, so it cannot be forged or hand-placed. The page checks the same thing before drawing (`currentLayout`); a stale or unreadable layout falls back to the list view, which only happens in a draft preview between an autosave and the next full save.

Narrow frames: a figure with two forms shows whichever fits its own width, by container query (`TwoForms` in `diagram-figure.tsx`), so a `text`-width figure on a desktop gets the narrow form too. A left-to-right graph swaps to its stored top-down twin, a timeline to a stepped run down one rail, and a sequence to lifelines on a phone's pitch with each label run across the canvas above its arrow (four actors fit a 320px phone). A drawing fills its frame up to 1:1 and never shrinks below 80% (14px labels stay above 11px): `ui/canvas.ts`. What still cannot fit (a top-down graph wider than a small phone, a sequence of five or more actors) scrolls sideways inside its frame, which is focusable and carries `scroll-fade-x`, so the cut edge reads as "more this way": the one accepted exception to no horizontal scroll.

SVG type goes through `TextLines` (`ui/text-lines.tsx`): pre-wrapped lines centred on a point with an explicit `dy`. Do not centre with `dominant-baseline`: WebKit does not pass it from a `<text>` to its `<tspan>`s, so wrapped labels sit high in Safari and on every iOS browser.

Bump `LAYOUT_VERSION` when node metrics, spacing or routing change. Stored geometry from the old version stops drawing (list view) until the document is next saved.

Budget: the largest legal graph (every node and edge slot used, every edge labelled) lays out in about 40ms; the budget is 2000ms. ELK runs in-process and cannot be interrupted, so the spec ceilings are what bound the work. The budget is a tripwire: over it, the save fails and nothing is stored.

## Explorables

An explorable is a 3D scene the reader turns and tunes: layers (a surface `z = f(x, y)`, a parametric curve, points in groups, bars, a path that iterates over a surface, an arrow field), up to six sliders (`params`) every expression can read, labelled markers with a live readout, and a guided tour whose stops ease the sliders, the camera and the visible layers. A stop is absolute: a param it does not set returns to its own value, so a stop looks the same whichever stop the reader came from. The spec says what; the renderer owns the camera framing, palette, lighting, type, controls and motion. Read the schema (`pnpm figure schema explorable`) for the fields and limits.

Expressions are data, not code: `expression.ts` parses arithmetic, comparisons, a ternary and a fixed function list (`pnpm figure functions`) into closures. Nothing is `eval`ed, so a spec saved by an agent cannot run code on the page. Every name an expression reads is checked on save against the variables its field offers and the param ids.

How it loads:

- The server renders the whole figure: the frame, the tour, the sliders at their starting values and an SVG poster of the scene drawn with the same model and camera as the WebGL view. That poster is the figure without JavaScript, and the settings table in the data disclosure is the figure for a crawler and Ask.
- Near the viewport the client takes a GPU lease (`figure` kind, ceiling 2 in `gpu-budget.ts`) and fetches the WebGL chunk (`three`, R3F). The canvas fades in over the poster without moving a line. A figure past the ceiling, without WebGL or on a weak GPU keeps the SVG view live: it still turns, tunes and tours.
- The canvas draws on demand (`frameloop="demand"`): a dragged slider or a turned camera costs one frame, a figure at rest costs none. Geometry is rebuilt in place and disposed with its owner.
- Drag turns the scene, hover reads values, Ctrl and scroll zooms; the arrow keys turn it when the stage has focus. Under reduced motion tour stops jump instead of easing.

## Bespoke figures

A figure whose drawing is code and whose CMS row is an id plus a few props (`bespokeFigure`). Take one only when no spec can show the idea: it ships with a deploy and a person reviews its code. `definitions.ts` holds each id's label, props schema and default text alternative; it is server-safe, so the plugin validates props without loading a component. `registry.tsx` imports each figure lazily, so a page ships only the figures it renders. Each renders on the server at its starting props, which is the view before and without JavaScript. Sliders use `FigureControl`, the same control the explorables use.

Ids end in `-vN`. Changing what a figure means takes a new version, never an edit in place, because a published row still names the old one. `pnpm figure new <name-v1> --label "<text>"` scaffolds the component, definition, registry entry and story.

## The toolkit

```
pnpm figure list                        kinds, examples, bespoke ids and their props
pnpm figure example <name> --out .figures/<name>.json
pnpm figure check <file.json>...        errors (block the save) and warnings (review notes)
pnpm figure schema <chart|diagram|explorable>
pnpm figure functions                   the explorable expression language
pnpm figure shot <name> [--page <path>] PNGs of every tour stop, dark and phone, from the dev server
pnpm figure add <name> --post <id|slug> --after "<phrase>"   into a LOCAL post, as a draft
pnpm figure new <name-v1> --label "<text>"
```

`check` runs the schemas the CMS saves through, the house style the MCP server enforces, the brand voice lint over the figure's copy (`miles-brand-content`), and quality warnings a schema cannot express (an unused slider, a tour stop that changes nothing, a layer that leaves the z domain at a tour stop, a short text alternative). A block that passes it saves. Drafts live in `.figures/` (git-ignored); the dev server shows one at `/figure-lab/<name>` through the same block component and reveal a post uses, with the check above it. The route is a `.dev.tsx` file, so production builds never contain it.

`figure add` exists because the MCP server writes to production: until a release with a new block is live there, the local database is the only place to see a figure inside a real post. It refuses any database but local Docker.

Every new spec option needs two real figures that require it.

## Markdown input

A rich text field with `...markdownInputFields('body')` spread before it accepts a write-only `markdown` string, converted to Lexical on save with the field's own editor config. The fields are virtual: Markdown is never stored, Lexical stays the only form. Wired on the Rich text block's `body`, the one rich text field an agent authors here.

What converts follows the target editor, not a list here. The Rich text block enables `##`, `###`, lists, inline code, bold, italic and links. Syntax the field cannot hold is refused with what to use instead (fenced code, tables, images and raw HTML always; lists, quotes, inline code and heading levels by editor feature), rather than stored as literal text.

Sending `markdown` to a field that already has content needs `replace: true` beside it (409 otherwise), so an agent cannot silently overwrite a person's edits. The limit: a client that resends a blocks array without row ids is creating new rows, which no field check can tell from intent. The MCP rules (find first, edit from current state) and Payload versions cover that.

### Vendored patch: `@payloadcms/drizzle`

`patches/@payloadcms__drizzle.patch` (wired through `patchedDependencies` in `pnpm-workspace.yaml`) makes one change: `validateExistingBlockIsIdentical` skips virtual fields. Unpatched, Payload (checked through 3.90.2) treats a virtual field as a column that is missing from the block's table. A block that carries one and is offered twice in a collection (the Rich text block: top level and inside a Section) fails that check and is given a second table, `<table>_rich_text_2`, and the Section rich text already in `<table>_rich_text` stops being read. The write-only `markdown` and `replace` fields are the only virtual fields in a block here.

Upstream `main` had the same code on 2026-09-19, so there is no fixed version to move to yet. `pnpm check:migrations:drift` fails if the schema forks, so a dropped patch is loud: a suffixed `*_rich_text_2` table in its diff is the symptom. On a Payload bump: re-create the patch for the new version (`pnpm patch @payloadcms/drizzle`), or drop it once upstream skips virtual fields, then run the drift check.

## Validation

Payload skips field `validate` on a draft save, and a draft is the only thing an agent writes. So `figuresPlugin` checks every figure at the document boundary on every full save, draft or not, and throws one `ValidationError` naming every problem by path, for example:

```
The following fields are invalid: layout.0.blocks.2.spec (x.type: a scatter chart needs x.type number; rows[3].ms: a series value must be a number or null)
```

The detail is in the message itself because the MCP tools relay `error.message` and nothing else ([mcp.md](mcp.md)). Autosave is exempt: a person mid-edit in the JSON editor passes through states that parse but do not validate, and failing a save every 800ms would fight them. The page parses every stored spec again before drawing, so an autosaved bad spec shows its words and says the drawing is missing.

## Series colors

`--figure-1..4` and `--figure-reference` in `globals.css`, assigned by series order and never cycled. The two sets live in the two palettes (`palette-light`, `palette-dark`), so the dark set paints on any dark ground (the dark theme, a dark pin, an inverted band on a light visit). They are sas-site's, re-checked against this site's own grounds rather than assumed: every step clears 3:1 for non-text contrast on the light page ground `#f5f5f5` (3.35 to 4.05) and on the dark page ground `#0f0e12` (4.95 to 6.26). Re-check both before changing a value; the set follows the ground, not the site theme.

## Motion

- A figure block plays the under-media reveal over its own markers (`reveal-variants.ts`, `figure-frame.tsx`), in the figure's reading order: the title fades up and the key follows it; the visual is a stage (`data-reveal="stage"`) that draws itself, which the shell keeps hidden until its beat and marks `data-reveal-state` as the beat starts; the caption, source and disclosure line fade up on the cascade after it. Nothing masks the drawing: the marks and steps are its whole entrance.
- Diagram entrance is explanatory: nodes surface in reading order (the order listed in the spec), 80ms apart over a 640ms fade, and each solid edge draws from its source over 720ms with its arrowhead and label arriving as it lands; the step is capped so a 40-node graph lands inside about two seconds. The drawing's frame (an axis, a rail, the eras, the actors) is step 0, so it is there before the first node. Nodes only fade: the title above is already opening. It keys off the shell's `data-reveal-state`, so outside a reveal shell nothing is hidden. Timings are the `--figure-enter-*` custom properties in `globals.css`.
- `animated` edges march toward the arrowhead, linear, for six cycles after the reveal and again while the pointer is over the figure, then rest. A loop that never stops repaints a figure nobody is looking at.
- Chart marks enter once, on the figure's stage: the chunk is fetched a screen ahead (`lazy-chart.tsx`) but the canvas mounts only when the shell marks the stage `data-reveal-state` (`use-reveal-beat.ts`), so the entrance plays on screen. The axes, grid and axis names fade in first (640ms); from 250ms bars grow from the baseline over 1s, lines and areas draw along their length over 1.2s, dots surface over 0.8s, each series 150ms after the last, on the media wipe's curve (`ENTER` in `chart-canvas.tsx`). Values and end labels appear as their marks land; annotations as the last series does. A beat already over when the chunk arrives (a mid-page reload) draws the chart still. The tooltip tracks the pointer with no easing.

- All of it sits under `prefers-reduced-motion: no-preference`. With reduced motion nothing is hidden, drawn or marched.

Rules live in `globals.css` under "Figures".

## Media and the MCP key

Adding an image and what an authoring key needs are the same here as for every other block: [mcp.md](mcp.md) (`pnpm cms:upload`, capabilities). Figures need nothing of their own — an existing authoring key already covers the collections the blocks live in. Publishing stays a human action.

## Acceptance corpus and what is still open

`explorable-corpus.ts` holds six explorables (gradient descent, wave interference, hidden clusters, curl versus gradient, weekly load, a Lissajous curve) that between them use every layer kind. `corpus.ts` holds eight charts and eight diagrams, the fixtures every story and test runs. Every kind, both orientations, every x type, reference series, annotations, groups, dashed and animated edges, self messages and eras appear at least once, so they exercise the whole spec surface. The shapes are real; the numbers are illustrative (they were written for sas-site's Streak Field write-up). No figure has been authored into real content yet.
