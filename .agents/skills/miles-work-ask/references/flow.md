# Editorial flow

A work entry is made by Miles and an agent together, one stage at a time. Miles is the author: the story, the angle and every approval are his. The agent is the editor and the production desk: it reads, asks, proposes, drafts, checks and builds.

## Stages

| `status` | Skill | Needs | Gate: closes when Miles… |
| --- | --- | --- | --- |
| `interview` | `miles-work-interview` | the project | confirms the playback |
| `brief` | `miles-work-brief` | the interview note, or an angle he brought | approves the angle |
| `outline` | `miles-work-outline` | an approved angle | approves the outline |
| `draft` | `miles-work-draft` | an outline | has signed every section |
| `edit` | `miles-work-edit` | a draft version | locks the copy |
| `media` | `miles-work-media` | a shot list, or files he brought | has approved every artifact |
| `compose` | `miles-work-compose` | a draft version and its shot list | picks a composition |
| `build` | `miles-work-build` | a locked version | has the block map he picked or confirmed; the stage then ends at the admin link |
| `proof` | `miles-work-publish` | a CMS draft (`work_id`) | says "publish" |
| `published` | | | |

Media may start as soon as the outline gate closes, beside draft and edit, because the shot list exists by then. Compose may run on any draft version, with labelled frames for artifacts not made yet. Every other stage waits for the gate before it.

## Files

Vault: `~/Library/Mobile Documents/iCloud~md~obsidian/Documents/Personal/`. One folder per work: `Portfolio/Works/<Project>/`, where `<Project>` is the product or client name as Miles says it ("Carbon Signal"). Create the folders when they do not exist.

| File | Frontmatter | Holds |
| --- | --- | --- |
| `<Project>.md` | `type: case-study`, `status`, `current_draft`, `work_id` | `## Sign-offs`, `## Brief`, `## Ledger`, `## Media on hand`, `## Edit log`, `## Block map`, `## Open questions`, `## Parked`. Add a section when a stage first writes to it |
| `<Project> Interview.md` | `type: interview`, `project` | His answers, word for word, by round |
| `<Project> Outline.md` | `type: outline`, `project` | The scan layer, the beats, the shot list |
| `<Project> v<N>.md` | `type: draft`, `project`, `version`, `status`, `based_on`, `summary` | One pass of the copy |

`status` in `<Project>.md` is the stage. The sign-off table sits at the top of that note:

```md
## Sign-offs
| Date | Stage | What Miles approved, in his words |
```

## Rules for every stage

1. **Open on the project note.** Read `<Project>.md` first. Its `status` names the stage. No note → walk "No project note yet" below. If `status` is not this skill's stage, walk "Out of order" below before anything else.
2. **Only Miles closes a gate.** A stage closes when he says so in the conversation. Then do what that skill's Gate section says: the sign-off row with his words quoted and the date, and the `status` it names. No row → the stage is open. Silence, "looks good so far" and your own confidence close nothing.
3. **Stop at the gate.** Never start the next stage in the turn that closes one. He reads what a stage made before the next one builds on it, and a mistake caught at the gate costs one stage instead of two.
4. **Ask before you write.** Each stage opens with what you need from him. At most 3 open questions in a message: he answers 3 in sentences and 12 in single words. A list he answers with a word or a path (sources, confirmations, edit queries, the checks before publishing) is not an open question; its limit is in the stage skill.
5. **Offer options at every judgment call.** Angle, title, summary, a heading, a cut: give 2 or 3 that differ in kind, mark the one you recommend and say why in a line. A single option gets approved by default, and then the choice was yours.
6. **His words first.** Record what he says word for word. Build body copy and captions from his sentences, tightened, before you write new ones. When you add a sentence he did not say, list it under "Not from you" in your reply. Options you offer (titles, headings, angles) are yours by definition and need no such list.
7. **His edits stand.** He edits the notes in Obsidian between turns. Read the file from disk before every change; the disk beats your memory of it. Never revert his wording. If the lint or the spec objects to his sentence, tell him and leave it.
8. **Show the text in the conversation.** Paste what you wrote or changed, then give the file path. A path alone makes him open a file to find out what you did. Never paste his own text back unchanged.
9. **Park what belongs to a later stage.** A caption idea during the interview, a block idea during the outline: write one line under "Parked" in `<Project>.md` and return to the stage. Chased now it derails the stage; unwritten it is lost.
10. **A new rule goes to the spec.** When his correction would apply to the next work too, say so and ask whether to add it to `spec.md`. Fixed only here, it comes back next project.
11. **Lint.** In sentences you wrote: fix every error, and fix each warning or tell him why it stands. In his sentences: report both and change nothing.

