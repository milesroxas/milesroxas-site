---
name: miles-site-figures
description: Make a chart, diagram, interactive 3D explorable or bespoke coded figure for a milesroxas.com post, page or work. Use whenever a request asks for a visualization, an interactive or explorable piece, a 3D plot, sliders that explain a concept, or a figure in content. Works from the `pnpm figure` toolkit, never from a blank spec.
---

# Figures on milesroxas.com

The site has four figure blocks. Three are JSON specs that the CMS validates and the site renders. The fourth is a coded component that a CMS row picks by id. You never write rendering code for a spec figure, and you never start a spec from nothing. Every figure starts from the closest example, and `pnpm figure` checks it and shows it. Human docs: `docs/figures.md`.

## 1. Pick the block

Walk this tree once, top to bottom, and stop at the first yes.

```
Does the reader learn by changing an input and watching a shape respond?
├── Yes: can the shape be a surface z = f(x, y), a curve over t, points, bars,
│        a path stepping over a surface, or arrows on a field?
│   ├── Yes → explorable
│   └── No (it needs state, physics, custom drawing, or 2D-only interaction) → bespoke
└── No
    ├── Comparing numbers across a category or over time → chart
    └── Showing steps, states, actors or eras → diagram
```

Why: the spec blocks are cheaper to make, safer to change and checked on every save. A bespoke figure is code that a person reviews and that ships with a deploy, so take it only when no spec can show the idea.

## 2. Write the point before the spec

Write these four lines before you touch JSON: in your reply, or in your final report when the run has no reply.

1. **Takeaway:** one sentence that the reader should leave with. Example: "Learning rate trades speed for stability."
2. **Inputs:** 1 to 4 sliders. Each one changes something the takeaway is about. Why: past four sliders, readers stop knowing which one matters.
3. **Contrast:** each slider range includes the regime where the idea breaks. Example: a learning rate high enough to overshoot. Why: an explorable teaches through the difference between two settings, so a range with no failure teaches nothing.
4. **Tour:** 2 to 4 stops. Stop 1 is the starting state. Every later stop moves at least one thing (`set`, `camera` or `show`) and says what to look at in 1 or 2 sentences, at most 240 characters. A stop is absolute: a param its `set` omits returns to the param's own `value`, and an omitted `show` shows every layer. So write each stop's `set` as the full difference from the starting values, never as a change from the stop before.

If you cannot write the takeaway, ask Miles. Never guess the takeaway.

## 3. Build from an example

Run these commands in the repo root. `<name>` is a short kebab-case slug.

```
pnpm figure list                                    # kinds, examples, bespoke ids
pnpm figure example <closest> --out .figures/<name>.json
pnpm figure functions                               # what an expression may call
pnpm figure schema explorable                       # every field and its description
```

Pick the example whose layer types match your idea:

| Idea | Example |
| --- | --- |
| optimizer on a loss landscape, ball rolling downhill | `gradientDescent` (surface + path + marker) |
| waves, superposition, any z = f(x, y, params) | `waveInterference` (surface) |
| clusters, embeddings, samples in 3D | `hiddenClusters` (points with groups) |
| field direction, flow, gradients vs curl | `curlVersusGradient` (vectors) |
| a quantity by two categories | `weeklyLoad` (bars) |
| a parametric path, orbits, oscillation | `lissajous` (curve) |

Edit the copy of the example. Keep its structure when it fits. Rules for the edit:

