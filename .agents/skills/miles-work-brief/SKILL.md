---
name: miles-work-brief
description: "Stage 2 of a work entry (case study) on milesroxas.com: turns the confirmed interview into a brief with Miles by checking every claim, then offering him the decisions worth telling and three angles to choose from. Use after the interview, when Miles asks what the story or angle of a project is, or wants to choose what the case study argues. Triggers on: brief, angle, what's the story, what should this case study argue, which decisions, pick the angle, plan the case study."
---

# Work brief

The brief settles what the entry argues. You check and propose; Miles chooses. It takes two rounds with him, because the angles depend on the decisions he keeps. Every line in a brief is a note, never copy: a brief that reads like finished prose gets pasted into the page unedited.

Read first, in this order:

1. `.agents/skills/miles-work-ask/references/flow.md`
2. `<Project>.md` and `<Project> Interview.md`
3. `.agents/skills/miles-work-ask/references/spec.md`
4. The positioning reference named in the spec: sections 1, 2 and 4, then this project's entry in section 6 if it has one. Everything from section 6 enters the ledger as `inferred` until the interview or an artifact confirms it.

## Round 1: what is true, and what is worth telling

### 1. Check the ledger

For every row, open the artifact that would prove it: the repo, the design file, the live product, the release page. Update the status.

```
Does an artifact confirm what Miles said?
├── Yes → verified, source = the artifact
├── It contradicts him → ask him now, with the artifact quoted. Never pick a side yourself
└── No artifact exists → it stays verified on his word; the source stays "Miles, interview"
```

### 2. Archetype

Walk the tree in the spec. Give the result and the one fact that decided it.

### 3. Proof

Propose the **one or two** competencies this work proves best, from: product judgment, systems thinking, design craft, technical execution, ownership and impact. An entry that claims all five proves none, because each gets one thin paragraph.

```
Does the positioning reference name a primary proof for this project?
├── Yes → start from it. Keep it only if the interview gives verified evidence for it
└── No → the competency with the most verified rows that also has an artifact to show
```

### 4. Decisions

List every decision the interview holds, in one table: the decision, what was rejected, the artifact, and your call.

```
Was it Miles's call, or one he drove?            No → recommend cut
Was a real alternative considered and rejected?  No → recommend cut (it was a task, not a decision)
Is there an artifact that shows it?              No → keep only if he can supply one
```

Recommend as many to keep as the spec's archetype table allows, ranked by the proof. Show the cut ones with the reason: a decision you dropped without showing him is a choice he never got to make.

### 5. Send

One message: the ledger rows that changed, the archetype, the proof, the decisions table. Ask which decisions he keeps. Stop.

When he answers, write the archetype, the proof and the decisions kept and cut into `<Project>.md` under `## Brief` before round 2. A new session then starts from his picks.

## Round 2: the angle

### 6. The angle

```
Did he bring his own angle?
├── Yes → test it: does it fit the sentence below, with one thing recognized, one made and one result,
│         and does a verified row support each part?
│         ├── Yes → it is the angle. Offer no alternatives
│         └── No → quote his sentence, say which part fails, and offer two angles that keep his intent.
│                  Never reword his; he picks or rewrites
└── No → three angles
```

Build them from the decisions he kept. Each is one sentence:

> Miles recognized *<what>*, so he *<what he owned and made>*, which *<what became possible>*.

The three must differ in kind: each leads with a different decision or a different proof. Three wordings of one idea are one option. Under each, write what that angle puts first and what it leaves out.

A sentence that needs "and" twice holds two entries, his or yours. Split it and ask which one this is.

### 7. Impact

Walk the impact tree in the spec. State the rung this work stands on and the evidence for it. If he expects a higher rung than the evidence supports, say so now. Found at the proof stage, it costs a rewrite.

### 8. Send

One message: the angles, the impact rung, and each five-tests row that still has no answer in his words, as a question. For a protected work, ask too which live work visitors without access see in its place (`fallbackWork`). Stop.

## Gate

Miles approves the angle, in his own wording if he rewrites it. Then complete the brief in `<Project>.md`:

```md
## Brief
**Angle:** …
**Archetype:** … because …
**Proof:** …
**Client:** … | **Timeline:** … | **Collaborators:** … | **Product status:** … | **Protected:** yes/no | **Fallback work:** <id, when protected>

### Five tests
| Test | Answer, in his words | Evidence | Artifact |

### Decisions kept
Per decision: observed, decided and rejected, built, followed. Notes, one line each.

### Decisions cut
Each with the reason.

### Impact
```

Add the sign-off row, set `status: outline`, and stop.