## No project note yet

He can come in at any stage, with whatever he already has. Never send existing work back to the interview because the notes are missing.

Take the first branch that fits, top to bottom:

```
What did he bring?
├── One-off help, no entry to make ("title options for this", "edit this paragraph", "which block for this") →
│     run only the step of the stage skill that answers it, under the rules above. Create no folder and no note
├── A small fix to a live work (a typo, a broken link, one swapped file) →
│     "Changing a published work" in `miles-work-publish`. Create no folder and no note
├── Nothing but the project → `miles-work-interview`
└── Material for an entry
    ├── Notes, a transcript, a deck, a brain dump → file it as `<Project> Interview.md`, enter at `interview`
    ├── An angle or a brief he already holds → write it into `<Project>.md`, enter at `brief`
    ├── An outline, or headings → file it as `<Project> Outline.md`, enter at `outline`
    ├── A draft, his or an old one → file it as `<Project> v1.md` (`summary: brought by Miles`), enter at `edit`
    ├── Final copy he will not reopen → file it as v1, `status: locked`. Any artifact without an id → enter at `media`; none → `compose`
    ├── Media only → write the shot list from his files under `## Shot list` in `<Project>.md`, enter at `media`
    └── A work in the CMS and nothing else
          ├── One block or one file to fix → enter at `proof`
          ├── The layout of a section or the page to rethink → pull the CMS copy into v1 untouched, enter at `compose`
          ├── Copy or structure to change → pull the CMS copy into v1 untouched, enter at `edit`
          └── The story itself to rethink → enter at `interview`, with the live entry as a source
```

When `inventory.md` lists the work with an id, set `work_id` whichever branch you took: the build stage then saves a draft over the live entry.

On entry:

1. Create `<Project>.md` with `status` set to that stage, and one sign-off row: "entered at <stage> with <what he brought>".
2. File what he brought word for word. Never rewrite it while filing; it is his text and rule 7 holds.
3. Say in one message what the stages he came in past would have produced and this stage will miss: no ledger means the facts pass asks more; no approved angle means the structure pass has nothing to test against, so ask him for the angle in one sentence. Ask only for what this stage cannot run without.
4. A stage skill lists notes to read and draw on. A note that does not exist because he came in past it is skipped. When a step needs what it would have held, ask him; never write the missing note yourself to fill the gap, because an interview or a brief you invented reads exactly like his.

## Out of order

`status` is not the stage this skill or his request names.

```
What did he ask for?
├── Nothing stage-specific ("continue", "write it up") → run the stage `status` names, and say which one it is
├── Media, and the outline has a sign-off row → run media
├── A layout, a composition or a prototype, and a draft version exists → run compose
├── One edit pass by name, while `status` is `draft` → `miles-work-edit`, "One pass by name"
├── An earlier stage (new angle, new structure) → run it, set `status` to it, and list the later sign-offs that no longer hold
├── To go faster, with no stage named → he may answer any gate with "your pick".
│     Take the option you recommended and log the row as "agent's pick, on Miles's word"
└── A later stage → does it have what its "Needs" column lists?
    ├── Yes → say which gate is open and what skipping it costs, in one line. His first ask is not a go;
    │         his answer to that line is. On a go, write a sign-off row for each skipped gate: "skipped by Miles"
    └── No → it cannot run: there is nothing to build from. Name the missing input and the stages that make it
```

Never refuse a skip he repeats, and never skip without the row. The gates protect his time; he may spend it as he likes.