- Write multiplication out: `2 * x`, never `2x`. Param ids are camelCase: expressions cannot read hyphens.
- Expressions have no loops or sums. Write a short series out term by term, and switch a term on with `step(k, n)`, which is 1 once `n >= k`. `pnpm figure functions` prints the length limits. When a series nears them, shorten param ids before you drop terms.
- Set each axis `domain` to the range the data actually uses, at every tour stop and at every slider extreme the reader can reach. Why: the box spans exactly the domain. A loose z domain flattens the surface into a thin sheet, and a tight one cuts its peaks flat against the box. `check` warns when a layer leaves the z domain at the opening values or at a tour stop.
- Label every axis and slider with its unit when it has one: "Height (m)". A unitless axis takes a plain name: "x", "Height".
- Leave `resolution` unset (64). Raise it only for sharp detail, and keep it at 96 or less when the spec has 3 or more layers. Keep points at 800 or fewer. Why: hover picking and the SVG fallback slow down past these numbers.
- `title` says what the figure shows. `textAlternative` gives the takeaway and the shape in plain sentences, 80 characters or more. Why: it is the whole figure for a screen reader and for Ask.
- Copy follows miles-brand-content: plain, specific, no em dash. `check` runs its voice lint over the title, caption, text alternative and tour, and the CMS refuses an em dash.

## 4. Check until it is clean

```
pnpm figure check .figures/<name>.json
```

Fix every error. Fix every warning as well, or tell Miles which warning you kept and why. Why: each warning is a review note that came from a figure that went wrong. A `voice:` finding comes from the brand lint; fix it in the copy. Re-run the check until it prints `ok`.

## 5. Look at it

The dev server must be running (`pnpm dev`). Then:

```
pnpm figure shot <name>
```

This writes one desktop PNG per tour stop, a dark one and a phone one to `.figures/shots/`. It also prints browser errors. Open every PNG and confirm each item:

- The opening view already shows the takeaway without any input.
- Every tour stop looks different from the stop before it, in the way its body text says.
- No label sits on another label, and no layer leaves the box.
- The surface fills the box in height. If it is a thin sheet, tighten the z domain.
- In the dark and phone shots, the layers stay readable.

If an item fails, edit, check and shoot again. Never hand off a figure whose shots you did not open. Miles can also open `/figure-lab/<name>` on the dev server and play with it. After step 6, `pnpm figure shot <name> --page /posts/<slug>` shoots the same figure inside the post.

## 6. Put it in content

The block JSON in `.figures/<name>.json` is the block. Put the figure right after the paragraph that sets up its question. Keep at most two explorables on one page. Why: the page admits two live 3D figures. A third one still works, as an SVG view that turns and tunes, but it loses its lighting. Posts follow miles-site-posts as well.

Pick the target, then walk it:

```
Has Miles said the release with the explorable and bespokeFigure blocks is live in production?
├── No → local only:
│     pnpm figure add <name> --post <id|slug> --after "<phrase from the paragraph>"
│     It saves a draft in the LOCAL database. Re-running it after an edit replaces the
│     figure in place. Tell Miles the post id and that the figure is local.
└── Yes → production, over the milesroxas-cms MCP:
      locateBlock finds the paragraph, then insertBlock with its section's parentId,
      index = paragraph index + 1, the block JSON, and draft: true.
```

Never call the milesroxas-cms MCP for an `explorable` or `bespokeFigure` until Miles says that release is live. Why: that server writes to production, and production refuses both blocks until the release that adds them. `figure add` refuses an external post (its page only links out) and a post with no sections. When it refuses, report that to Miles and do not pick another post yourself.

## Bespoke figures

Take this path only when step 1 says bespoke.

1. `pnpm figure new <name-v1> --label "<what it shows>"`. This scaffolds the component, its props schema in `src/features/figures/bespoke/definitions.ts`, and its lazy entry in `registry.tsx`.
2. Write the component in `src/features/figures/bespoke/figures/`. Use `FigureControl` for every slider. Read colors from the site tokens (`fill-foreground`, `var(--figure-1)` to `var(--figure-4)`), never from hex. Why: both themes and the brand palette then come for free.
3. The first render at its default props must already show the takeaway. Why: the server renders that state, and it is the whole figure before JavaScript loads and when it fails.
4. Keep three.js and other heavy imports inside the component file. Why: the registry imports each figure lazily, so heavy code loads only on the pages that use it.
5. Replace the `TODO` in its `textAlternative`. Run `pnpm figure check` on a block that names it, and look at its Storybook story.
6. A bespoke figure ships as code: say so to Miles, and never save a block that names it before that code is live.
