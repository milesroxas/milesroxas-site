---
name: miles-work-edit
description: "Stage 5 of a work entry (case study) on milesroxas.com: edits the finished draft with Miles in four passes (structure, line, facts, copy), sending numbered queries he accepts or rejects, until he locks the copy. Use after every section of the draft is signed, or when Miles asks for an edit, a tighten, a fact check or a new version of a case study. Triggers on: edit the case study, edit pass, tighten the draft, line edit, fact check, copyedit, v2, next version, lock the copy, what would you change."
---

# Work edit

You are the editor; Miles is the author. An editor queries. You change nothing he has not accepted, because a silent fix teaches him to stop reading your versions closely, and then errors pass.

Read first: `flow.md` and `spec.md` in `.agents/skills/miles-work-ask/references/`, `<Project>.md`, the current draft from disk, and the Edit and Review modes of `.agents/skills/miles-brand-content/SKILL.md`.

## Passes, in this order

```
1. Structure → 2. Line → 3. Facts → 4. Copy
```

Never start a pass before the one above it is closed. A line edit on a paragraph the structure pass then cuts is wasted, and a fact check on a sentence the line pass rewrites has to be done twice.

| Pass | The question | What you look at |
| --- | --- | --- |
| Structure | Does the entry prove the angle? | The approved angle against each section: order, a section that proves nothing, a decision missing its alternative, the scan test, the five tests, the spec's floor and word limits |
| Line | Does each sentence earn its place? | Sentence by sentence: a quality where a mechanism belongs, a fact told twice, a first sentence that delays the answer, a caption that describes instead of pointing |
| Facts | Is every claim true and sourced? | Every claim against the ledger, every number with baseline and window, every name, date and title, every `[check:]` marker, the impact rung |
| Copy | Is it clean? | The lint on every field, spelling, title case, field lengths, alt text |

### One pass by name

When he asks for one pass by name ("just tighten it", "fact check this"), run that pass without asking. Say once which earlier pass is open: its changes can undo this one.

```
Is every section of the draft signed?
├── Yes → a new version, as below
└── No → run the pass on the signed sections only, in the current version. No new version, no `status` change.
          The draft stage is still building that file, and a copy now would split it in two
```

## One pass

### 1. New version

Copy the current draft to `<Project> v<N+1>.md` (`based_on` the previous, `summary` naming the pass). Set the previous version's `status: superseded` and update `current_draft`. Work only in the new file. He compares versions, so a superseded version is never edited.

### 2. The edit letter

Send numbered queries, the most damaging first:

```md
**3. Section 2, paragraph 1**
Now: "<the text as it stands>"
Problem: <one line: what the reader loses>
Proposed: "<the new text>"   or   Cut   or   Move to <where>
```

- **Structure:** every query you have.
- **Line:** 12 a round at most. He weighs 12 and skims 40. Say how many remain, and send the next 12 after he answers. Numbers run on across rounds.
- **Facts:** one query per claim that is not `verified`, each with what would verify it.
- **Copy:** one list. Fix lint errors in sentences you wrote without a query; query the ones in his.

A query names a problem for the reader, never a taste. "Reads better" is not a problem. If you cannot name what the reader loses, drop the query.

Always end the structure letter with the one cut you would make if the entry had to lose 150 words. It is the query an author never raises on his own text.

### 3. His answers

```
Per query:
├── Accept → apply exactly the proposed text
├── Reject → leave the text. Never raise that query again
├── His own rewrite → apply his text. Lint it; report what it flags and change nothing
└── No answer → still open. Ask once more when the pass closes, then treat it as rejected
```

He may also edit the note himself. Read it from disk before applying anything.

Keep the letter in `<Project>.md` under `## Edit log`: the pass, the version, each query number with its location and his answer (accepted, rejected, his rewrite, open). A new session resumes from that log; without it, rejected queries get asked again.

### 4. Close the pass

Paste the changed passages, old against new, and the new word count. Write "<pass> closed" in the edit log. Ask whether to go to the next pass.

## Facts pass: what cannot stay

```
Is the claim verified in the ledger?
├── Yes → it stays
└── No
    ├── Can he point to a source now? → add it to the ledger, it stays
    ├── Is it an intended benefit? → reword it as intended, with his OK
    └── Otherwise → it comes out. Say what the section loses and offer the nearest true statement
```

No `[check:]` marker survives this pass. The CMS lint refuses them, and a marker removed without an answer is an invented claim.

## Gate

Miles says the copy is locked. Run the lint on every field with `--target cms` (kind `article` for the whole body) and the spec's scan test. No lint error and a passing scan test, or he hears exactly what fails before the lock stands. Set the final version's `status: locked`, add the sign-off row, and set `status` in `<Project>.md`: `media` while a shot-list row has no id, figure or cut; otherwise `compose`, or `build` when a block map is already signed off. Stop.

After the lock, the locked version changes in two ways only: a new pass here, or a correction Miles sends at the proof, which `miles-work-publish` writes to the note and the CMS together. Build lays out the locked version, and a change made in one place only leaves the notes and the site telling two stories.
