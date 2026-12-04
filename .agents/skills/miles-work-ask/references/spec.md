# Work entry spec

The contract every `works` document on milesroxas.com is written, built and reviewed against. Consistency is in what the reader learns and how the page is built, not in identical headings.

## Who owns what

| Question | Source | Never restate it here |
| --- | --- | --- |
| What must this work prove about Miles? | Positioning reference: `~/Library/Mobile Documents/iCloud~md~obsidian/Documents/Personal/Portfolio/References /professional-positioning-reference.md` (the folder name ends in a space) | sections 1 to 7 |
| How does the copy sound, and is each claim true? | `miles-brand-content` (voice, claim ledger, lint) | all of it |
| How is a work entry shaped and built? | This file | |

What Miles says in the conversation beats all three.

## The five tests

Every entry answers these. They are tests, never headings.

| Test | Answered in |
| --- | --- |
| What did Miles recognize? | Opportunity section |
| What did he own? | `role`, summary, intro |
| How did he decide? | Decision sections |
| How well did he execute? | Artifacts and their captions |
| What became possible? | Impact section |

A test with no evidence stays unanswered and goes to Miles as a question. An inferred answer reads exactly like a verified one, and a hiring reader who catches one stops trusting the page.

## Archetype

```
Did Miles conceive the product himself and build it?
├── Yes → Invention
└── No
    ├── Did the work change an existing product, brand or organization for a client or team?
    │   └── Yes → Transformation
    └── Is it an interaction, creative-development piece or experiment?
        └── Yes → Craft
```

| Archetype | Section order |
| --- | --- |
| Transformation | situation and stakes → 2 to 4 decisions → impact |
| Invention | opportunity and thesis → 2 to 4 decisions → what shipped and what it showed |
| Craft | premise and ambition → 1 to 3 technical or craft decisions → what it made possible |

Craft never gets a business problem invented for it. The premise is the opening.

## Page map

| Part | Lives in |
| --- | --- |
| Overview | `title`, `client`, `industry`, `role`, `capabilities`, `hero`, `intro.body`, `link` |
| Opportunity, with the approach folded in | Section 1 |
| Defining decisions | One section each |
| Execution | Inside the decision it proves. A separate walkthrough section only when a reader could not follow the product without one |
| Impact | Last section |

**Floor.** Transformation and Invention: 4 to 6 sections (opportunity, at least 2 decisions, impact). Craft: 3 to 5. Below the floor the page is a gallery: it shows the output and hides the judgment, and judgment is what the reader came to check. A work that cannot reach the floor on verified evidence is not ready; say so instead of padding.

## Opening fields

| Field | Rule | Why |
| --- | --- | --- |
| `title` | 3 to 7 words, Title Case, 50 characters at most. Says what the work did. Never the client's name | The client renders above it as "<Client> Case Study" |
| `client` | Always set. Client work: the company. Miles's own product: the product name | The hero line reads wrong without it |
| `industry` | Reuse a value already on the site (`inventory.md`). A new value needs Miles's OK | Ten values exist for twelve works; free text drifts |
| `role` | From the role tree below | It is the "what did he own" answer at a glance |
| `capabilities` | 2 to 4 existing records, heaviest first. Disciplines, never tools ("Sanity CMS" is a tool) | Tools first reads as a tool list |
| `hero.media` | 16:9, at least 1920×1080, image or silent loop, with alt text. Shows the work itself: a screen, the product, the artifact. Never a logo or an abstract cover | It is the card image and the first evidence a reader sees |
| `hero.richText` | Lint kind `workSummary`. Names the client or product, says what it is and what Miles made or changed | "A growing company required…" tells a card reader neither who nor what |
| `intro.body` | 1 or 2 sentences, first person: what Miles owned, then the strongest verified accomplishment or the status. Never a company description | The company blurb belongs in the Opportunity section; the intro is the last line of the 15-second read |
| `link.url` | The production URL. Never a staging host. Leave `link.label` empty | The default renders "Visit <host>"; hand-written labels drifted to six forms |
| `showContents` | `true` | Insight headings become the page's index |
| `meta.title` | `<Client or product>: <what it is>`, 45 characters at most. Never a copy of `title` | A search result needs the name the page title leaves out |
| `meta.description` | Lint kind `metaDescription`. Names the client or product | |
| `meta.image` | 1200×630, always set | Share cards fall back to nothing |
| `status` | Leave as found | The site does not render it |

### Role tree

```
Has Miles confirmed what he owned on this work?
├── No → leave `role` empty and ask
└── Yes
    ├── Solo, his own product → "Sole Designer & Builder"
    ├── He led the design and built it → "Design & Build Lead"
    ├── He led the design, others built it → "Product Design Lead" (product) or "Design Lead" (brand, web)
    └── He contributed inside a team without leading → the discipline he held: "Product Designer", "Design Engineer"
```

Never a title Miles did not hold on that work, and never a list of deliverables: deliverables are `capabilities`.

## Sections

Each section tells one story in this order, using only the steps the story needs: what Miles observed → what he decided, and what he rejected → what was built → what followed.

