# KI-tty content schema and content checks

Status: **accepted** with [ADR-0021](../adr/0021-content-source-format-and-checks.md) and
[ADR-0022](../adr/0022-static-scenarios-and-generated-practice.md) (owner, 2026-12-05)
Last updated: 2026-12-06

The contract between authors (people and agents) and the story engine: what a task looks like in
data, which answer checkers exist, and which deterministic checks run before any person reviews a
story. Built on Gemini's follow-up input
([story_data_schema_linter_specification.md](../reviews/2026-12-04-gemini-inputs/story_data_schema_linter_specification.md)),
fitted to [SPEC.md](../SPEC.md) v0.5. Where they differ, the spec wins; the differences are listed in
[the response](../reviews/2026-12-04-gemini-inputs-response.md).

## 1. Authoring flow

1. Authors edit **one source file per module**, `content/src/<moduleId>.yaml`, German and Turkish
   side by side so a reviewer sees both at once.
2. `tools/content/compile` validates every file against the schema (section 3), runs the content
   checks (section 6) and stops on any error.
3. It writes `public/data/<moduleId>.structure.json`, `<moduleId>.de.json` and `<moduleId>.tr.json`;
   the engine reads only these.
4. It hashes each spoken line and asks `tools/voice/` to render only lines that changed, at the
   project pitch (230 Hz by default, SPEC section 7).

The schema lives once, in `src/schemas/story.ts`, and both the engine and the compiler import it, so
data and engine cannot drift apart.

## 2. Two kinds of content

| | Scenario | Practice generator |
|---|---|---|
| What it is | One fixed task, written in full | A recipe for endless items of one kind, linked to a big idea |
| Numbers | Fixed | Drawn per item under constraints, from a level band |
| Spoken lines | Written and recorded, may contain numbers | Written and recorded **without numbers** (ADR-0022) |
| Review (ADR-0015) | Line by line | Spoken lines line by line; templates, bands and a fixed sample of draws read by the parent; every draw path tested at compile time |
| Used for | Opener, first meeting, discovery | Weg reviews, repeats, practice rounds |

Both compile into the same task shape (section 3), so the engine has one runner. Every entry in a
source file carries `kind: scenario` or `kind: practice`, and every module `review: draft |
approved`; a production build leaves out draft modules. A line that needs a native check carries
`nativeCheck` with the language a native speaker reads: `de`, `tr` or `both` (task 0023; any other
value is an error). The text "[CHECK]" never reaches the compiled JSON.

