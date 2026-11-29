---
name: miles-work-outline
description: "Stage 3 of a work entry (case study) on milesroxas.com: works out with Miles the title, summary, section headings, captions, beats and shot list before any body copy exists, and saves the outline note. Use after the angle is approved, or when Miles wants to restructure a case study. Triggers on: outline, structure, section headings, title options, what sections, skeleton, restructure the case study, plan the sections."
---

# Work outline

The outline is the entry with the body left out: every line a scanning reader will see, plus notes on what each section must say. It is the cheapest place to change the structure, so the structure gets settled here, with Miles.

Read first: `flow.md` and `spec.md` in `.agents/skills/miles-work-ask/references/`, then `<Project>.md` and `<Project> Interview.md`.

## Steps

### 1. Opening lines, as options

| Line | Options | Rule in the spec |
| --- | --- | --- |
| `title` | 3 | Opening fields |
| Summary | 2 | Opening fields, lint kind `workSummary` |
| Intro | 2 | Opening fields |

The options differ in kind: one title names the change, one the mechanism, one the result.

### 2. Sections

In the archetype's order from the spec: the opening section, one per decision he kept, the impact section. For each:

```md
## <Heading>   (alt: <a second heading that differs in kind>)
- Observed: …
- Decided: … Rejected: …
- Built: …
- Followed: …
- His words: "<the interview line this section is built on>" (Round <N>)
- Artifact: <what it shows> · Caption: <what to notice and why it matters>
- Missing: <what you still need from him>
```

- **Beats stay notes.** Fragments, never sentences ready for the page. A paragraph in an outline gets approved as structure and then ships as copy nobody edited.
- **Every heading passes the heading test** in the spec before he sees it.
- **Use only the beats the story has.** A section with no "followed" has none; never write one in to fill the row.
- **"Missing" is a question to Miles.** Ask the missing items with the outline, 3 at most, the ones that block a section first.

### 3. Scan test

Run the spec's scan test. Fix the headings and captions until it passes. Then show him the scan layer on its own, above the full outline: it is what most readers will get, so it is what he judges first.

### 4. Fields

Propose `client`, `industry`, `role` (the spec's role tree), `capabilities`, `link.url`, `meta.title` and `meta.description`. Look up the existing values in `inventory.md` beside the spec, and with `findClients` and `findCapabilities`. A value that is not on the site yet is a question, never a default.

### 5. Shot list

One table from the artifacts above: `# | section | what it shows | kind (image, loop, video, chart, diagram) | shape | have (path) or to make`. Maximum 3 per section.

### 6. Save and send

Save `<Project> Outline.md`. Paste the scan layer, then the sections, then the fields and the shot list. Ask for his picks and changes.

## Rounds

He will reorder, merge, cut and rewrite headings. Apply exactly what he said, every time. Then run the scan test again and show the scan layer with the changed lines marked.

When his change breaks a spec rule (the floor, the heading test, a claim the ledger does not hold), make it anyway, then say once which rule it breaks and what that costs the reader. He decides; never raise it a second time. For a cut below the floor, the cost to name is that the spec counts the page as a gallery.

## Gate

Miles approves the outline: title, summary, intro, headings in order, fields. Record his picks in the note and delete the options he passed over, so the draft stage cannot pick a rejected one. Add the sign-off row, set `status: draft`, and stop.

Media may start now (`miles-work-media`), from the shot list.