- **First child is a `richTransition`.** Its `heading` states the insight or the accomplishment, never the activity. Its `body` carries the answer in the first sentence.
- **Heading test:** could this heading sit unchanged on another project's case study? Yes → rewrite it. "Research", "Background", "Vision", "Design", "Process", "Iterations", "Engineering", "Results", "Impact", "Round 2" all fail. "Put the decision on one screen" passes. A reader on a 60-second scan reads only headings and captions, so an activity label teaches nothing.
- **The impact heading is the result or the status itself:** "Six weeks to launch", "Released as open source".
- **Headings never all share one grammatical form.**
- **`blockName` equals the heading text.** `outlineDocument` and `locateBlock` show it, so the next agent finds the section without opening it.
- **1 to 3 artifacts per section, each with a caption.** The caption says what to notice and why it matters. An artifact is evidence: a real screen, the working product, a comparison, a mechanism. No mood imagery in a decision section.
- **A fact appears once** across heading, body and caption.
- **Body copy:** 200 words per section at most, 1,100 for the entry. That is the 3 to 5 minute deep read; past it the decisions get buried in chronology.
- **Every block sits inside a `section`.** No legacy top-level blocks (`slider`, `tabs`, `archive`, `mediaBlock`, `content`), no bare embed.

### Scan test

Read only `title`, the summary, the section headings and the captions. Do the five tests still get an answer? No → fix the headings and captions. Never fix a failed scan by adding body copy; the scanning reader will not see it.

## Impact

```
Is there a measured result with a source, a baseline and a time window?
├── Yes → state it with all three. A `chart` when there are 3 or more data points
└── No
    ├── Is there evidence of use: a release, a client using it, a pilot? → state exactly that
    └── Otherwise → what shipped, and its status today
```

- A shipped product proves delivery, never market success.
- A prototype used in sales proves sales enablement, never revenue.
- An intended benefit is labeled "intended". Phrased as a result, it is an invented claim.

## Block chooser

Names are the admin labels, with the `blockType` beside them. This table says when to reach for a block. For a block's fields and options, run `node .agents/skills/miles-work-compose/scripts/blocks.mjs [slug]`: it reads the manifest the repo generates from the block configs, so it wins when the two disagree.

| The section needs | Block |
| --- | --- |
| The section's heading and opening paragraph | Standard (`richTransition`). Always the first child |
| One image or video at full width, with or without a paragraph under it | Stacked (`fullMedia`) |
| An artifact beside the sentence it proves | Split (`mediaContentSplit`) |
| A smaller artifact beside a short paragraph or a list | Split narrow (`splitContentNarrow`) |
| An image with one large statement beneath it | Statement (`featureImageStatement`) |
| A portrait and a landscape together: phone beside desktop, detail beside whole | Pair (`imagePair`): portrait crops to 4:5 |
| A large artifact with a smaller detail of it | Pair offset (`splitImageOffset`): crops to 5:4 and 3:2 |
| Iterations of one artifact | Carousel (`carousel`), or Carousel split (`carouselSplit`) with copy beside the deck |
| Rounds or options, each with commentary | Carousel tabs (`carouselTabs`) |
| 2 to 8 facets of one thing, each with text and its own visual | Tabs (`featureTabs`) |
| 2 to 6 short points that each swap one shared frame | Media list (`mediaList`) |
| 2 to 4 steps in order, no media | Step list (`stepList`) |
| A handful of findings or principles, no media | Insight list (`insightList`) |
| Small inline media with a caption | Caption (`caption`): `small` for square or portrait, `inset` for landscape, `full` only when Miles asks |
| A second heading inside a long section | Offset (`featureHeadingOffset`) |
| A measured result | Chart (`chart`), with `textAlternative` |
| A process or system | Diagram (`diagram`): send `spec`, never `geometry` |
| Text with no media | Rich text (`richText`) |
| A snippet the argument turns on | Code (`code`) |
| A talk or walkthrough that lives on YouTube | YouTube (`youtube`), never as the only block of an entry |
| A product people can get | App download (`appDownload`) or CTA link (`ctaLink`), in the impact section |
| Questions a reader would ask, each with a short answer | FAQ (`faq`) |

Pair, Pair offset, Split, Stacked, Statement and Media list crop their media to fixed ratios; each block's config names its own. An artifact whose evidence sits at an edge needs a block that does not crop it (Caption), or a file made to that ratio.


## Media

- Files go up only through `pnpm cms:upload` (`docs/mcp.md`). Its last output line is the id.
- Silent loop: `--loop --alt "<text>"`, then `playVideo: false, media: <id>`. Video with sound: `--title "<name>"`, then `playVideo: true, video: <id>`.
- Alt text passes lint kind `altText`.
- Made videos follow `emil-package-my-work`. On-screen strings are real strings from the product.

## Verify

Run after every save and before every report:

1. `outlineDocument`: section count inside the floor; every section starts with `richTransition`; every `blockName` set; no top-level block other than `section`.
2. Every heading passes the heading test; the entry passes the scan test.
3. The lint returns no error (`check-voice.mjs --target cms`, one JSON file holding all fields), and every warning is fixed or reported with the reason it stands.
4. The report carries `https://www.milesroxas.com/admin/collections/works/<id>` and says whether the rendered page was looked at.