**Review sheet** (task 0011): every compile also writes `review/<moduleId>.md` inside its new output
folder, the sheet the parent reads at gate 2 of ADR-0015, and `npm run content` prints each sheet's
path. It holds the review state, a summary (counts, native-check lines with their language, the
compiler's warnings), then per entry its metadata (scenario: level, big idea, purpose, `tool`,
`production`, `metaMoment`, `callbackTo`; generator: big idea, checker, widget, step, `purpose`,
`tool`, `production`, `metaMoment`). Under an entry heading a line is named by its field (`hints.0`),
with mood, German and Turkish side by side, the spoken form and its marks (native check with its
language, claim, audio, about the word). Scenario lines are shown as she sees them, language parts
filled, with the source under them where it differs; each scenario has its answer key (right options,
slips and why reasons with their German text; a COMPARE check in words) and its channels (materials
one per line). A practice generator's templates keep the source text, with a one-line legend for the
placeholder forms and language parts, in the order she meets them (bubble, card, prompt, claim, hints,
each slip's reaction beside its slip, right and gentle reaction, the why block); a MULTI generator's
cards (faces with text, `belongs` and props, the card constraints) follow. Then its channels,
parameters, bands, constraints, derived values, the range of every value over all test draws, and one
table per band of the items of `REVIEW_SAMPLE_SEEDS` (`tools/content/review-sheet.ts`), one row per
seed: the draw, the cards (right ones bold, a number equal in both languages once), whether KI-tty's
claim holds, the right why reason with its German text and the card in German and Turkish; a second
table per band holds each drawn card's spoken form (a MULTI face) and the other lines that depend on
the draw, filled. A generator's why reason is named with its German text wherever the sheet names it.
Slips have one numbering,
`slips.0`, everywhere on the sheet. The `--show` hint names the source folder relative to the
repository, or `<source folder>` outside it, so the same source gives the same bytes on every
machine. `review/` is never served or copied into a build.

### 2.1 The ui module

The interface's own lines (button labels, the draft badge) live in one module with its own shape
(task 0015), `content/src/ui.yaml`, never in code:

```yaml
id: ui
review: draft            # or approved, as for every module
lines:                   # at least one; keyed by a camelCase name the app asks for
  settings: { de: "Einstellungen", tr: "Ayarlar" }
  calmMode: { de: "Ruhiger Modus", tr: "Sakin mod", nativeCheck: tr }
```

- `id` is always `ui`. There are no `entries`: no scenarios, no practice generators.
- Each value is a line (section 3) with the usual marks. Its line id is `ui.<name>`, for example
  `ui.calmMode`.
- A ui line may hold a number placeholder (`"{n} unter null"`, task 0028); the screen that shows the
  line fills it, and the compiled text keeps it. The shell's own lines hold none. Language parts
  such as `{tr:Türkçe}` are allowed. "[CHECK]" and the content checks apply as to every line.
- It compiles to `ui.structure.json` (`lines: { <name>: { line, ...marks } }`, no text) and the two
  language files. Its review sheet lists every line with id, German, Turkish and marks.
- A release build that keeps any module fails unless the `ui` module is there and approved.
- The `ui` module does not count as the module a release keeps (plan 0001 decision D7): a release
  build with an approved `ui` module and no approved story module fails.

## 3. Task shape

Internal ids are English; the child sees the German and Turkish names.

| Internal id | DE | TR | Catalogue code |
|---|---|---|---|
| `warmup` | Weg | yol | W |
| `climb` | Hügel | tepe | C |
| `steep` | Berg | dağ | S |
| `summit` | Gipfel | zirve | Su |

**Source of truth:** [`src/schemas/story.ts`](../../src/schemas/story.ts) (Zod; the TypeScript
types are inferred from it). Every object is strict: an unknown or misspelled key is an error, never
silently dropped. The one open object is a widget's `props`, which holds layout only and never
child-facing text. Summary:

| Object | Fields |
|---|---|
| `Line` | `de`, `tr` (both non-empty); optional `sayDe`, `sayTr` (spoken form, required by rule 6 for symbols), `mood`, `claim` (claim frame), `audio` (`tts` or `parent`), `nativeCheck` (`de`, `tr` or `both`), `aboutWord` (a language task's line about a relative's word, rule 5 exception) |
| `ChannelOption` | `channel`, `awayFromScreen` (pauses the hint lantern), `safety`, `materials` (a list of Lines, shown and spoken like every other text), `twin` (`screen`, `seated`, `silent`), `prompt`. No checker of its own: every option of a task is answered by the task's steps |
| `Task` | `id`, `module`, `bigIdea`, `level`, `purpose`, `tool`, `production`, `metaMoment` (one value), `bubble` (KI-tty's spoken line), `card` (the quiet task card), `channels` (at least one), `reportBack`, `hints` (two or three: strategy, picture, first step), `steps` (at least one), `callbackTo`, `lifeBridge` |
| Scene step | `kind: scene`, `lines`, optional widget; no check, no reactions |
| Answer step | `kind` (do, compare, predict, try, decide, react, create, reflect), `widget`, `props`, optional per-step `bubble` and `card` (never on the first step, which the task's bubble and card open; an error naming the entry), `options` (CHOICE and MULTI only), `check`, `expectedSlips` (each `answer` one option id for CHOICE, a list of option ids for MULTI; ids are strings, so an id written as a number is quoted), `rightReaction`, `gentleReaction`, `kittyWrong` |
| Why step | `kind: why`, `widget`, `prompt`, `options` (two or more `WhyOption`, exactly one correct), `rightReaction`, `gentleReaction` |
| `AnswerOption` | `id` (unique in the step), `text: Line`. A CHOICE or MULTI check's correct ids must be option ids |
| `WhyOption` | `id`, `text`, `correct`, `misconception` (a kebab-case identifier such as `bigger-first`, never free text; required on a wrong reason above warmup, rule 8), `reaction` |

A **scene-only task** (an opener) may leave out `card` and `hints`; any task with an answer step
needs both. ORDER, SORT and PROOF will get typed answer cards the same way (`options` with id rules)
when the plan that adds their checkers is written; until then their card texts have no typed place.

**Steps.** A task may chain several answers (M1-B2: a number, then an order, then a choice, then
why). The compiled task then holds an ordered list of `steps`, each with its own widget and check;
level, purpose, hints, meta moment and a practice item's draw are shared by all steps. A step names
its interaction widget (`widget: swap-cards`); a task that uses existing widgets and checkers needs
no code.

**Clarified at gate 2 of plan 0001 (owner, 2026-12-05):**

- Every step carries its own `rightReaction`, `gentleReaction` (the fallback for an answer that is
  neither right nor an expected slip, never "wrong") and `expectedSlips`.
- The why step is a step (`kind: why`) rather than the task-level `why` field.
- A **scene-only** task (an opener) has no check, hints or reactions; it has lines and a "Weiter".
- A step where KI-tty is deliberately wrong carries `kittyWrong: true`; rule 12 (`CLAIM`) reads it.
- A practice item that draws a set of cards (as `m1.swap-or-not` does) uses a small named card
  generator (`cards.generator`, section 4), so the expression language stays numbers and true or
  false. Its answer step hands the widget each card's props as `props.cards["card-N"]` (task 0022).
- The device stores one `met` flag per scenario (yes or no, never a count, never shown), so a
  scenario plays as written once and later repeats come from practice.
- `npm run build` includes draft modules with a badge; `npm run build:release` leaves them out and
  is the build she uses.
- Test-only generators and fixtures live under `tests/`, never in the shipped app. One exception:
  `fixture-pairs` sits in the shipped registry, because plan 0001 proves "one file and one registry
  line" on the real registry (task 0009); an entry in `content/src/` may not name a `fixture-*`
  generator (task 0010).

## 4. Practice generators

```yaml
- kind: practice
  id: m1.swap-or-not
  bigIdea: m1.swap
  widget: swap-cards
  checker: MULTI
  params:
    a:  { int: band.a }
    b:  { int: band.b }
  bands:                       # ranges widen as she climbs; `cards` is how many cards she sees
    warmup: { a: [2, 12], b: [2, 12], cards: [3, 4] }
    climb:  { a: [2, 20], b: [2, 20], cards: [3, 4] }
  constraints:
    - a != b
  derive: {}                   # named values worked out from the parameters; none here
  cards:
    generator: face-cards      # three or four different faces, sharing a and b
    constraints:               # over each card; `face` is the card's face
      - face != divide or whole(a / b)
      - face != times or a * b <= 100
    faces:
      plus:   { text: { de: "{a} + {b}", tr: "{a} + {b}" }, belongs: a + b == b + a, props: { left: a, right: b, sign: face } }
      times:  { text: { de: "{a} × {b}", tr: "{a} × {b}" }, belongs: a * b == b * a, props: { left: a, right: b, sign: face } }
      minus:  { text: { de: "{a} − {b}", tr: "{a} − {b}" }, belongs: a - b == b - a, props: { left: a, right: b, sign: face } }
      divide: { text: { de: "{a} : {b}", tr: "{a} : {b}" }, belongs: a / b == b / a, props: { left: a, right: b, sign: face } }
  card:  { de: "...", tr: "..." }
  slips:                       # one yes/no expression per card: the cards it holds for
    - answer: face == plus or face == times or face == minus    # chose the minus card too
      reaction: { de: "...", tr: "..." }
  hints:                       # strategy, picture, first step
    - { de: "...", tr: "..." }
    - { de: "...", tr: "..." }
    - { de: "...", tr: "..." }
```

- **Parameters:** a whole number in a band's range, a choice from a list, or a pick from a **named
  verified set** (`content/sets/`, with the verifier that produced it; the compiler re-runs it).
- **Verified sets** are JSON files, `content/sets/<name>.json` holding `{ verifier, entries }`; the
  set's name is its file name. A set holds **one kind**: all whole numbers, or all non-empty lists
  of whole numbers. No words. Lists are part of the draw but not visible to expressions.
- **Derived values** see the parameters only and must be a **whole number or yes/no**; a fraction
  is an error naming the entry, band, seed and value (write `whole(...)` or a constraint instead).
- **Seeds** are whole numbers from 0 to 2^32 - 1 (Mulberry32, `src/practice/random.ts`). A draw
  that meets no constraint in 10,000 attempts is an error listing every constraint's rejections.
- **Constraints and derived values** are expressions over the parameters (`+ - * / %`,
  comparisons, `and`, `or`, `not`, `whole`, `carry`, `abs`, `min`, `max`), read by a small
  evaluator. No `eval`, no functions in data.
- **Everything that depends on the numbers is derived:** answer, checker parameters, expected
  slips, KI-tty's claim, why options, hints. A draw is rejected if a slip equals the answer or
  another slip.
- **Extendable:** a new practice type is a new entry. What the expressions cannot say (dice, a
  solver-verified set) goes in a small named generator, `src/practice/generators/<name>.ts`,
  registered in one list and referenced by name; the engine does not change. Widening a range is
  editing a band.
- **Seeded:** the same generator, band and seed always give the same item, so "show me what she
  saw" and tests can reproduce it. The device keeps the last few draws per generator (never shown)
  and avoids repeating them.
- **Numbers in text:** `{a}` writes the digits; `{a:word.m}` and `{a:word.f}` the German word by
  gender (ein, eine); `{a:acc}`, `{a:dat}`, `{a:loc}`, `{a:abl}` the Turkish suffix after a number,
  by the spoken word's last vowel and sound (7'yi, 4'e, 6'ya, 3'ten), checked once against a 0 to
  100 table by a native speaker.
- **Spoken lines** of a practice generator (bubble, reactions, hints) contain no number
  placeholders (ADR-0022); numbers sit on the card and in pictures.
- **Names** (one rule in the schema and at draw time): a parameter, derived value, generator
  output, band range, card face, card prop or card value is letters, digits and `_`, not starting
  with a digit, and never `de`, `tr`, `__proto__`, `constructor` or `prototype`; a `__proto__` key is
  an error, never dropped, and `band.constructor` is refused. A derived value may not take a
  parameter's name (it would replace the drawn number on the card), and a generator output may not
  repeat a parameter or derived value of its entry. In an entry with `cards`, `face` is taken: no
  parameter, derived value or generator output may be called `face`, and no face may be named like a
  parameter or derived value. The compiler and the draw refuse these (a generator output only at the
  draw, where it is known); the schema does not check them.
- **Test draws:** the compiler turns every practice entry into items for each of the 1,000 fixed
  seeds of `TEST_DRAW_SEEDS` (`tools/content/test-draws.ts`) in every band, fills every line of each
  item (card, bubble, claim, cards, reactions, hints, why step) in German and Turkish, shown and spoken, and
  runs every check of section 6 on it. A failing check is reported once per entry, band, check and
  field, naming the file, entry, band, first failing seed and check code, with the count of further
  seeds. An item that cannot be built (rejection cap, a card that is not a whole number 0 or above,
  a card prop that is not a whole number or a name, an unknown placeholder in any line) stops its
  band with an error naming the seed. Before drawing, each entry must have what an item of its
  checker needs (one rule with `instantiate`, below), and an entry in `content/src/` may name a
  `fixture-*` generator neither as `generator` nor as `cards.generator`. A band that
  gives fewer than `RECENT_DRAWS + 1` different draws over the seeds is a warning (`NARROW_BAND`):
  the device could not avoid repeats. Items are drawn only from a module without errors.
- **Verified sets in the build:** a `set` parameter names a file in the `sets` folder beside the
  source folder (`content/sets/` for `content/src/`); the name is a plain file name without `.json`.
  The compiler loads it and re-runs its verifier; a wrong entry is an error naming the set, the entry
  and its index, and the practice entry.
- **`--show`:** `npm run content -- --show <generator> --band <band> --seed <n>` compiles with every
  check and test draw, writes nothing, and prints that item in German and Turkish: the draw, the
  answer, the slips, the cards in their order (from the filled task) and every line. `<generator>` is a practice entry id,
  or the name of a named generator that exactly one entry uses. The same arguments always print the
  same text.

**Practice items** (tasks 0009 and 0010).

`instantiate(entry, band, seed)` (`src/practice/instantiate.ts`) turns a practice entry into a Task
the runner plays like a scenario, plus the drawn values that fill its lines. Those `values` hold
only the parameters and derived values the task's lines show (task 0022), so a right card's number
never sits in the runner's view unless a line shows it. Keys of a practice entry beyond the draw:

| Key | Required for an item | Meaning |
|---|---|---|
| `purpose`, `production`, `metaMoment`, `channels` | yes | As on a Task |
| `tool` | no | As on a Task |
| `step` | yes | The answer step's kind (`do`, `compare`, ...) |
| `answer` | CHOICE only | Expression: the right card's number; a MULTI entry has none |
| `cards` | MULTI only | `{ generator, faces, constraints }`: where a MULTI item's cards come from (below) |
| `bubble`, `rightReaction`, `gentleReaction` | yes | Spoken lines, no number placeholders |
| `distractors` | no, CHOICE only | Expressions: further cards that are neither the answer nor a slip |
| `claim` | no | `{ line, holds }`: KI-tty's claim, spoken before the answer step; `holds` is a yes/no expression |
| `why` | no | `{ widget, props, prompt, options, rightReaction, gentleReaction }`; an option's `correct` is yes, no or a yes/no expression |

The schema leaves these optional so the draw-only fixtures of task 0004 (`content/fixtures/draw/`)
stay valid; `instantiate` refuses an entry without one (`incomplete-entry`), and the compiler
requires every one of them of every entry it compiles, through the same function
(`missingForItem`), so no `incomplete-entry` can reach a build. `CHOICE` and `MULTI` have an item
shape; another checker is `unsupported-checker`, asked before the missing fields.

**CHOICE item shape.** Number cards for the answer, each slip and each distractor, in an order
shuffled by the seed, with ids `card-1`, `card-2`, ... that do not tell which is right.
`check.correct` and each `expectedSlips[].answer` point at those ids. A claim becomes a scene step
before the answer step, its line marked `claim: true`, and the answer step's `kittyWrong` is the
opposite of `holds`. A why step takes each reason's `correct` from the draw.

**MULTI item shape** (task 0022). A named card generator, `cards.generator`, draws the cards: a list
of at least two `{ face, values }`, each face one of the entry's `faces`, with exactly the value
names the generator declares (whole numbers). Card generators sit in `src/practice/generators/`,
registered in `cardGenerators`; `face-cards` picks a count from the band range `cards` (2 or more,
refused below 2) of different faces, with no values of their own, so all cards share the item's
numbers as M1-W does. Each face has:

- `text`: a Line template, filled once from the draw and the card's values when the item is built
  (language parts kept), so a card's own numbers reach the runner only as option text.
- `belongs`: a yes/no expression; the card is right when it holds.
- `props` (optional): prop name to expression, handed to the widget as `props.cards["card-N"]`. A
  prop is a whole number (a fraction is an error, as for a derived value) or a word passed by a bare
  name (`sign: face`, or a `oneOf` parameter whose words are all names); a yes/no prop is an error,
  since it could tell whether the card belongs.

`cards.constraints` are yes/no expressions over each card; a card that breaks one rejects the draw.
The cards are shuffled by the seed and get ids `card-1`, `card-2`, ... as for CHOICE;
`check: { type: MULTI, correct: [ids] }` lists the right ones in card order. A slip's `answer` is one
yes/no expression per card, stored as the list of card ids it holds for; a slip that holds for no
card in a draw is left out of that item.

**Extra rejections.** Besides a slip equal to the answer or another slip, a CHOICE draw is rejected
when a distractor equals the answer, a slip or another distractor. A MULTI draw is rejected, in this
order, by each card constraint (named by its text), when two cards show the same German or Turkish
text, when no card belongs, and when a slip's set equals the right set or another slip's set. Any
draw is rejected when not exactly one why reason is right. Each counts toward the cap of 10,000
attempts under its own name in the error. Before any draw, the compiler refuses a practice entry whose why option ids repeat, or whose why
options are all fixed (`true` or `false`) with not exactly one right (task 0013).

**Error kinds** added for items: `incomplete-entry`, `unsupported-checker`, `card-value` (a card
that is not a whole number 0 or above, naming entry, band and seed; for MULTI also a face text that
cannot be filled and a prop that is yes/no, a fraction or a word that is not a name), `item-shape`
(the item fails the Task schema), `name` (the naming rule above, at draw time) and
`generator-output` (also a card generator's output: an unknown face, fewer than two cards, a value
it does not declare). An empty list in a placeholder is the line error `empty-list`, never an empty
string.

**Recent draws.** The device keeps the parameter values of the last `RECENT_DRAWS` (3) items per
generator and tries at most `MAX_SEED_TRIES` (50) seeds for an item that repeats none of them, then
takes a repeat rather than loop (`src/practice/recent.ts`).

### 4.1 Expression language

What constraints and derived values may say (`src/engine/expr/`, task 0003):

- **Values:** whole numbers (`0`, `12`), parameters, and symbols (bare words from `oneOf`, such as
  `plus`). No decimals, no unary minus (write `0 - a`), no `true` or `false`.
- **Precedence**, lowest first: `or`, `and`, `not`, comparisons, `+ -`, `* / %`, then function
  calls and parentheses. Operators of one level group from the left.
- **One comparison per level:** `a < b < c` is refused; write `a < b and b < c`.
- **Division is exact:** `7 / 2` is seven halves, never 3. Ask `whole(a / b)` whether it divides.
- **`%`** works on whole numbers and keeps the sign of the left side: `(3 - 10) % 3` is -1.
- **`and` and `or` stop early:** `b == 0 or whole(a / b)` never divides by zero. The compiler
  still checks names and types on both sides (task 0008).
- **Static types** (task 0008): a parameter whose `oneOf` lists only numbers is a number, one that
  lists only words is a symbol, and a list mixing both is an error. Values from a verified set are
  numbers. Names a named generator outputs are accepted as they are; `derive` names are checked like
  parameters.
- **What each expression sees** (task 0009): constraints and `derive` see the parameters only.
  `answer`, slip answers, `distractors`, `claim.holds` and a why option's `correct` see the
  parameters and the derived values. A yes/no derived value reads as a truth value there
  (`holds: keeps`, `correct: not keeps`). The compiler requires `answer`, the slips of a CHOICE
  entry and `distractors` to be numbers, and `claim.holds` and a why option's `correct` to be yes or
  no.
- **Card expressions** (task 0022): a face's `belongs` and `props`, `cards.constraints` and the
  slips of a MULTI entry see the parameters, the derived values, the values the card generator
  declares and `face`, a word naming the card's face; the face names are symbols there
  (`face == minus`). The compiler checks them by name and type before any draw: `belongs`, card
  constraints and slips are yes or no, a prop is not yes or no, a bare word as a prop
  (`sign: plus`) is an error, and a face text may only show names the card has. Beside a named
  generator, whose outputs are known only per draw, unknown names pass to the test draws.
- **Functions**, each with a fixed number of arguments: `whole(x)`, `carry(a, b)` (true when adding
  a and b carries in any column), `abs(x)`, `min(x, y)`, `max(x, y)`.
- **Symbols** can only be compared (`op == plus`); an expression whose result is a bare symbol is
  an error. A parameter must not be named like a symbol of the same module (task 0008).
- **Limits:** every value stays within the safe integer range, otherwise the error is
  `too-large`; an expression has at most 256 operators (task 0008).
- **Errors** have a kind (`syntax`, `unknown-name`, `unknown-function`, `argument-count`, `type`,
  `division-by-zero`, `too-large`) and the position in the expression.

## 5. Answer checkers

A fixed library written once in code; every new task is data only. Rule-based, never AI.

| Type | She does | The app checks |
|---|---|---|
| `NUM` | Types a number | An exact value, a range, or consistency with her own earlier inputs (Fermi questions) |
| `CHOICE` | Picks one card | One correct id |
| `MULTI` | Picks every card that fits | The exact set |
| `ORDER` | Arranges cards | One of the accepted orders |
| `SORT` | Drags cards into groups | Each card in its group |
| `BUILD` | Places coins, tiles, clock hands | A named property (coin sum, count, balance, time shown), not one picture |
| `GRID` | Fills a grid or shape | A named rule (all different in rows and columns, equal line sums) |
| `EXPR` | Builds a calculation from number tiles | Section 5.1 |
| `LIST` | Adds solutions to a list | Each row valid, doubles removed (with "same if swapped" rules), compared with the full set |
| `PROOF` | Arranges statement cards | The needed cards in order; distractor cards left out |
| `TYPED_TR` | Types a Turkish word | Section 5.2 |
| `MYWAY` | Types or draws her own explanation | Not checked; kept on the device for her Gipfelbuch and the weekly letter |
| `COMPARE` | After committing, sees other correct ways (KI-tty's, Lina's, Deniz's) | Not ranked; she marks "like mine" or "new to me" |

The why step (`why` in the task) is the choose-why format: one correct reason, the others real
misconceptions.

### 5.1 EXPR rules

Every number tile is used exactly once, and **an operation sits between every two tiles**: tiles
cannot be glued into new numbers, so 2, 2, 2, 2 cannot become 22 + 2. **Every intermediate result is
a whole number**: division only where it comes out exactly. 3, 3, 8, 8 therefore has no solution
here and is not used. Each EXPR task card says both rules in words. If she finds a glued answer
anyway, the reaction treats it as a discovery about the rules, not a mistake.

```ts
{ type: "EXPR"; numbers: number[]; ops: ("+" | "-" | "×" | ":")[]; target: number }
```

### 5.2 TYPED_TR rules

Both her answer and the accepted words are compared after `toLocaleLowerCase("tr-TR")`, so "I"
becomes "ı" and "İ" becomes "i"; plain lower-casing would turn "IŞIK" into "işik". An answer that
matches only once the Turkish letters are removed (sira for sıra) gets a gentle nudge about the
missing letter, never "wrong": in Turkish it is a different word. Every Turkish text element carries
`lang="tr"`.

## 6. Content checks

`tools/content/compile` runs these on every source file. No language model is involved. An
**error** stops the build; a **warning** goes to the human reviewer.

| # | Code | Kind | Rule |
|---|---|---|---|
| 1 | `DE_ESZETT` | error | "ß" or "ẞ" in any German text |
| 2 | `DASH` | error | An em or en dash anywhere |
| 3 | `TR_ASCII` | error | A Turkish word written without its letters, from a blocklist (acik, agac, cocuk, degil, gorusuruz, hikaye, kagit, kasif, ogretmen, oruntu, oyle, seker, simdi, uzum, yanlis and more) |
| 4 | `TONE` | error | A word from the avoid table of [style-guide.md](../style-guide.md) section C5, matched as a whole word in child-facing text. The checker reads that table, so the list exists once |
| 5 | `CAST` | error | A relative or name outside the family rule (SPEC section 9): Cousin, Cousine, kuzen, Bruder, Schwester, Geschwister, kardeş, ağabey, abla, Onkel, Tante, amca, dayı, teyze, hala, Oma, Opa, Grosi, Grossvater, anneanne, and friend names other than Lina, Deniz and the owner's list of real friends |
| 6 | `TTS_SYMBOL` | error | A symbol (+, −, ×, :, =, ½, %, CHF, Fr.) in a spoken line without a `sayDe` or `sayTr` |
| 7 | `LONG_BUBBLE` | warning, error | KI-tty's `bubble` at warmup or climb: warning above 10 German or 8 Turkish words (SPEC section 5, rule 2); error above 22 or 18 words at any level |
| 8 | `WEAK_WHY` | error | Above warmup, a wrong why reason without `misconception` and `reaction`. Practice: on every test-drawn item, whose level is its band |
| 9 | `SUMMIT_GATE` | error | A big idea with a summit task whose earlier tasks use fewer than 3 channels, none away from the screen, or none with `production: true`. Earlier means before it in the same module; a practice entry with a `summit` band is a summit task too |
| 10 | `TWIN` | error | An away option without a seated or silent twin, or a twin with a different checker (holds by construction: a channel option has no checker) |
| 11 | `META` | error | More than one meta moment in a task (the type allows only one; this catches hand-edited JSON). Read from the source text, so a list, a repeated `metaMoment` key or a `metaMoments` field fails with the code; any other `meta...` key is an unknown key |
| 12 | `CLAIM` | error | A task where KI-tty is deliberately wrong whose claim line is not marked `claim: true`: a step with `kittyWrong: true` needs such a line in the task's bubble, an earlier step or the step's own bubble |
| 13 | `SPOKEN_NUMBER` | error | A number placeholder in a spoken line of a practice generator (ADR-0022): every line of the entry except its card text (the `card` and a MULTI entry's face texts `cards.faces.*.text`), shown and `say` forms |

### 6.1 Allowed exceptions

- **TONE:** KI-tty may own her own slip ("Mein Fehler!", "Benim hatam!"); "Fair-Test" in the X1
  module name; "aferin" is a warning, not an error, because C5 says "sparingly"; a C5 word marked
  "as address" (Häschen, Mäuschen, yavrum, bebeğim) is a warning, not an error, anywhere, because it
  is also an ordinary word ("Das Häschen frisst 3 Rüebli").
- **CAST:** inside the tool name *Kleine Schwester / Küçük kardeş* (KS), written exactly so, with its
  capital; and in a language task that is about the word itself: that line carries `aboutWord: true`,
  which allows the relative's word only, never a draft friend name.

Each exception is written in the checker with this file as its reason. A new exception needs a line
here first.

How the text checks read (task 0012): every text of a line (`de`, `tr`, `sayDe`, `sayTr`), each
language part by its own language, composed (NFC). `TONE` and `TR_ASCII` match whole words, in any
case; `CAST` also matches German endings (Tanten), the umlaut plurals Brüder and Grossväter, and
Turkish suffixes (ablası), and "hala" only with a suffix (halam, halası), since bare "hala" is also
"still". `TONE` applies a C5 word marked "as a reaction" only in reactions. Besides the relatives,
`CAST` flags the friend names of earlier drafts (Lena, Emre, Noa, Mia, Elif) unless
`content/friends.json`, the owner's list of real friends, names them. `TTS_SYMBOL` reads the spoken form; a keyboard hyphen between two numbers or placeholders
counts as a minus, and a colon between numbers as division unless a space follows it directly after
the number ("Schritt 2: 3 Karten"). `DASH` reads every line and also every other string of an entry.

### 6.2 Further text checks

Errors, on every text of a line, also on test-drawn items (owner, gate 3 of tasks 0005 and 0011).

| Code | Kind | Rule |
|---|---|---|
| `DE_WORD_START` | error | A German practice line or card that starts a sentence with a word placeholder (`{a:word.m}`, `{a:word.f}`): the number word would stay lower case |
| `LINK` | error | A web address (`https://`, any `scheme://`, `www.`, `mailto:`) or an e-mail address |
| `INVISIBLE_CHAR` | error | An invisible or direction character: U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069, and U+2060 to U+2064, U+FEFF |
| `BLANK_TEXT` | error | A text of whitespace only |
| `DOUBLE_SPACE` | error | Two or more spaces in a row |

## 7. What this file does not decide

Which voices KI-tty uses (ADR-0019, SPEC open decision 3).
