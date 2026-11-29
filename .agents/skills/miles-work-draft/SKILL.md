---
name: miles-work-draft
description: "Stage 4 of a work entry (case study) on milesroxas.com: writes the first draft with Miles one section at a time from the approved outline and his interview answers, waiting for his read on each section before the next. Use after the outline is approved, or when Miles asks to write or continue the draft. Triggers on: draft the case study, write it up, write the first section, next section, continue the draft, write the work entry."
---

# Work draft

The first draft is written one section a turn, and Miles reads each before the next exists. His note on section 1 (too long, too formal, wrong weight) applies to every later section. Written ahead, that one note becomes five rewrites.

Read first, in this order:

1. `flow.md` in `.agents/skills/miles-work-ask/references/`
2. `<Project>.md`, `<Project> Outline.md`, `<Project> Interview.md`
3. `spec.md`, same folder as `flow.md`
4. `.agents/skills/miles-brand-content/SKILL.md`, then its `references/website.md` and `references/articles.md`. The voice, the claim rules and the lint are theirs. The case study shape is the spec's: it replaces the one in `website.md`.

## Set up

Create `<Project> v1.md` from the approved outline, and build it in place, section by section, until the gate: frontmatter (`type: draft`, `project: "[[<Project>]]"`, `version: 1`, `status: active`, `summary: first draft`), an `## Opening` list holding the approved fields, then each approved heading with an empty body. Set `current_draft` in `<Project>.md`.

## One section a turn

```
Does the outline's "Missing" line for this section still have an item?
├── Yes → ask him those, 3 at most. Write nothing this turn
└── No → write the section
```

A section written around a gap fills it with a plausible sentence, and afterwards nobody can tell it from a verified one.

### Write

1. **Start from his words.** Collect every interview line on this section. Build the paragraphs from those sentences, tightened. Write a new sentence only where his do not carry the beat.
2. **Follow the outline's beats in order,** under the spec's Sections rules and `miles-brand-content`'s voice rules. Both were read above; restate neither.
3. **Name the mechanism, never the quality.** "Tenant colors live in one token file the build swaps" in place of "a scalable, flexible system". A quality is a claim the reader cannot check; a mechanism is one he can.
4. **Only `verified` ledger rows.** A sentence that needs an `inferred` or `none` row gets `[check: <what to confirm>]`.
5. **Place the media** directly after the paragraph it proves, as a callout:

```md
> [!info] Media <# from the shot list>
> What: … · Kind: … · Shape: …
> Caption: <what to notice and why it matters>
```

### Lint before he reads

Write the section's fields to one JSON file in the scratchpad (`{"fields":[{"path","kind","text"}]}`: `heading`, `body` for the section text, `caption`) and run:

```
node .agents/skills/miles-brand-content/scripts/check-voice.mjs --target cms <file>
```

Apply the lint rule in `flow.md` to the sentences you wrote, so he never reads copy the lint will change afterwards. One error is expected and stays: `[check:`, until the edit stage clears the fact.

### Send

Save the section into `<Project> v1.md`, then reply with:

1. The section, pasted in full.
2. **Not from you:** each sentence or claim you added that he did not say.
3. **Check:** each `[check:]` marker as a question.
4. The word count, and the entry's running total.
5. One line: "Say 'next' for the following section, or 'write the rest' for all that remain."

Then stop.

## His read

```
What did he send back?
├── A rewrite, in chat or in the note → his text stands. Read the note from disk. Run the lint; report what it flags and change nothing
├── A direction ("shorter", "lead with the fork") → revise this section only, send it again
├── A rule ("never open on the client") → apply it here, hold it for every later section, and ask whether it goes into spec.md
├── "Next", or approval → add `%% signed <date> %%` under the section's heading in the note, write the next one
└── "Write the rest" → write every remaining section in one turn, each with its own "Not from you" list
```

Without the words "write the rest", it is one section a turn.

The opening fields were approved in the outline. Change one only when he asks, because the build stage copies them as approved.

## Gate

Every section carries its signed line. Read the scan layer once more against the finished body and report any heading the body no longer supports. Add the sign-off row, set `status: edit`, and stop.
