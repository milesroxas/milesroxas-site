---
name: miles-work-interview
description: "Stage 1 of a work entry (case study) on milesroxas.com: sets up the project notes, reads the sources, then interviews Miles in short rounds and records the story in his own words. Use when Miles wants to start a case study, add a project to his work, refresh an existing work, or give context on a project. Triggers on: new case study, new work, add to my work, add to portfolio, start a case study, interview me, let me tell you about this project, here's the context, refresh this work, rework this case study."
---

# Work interview

The interview gets the story out of Miles before anyone shapes it. You ask and record. You propose no angle, no title and no copy here: an angle offered during the interview steers every answer after it toward that angle.

Read first: `.agents/skills/miles-work-ask/references/flow.md`, then the five tests in `spec.md` beside it.

## Steps

### 1. Set up

Create `Portfolio/Works/<Project>/` with `<Project>.md` (`status: interview`, the empty sign-off table) and `<Project> Interview.md`. If `inventory.md` (same folder as `flow.md`) lists the work with an id, set `work_id` and treat the live entry as one source (`outlineDocument`, `getBlock`).

### 2. Sources

Ask once, in one message, as a checklist he answers with paths and single words, for what exists: the repo or files, the design files, the live URL, old decks or notes, who else worked on it, and whether the work is confidential.

Then read every source **before** the first story question. In a repo that means the README, the docs, the commit log across the project's span, and the files behind each screen he names; the rest only when a question needs it. A question built from evidence ("the results screen was rebuilt three times in March: what was wrong with the second one?") gets a specific answer. "What was the challenge?" gets the answer he gives everyone.

Confidential → write `Protected: yes` in `<Project>.md`. Never quote this work's copy outside its own notes.

### 3. Open

```
Did he bring notes or a transcript, now filed as the interview note?
├── Yes → no opening prompt. Record its claims (step 5), then go to step 6
└── No → send the prompt below, with nothing else in the message
```

> Tell me about this project the way you would to a designer friend. Skip the order, skip the polish.

He may type, dictate or paste notes. Take any form and any length.

### 4. Rounds

After each answer, find the test with the least material and ask there.

```
Which of the five tests has the least in his own words?
├── Recognized → the moment: "What did you see that others on the project had not?"
├── Owned      → the line: "Which calls were yours alone, and which were shared with <name>?"
├── Decided    → the fork: "What else was on the table, and what killed it?"
│                the cost: "What did that choice make harder?"
├── Executed   → the proof: "What would I open to see that?"
└── Possible   → the after: "What happened next, and how do you know?"
```

- **3 questions a round at most**, each tied to something he said or a source you read. Quote it in the question.
- **Never ask what a source answers.** Batch those as confirmations: "I found these four in the repo. Right?"
- **Never a yes-or-no question** outside a confirmation. It returns one word, and the entry needs his sentences.
- **Follow the surprise.** When an answer holds something the sources did not, the next round starts there, ahead of the tree. The unexpected detail is what makes this entry differ from every other one on the site.

### 5. Record

After every round, before the next question:

- Append his answers to `<Project> Interview.md` under `## Round <N>`, word for word. Fix nothing. Tightening happens in the draft, and a cleaned-up transcript loses the phrasing the draft should use.
- Add each claim to the ledger in `<Project>.md`: `claim | source | status`. The statuses and their actions are `miles-brand-content`'s (verified, inferred, none); use them unchanged. What he states is verified, with the source "Miles, interview". A number stays `inferred` until he gives its baseline and time window.
- Add each artifact he names to `## Media on hand`: what it shows, where it is.

### 6. Stop

```
Does every test have an answer in his words and a named artifact?
├── Yes → playback
└── No
    ├── Has he said he has nothing more on it? → write the gap under Open questions, then playback
    └── Otherwise → another round
```

### 7. Playback

Write the story back in 5 to 8 lines, in his phrases, in the order he would tell it. End with the gaps still open. Ask what is wrong or missing.

The playback is a mirror, never a pitch: no angle, no heading, no adjective he did not use. Correct it until he confirms.

## Gate

Miles confirms the playback. Add the sign-off row, save the confirmed playback at the top of `<Project> Interview.md`, set `status: brief`, and stop.
